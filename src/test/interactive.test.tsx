import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { IdempotencyLab } from '../components/IdempotencyLab';
import { LightboxProvider } from '../components/Lightbox';
import { PulsoEdition } from '../components/PulsoEdition';
import { ScreenGallery } from '../components/ScreenGallery';
import { Waterfall } from '../components/Waterfall';
import { CASE_STUDIES, FIAP_PROJECTS, SYNTHETIC_BRIDGE } from '../data/profile';
import { PULSO_EDITIONS, summarize, type PulsoEditionData } from '../data/pulso';
import { setReducedMotion } from './media';

function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`Nothing at index ${index}`);
  return item;
}

const popups = at(
  CASE_STUDIES.filter((c) => c.id === 'popups'),
  0,
);

function renderGallery() {
  return render(
    <LightboxProvider>
      <ScreenGallery title={popups.title} screens={popups.screens} />
    </LightboxProvider>,
  );
}

describe('ScreenGallery', () => {
  it('switches screens by click and by arrow keys, with roving focus', async () => {
    const user = userEvent.setup();
    renderGallery();
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(popups.screens.length);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');

    await user.click(at(tabs, 2));
    expect(tabs[2]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent(at(popups.screens, 2).caption);

    await user.keyboard('{ArrowRight}');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveFocus();
    await user.keyboard('{End}');
    expect(tabs[2]).toHaveFocus();
    expect(tabs[0]).toHaveAttribute('tabindex', '-1');
  });

  it('keeps focus and Escape working after a click on non-interactive dialog content', async () => {
    const user = userEvent.setup();
    renderGallery();
    await user.click(screen.getByRole('button', { name: /full screen/i }));
    const dialog = await screen.findByRole('dialog');

    await user.click(within(dialog).getByRole('img'));
    expect(dialog).toHaveFocus();
    await user.tab({ shift: true });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.click(within(dialog).getByText(at(popups.screens, 0).caption));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('opens the lightbox, navigates, and closes on Escape with focus restored', async () => {
    const user = userEvent.setup();
    renderGallery();
    const opener = screen.getByRole('button', { name: /full screen/i });
    await user.click(opener);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('button', { name: /close/i })).toHaveFocus();
    expect(within(dialog).getByText(`1 / ${popups.screens.length}`)).toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(within(dialog).getByText(`2 / ${popups.screens.length}`)).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('hidden');

    await user.keyboard('{Escape}');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 400));
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('');
    expect(opener).toHaveFocus();
  });
});

describe('Screen glossary', () => {
  it('hides labels outside the phone crop below sm and keeps at least two on every screen', async () => {
    const user = userEvent.setup();
    const hiddenOnPhones = (label: string) => screen.getByText(label).parentElement?.classList.contains('hidden');
    for (const study of CASE_STUDIES.filter((c) => c.screens.length > 0)) {
      const view = render(
        <LightboxProvider>
          <ScreenGallery title={study.title} screens={study.screens} />
        </LightboxProvider>,
      );
      for (const [i, shown] of study.screens.entries()) {
        if (study.screens.length > 1) await user.click(at(screen.getAllByRole('tab'), i));
        const pairs = [...view.container.querySelectorAll('dl > div')];
        expect(pairs.filter((pair) => !pair.classList.contains('hidden')).length, shown.id).toBeGreaterThanOrEqual(2);
        if (shown.id === 'popups-editor') {
          expect(hiddenOnPhones('Simulador em tempo real')).toBe(true);
          expect(hiddenOnPhones('Título do Pop-up')).toBe(false);
        }
      }
      view.unmount();
    }
  });

  it('hides the FIAP labels that the phone crops cut off and keeps the ones they show', () => {
    const labels = (id: string) => {
      const shown = FIAP_PROJECTS.find((p) => p.id === id)?.screen;
      const view = render(
        <LightboxProvider>
          <ScreenGallery title={id} screens={shown ? [shown] : []} />
        </LightboxProvider>,
      );
      const result = Object.fromEntries(
        [...view.container.querySelectorAll('dl > div')].map((pair) => [
          pair.querySelector('dt')?.textContent,
          pair.classList.contains('hidden'),
        ]),
      );
      view.unmount();
      return result;
    };
    expect(labels('jovi-flow')).toMatchObject({ 'MODO DEMO': true, 'Sugestão: Luz Natural': false });
    expect(labels('guarda-pii-br')).toMatchObject({ 'Filtro de saída': true, BLOQUEADO: true, Máscara: false, Limpar: false });
  });
});

describe('IdempotencyLab', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('waits at step 0, without an outcome, until it scrolls into view', async () => {
    const observers: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          observers.push(callback);
        }
        observe() {}
        disconnect() {}
      },
    );
    render(<IdempotencyLab />);
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getByText('0 rows')).toBeInTheDocument();
    expect(panel.querySelector('[aria-live]')).toBeEmptyDOMElement();

    act(() => {
      for (const notify of observers) {
        notify([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
      }
    });
    expect(await within(panel).findByText('1 row', undefined, { timeout: 4000 })).toBeInTheDocument();
  });

  it('replays the flow from step 0 when motion is allowed', async () => {
    const observers: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          observers.push(callback);
        }
        observe() {}
        disconnect() {}
      },
    );
    const user = userEvent.setup();
    render(<IdempotencyLab />);
    const panel = screen.getByRole('tabpanel');
    act(() => {
      for (const notify of observers) {
        notify([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
      }
    });
    expect(await within(panel).findByText('1 row', undefined, { timeout: 4000 })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Replay' }));
    expect(within(panel).getByText('0 rows')).toBeInTheDocument();
    expect(await within(panel).findByText('1 row', undefined, { timeout: 4000 })).toBeInTheDocument();
  });

  it('offers no Replay where IntersectionObserver is missing, only the finished flow', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<IdempotencyLab />);
    expect(screen.getByRole('tabpanel').querySelector('[aria-live]')).not.toBeEmptyDOMElement();
    expect(screen.queryByRole('button', { name: 'Replay' })).not.toBeInTheDocument();
  });

  it('shows the finished flow straight away with reduced motion', () => {
    setReducedMotion(true);
    render(<IdempotencyLab />);
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getByText('1 row')).toBeInTheDocument();
    expect(panel.querySelector('[aria-live]')).not.toBeEmptyDOMElement();
    expect(screen.queryByRole('button', { name: 'Replay' })).not.toBeInTheDocument();
  });

  it('answers a retry after a timeout with 409 and keeps a single pending payout', async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    render(<IdempotencyLab />);
    await user.click(screen.getByRole('tab', { name: 'Timeout + retry' }));
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getByText('409 Conflict')).toBeInTheDocument();
    expect(within(panel).getByText('1 row')).toBeInTheDocument();
    expect(within(panel).getByText('pending')).toBeInTheDocument();
    expect(within(panel).getByText(/waiting for reconciliation/)).toBeInTheDocument();
  });

  it('releases the order only on a proven refusal', async () => {
    setReducedMotion(true);
    const user = userEvent.setup();
    render(<IdempotencyLab />);
    await user.click(screen.getByRole('tab', { name: 'Provider refuses' }));
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getByText('refused')).toBeInTheDocument();
    expect(within(panel).getByText(/Order released, a new attempt is safe/)).toBeInTheDocument();
  });
});

describe('Pulso edition', () => {
  it('starts on the first edition at 120.0% coverage', () => {
    render(<PulsoEdition />);
    expect(screen.getByRole('tab', { name: /00h/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('120.0%')).toBeInTheDocument();
  });

  it('alerts under the illustrative floor and never shows a missing source as zero', async () => {
    const user = userEvent.setup();
    render(<PulsoEdition />);
    await user.click(screen.getByRole('tab', { name: /16h/ }));
    expect(screen.getByRole('list', { name: 'Alerts' })).toHaveTextContent('Coverage is under the illustrative 80% floor');

    await user.click(screen.getByRole('tab', { name: /20h/ }));
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getByText('Unavailable')).toBeInTheDocument();
    expect(within(panel).getByText('not published')).toBeInTheDocument();
    expect(within(panel).queryByText('0.0%')).not.toBeInTheDocument();
  });

  it('applies the illustrative 80% boundary exactly', () => {
    const at = (coverage: number): PulsoEditionData => ({
      slot: 'x',
      time: 'x',
      backing: { hot: coverage * 100000, cold: 0, pix: 0 },
      obligations: { wallets: 100000, prediction: 0, points: 0 },
      treasury: 0,
    });
    expect(summarize([at(0.8)], 0).alerts).toEqual([]);
    expect(summarize([at(0.79999)], 0).alerts).toEqual(['Coverage is under the illustrative 80% floor']);
    expect(summarize(PULSO_EDITIONS, 0).coverage).toBeCloseTo(1.2, 10);
  });
});

describe('Waterfall', () => {
  it('exposes every step to keyboard users and offers a table view', async () => {
    const user = userEvent.setup();
    render(<Waterfall steps={SYNTHETIC_BRIDGE} />);
    const bars = screen.getAllByRole('img');
    expect(bars).toHaveLength(SYNTHETIC_BRIDGE.length);
    act(() => at(bars, 1).focus());
    expect(screen.getByText('More exams of the same kinds, at last month’s mix and prices.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'table' }));
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(SYNTHETIC_BRIDGE.length + 1);
    // pt-BR currency: R$, a non-breaking space, and a dot for thousands.
    expect(within(table).getAllByText(/^R\$\s343\.124$/).length).toBeGreaterThan(0);
  });

  it('shows a step on a tap and keeps it after the finger lifts, until tapped again', () => {
    render(<Waterfall steps={SYNTHETIC_BRIDGE} />);
    const volume = at(screen.getAllByRole('img'), 1);
    const note = 'More exams of the same kinds, at last month’s mix and prices.';

    fireEvent.pointerDown(volume, { pointerType: 'touch' });
    fireEvent.pointerUp(volume, { pointerType: 'touch' });
    expect(screen.getByText(note)).toBeInTheDocument();
    // Touch fires pointerleave as soon as the finger lifts; the step must stay shown.
    fireEvent.pointerLeave(volume, { pointerType: 'touch' });
    expect(screen.getByText(note)).toBeInTheDocument();

    fireEvent.pointerDown(volume, { pointerType: 'touch' });
    fireEvent.pointerUp(volume, { pointerType: 'touch' });
    expect(screen.queryByText(note)).not.toBeInTheDocument();
    expect(screen.getByText('Change of the month')).toBeInTheDocument();
  });

  it('selects nothing when a touch turns into a scroll', () => {
    render(<Waterfall steps={SYNTHETIC_BRIDGE} />);
    const volume = at(screen.getAllByRole('img'), 1);

    fireEvent.pointerDown(volume, { pointerType: 'touch' });
    fireEvent.pointerCancel(volume, { pointerType: 'touch' });
    fireEvent.pointerLeave(volume, { pointerType: 'touch' });
    expect(screen.getByText('Change of the month')).toBeInTheDocument();
  });

  it('previews a step while a mouse hovers it', () => {
    render(<Waterfall steps={SYNTHETIC_BRIDGE} />);
    const volume = at(screen.getAllByRole('img'), 1);
    const note = 'More exams of the same kinds, at last month’s mix and prices.';
    fireEvent.pointerEnter(volume, { pointerType: 'mouse' });
    expect(screen.getByText(note)).toBeInTheDocument();
    fireEvent.pointerLeave(volume, { pointerType: 'mouse' });
    expect(screen.queryByText(note)).not.toBeInTheDocument();
  });
});
