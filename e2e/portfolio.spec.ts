import { expect, test } from '@playwright/test';

test.describe('FIAP section', () => {
  test('a visitor reaches it from the header and reads three projects', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'FIAP' }).click();
    const section = page.locator('#fiap');
    await expect(section).toBeInViewport({ ratio: 0.05 });
    await expect(section.getByRole('heading', { level: 3 })).toHaveText(['TerraPulse', 'JOVI Flow', 'guarda-pii-br']);
  });

  test('TerraPulse says its repository is private and offers no link', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#terrapulse');
    await expect(card).toContainText('Private repository, no public link');
    await expect(card.getByRole('link')).toHaveCount(0);
  });

  test('JOVI Flow and guarda-pii-br link to their live pages and repositories', async ({ page }) => {
    await page.goto('/');
    const href = (project: string, name: RegExp) =>
      page.locator(`#${project}`).getByRole('link', { name }).getAttribute('href');
    expect(await href('jovi-flow', /Live demo/)).toBe('https://jgfurlan.github.io/JOVI-Flow-FIAP-2026/');
    expect(await href('jovi-flow', /Repository/)).toBe('https://github.com/jgfurlan/JOVI-Flow-FIAP-2026');
    expect(await href('guarda-pii-br', /Playground/)).toBe('https://jgfurlan.github.io/guarda-pii-br/');
    expect(await href('guarda-pii-br', /Repository/)).toBe('https://github.com/jgfurlan/guarda-pii-br');
  });

  test('a screenshot opens full screen and Escape closes it', async ({ page }) => {
    await page.goto('/');
    await page.locator('#guarda-pii-br').getByRole('button', { name: /^Full screen/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Playground, full screen' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('img')).toHaveAttribute('src', /guarda-playground\.webp$/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('a phone gets the -m.webp crops', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.goto('/');
    for (const [project, crop] of [
      ['jovi-flow', 'jovi-demo-m.webp'],
      ['guarda-pii-br', 'guarda-playground-m.webp'],
    ] as const) {
      const img = page.locator(`#${project} img`).first();
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => (el as unknown as { currentSrc: string }).currentSrc)).toContain(crop);
    }
    await context.close();
  });

  test('on a phone every card and its Full screen button fit inside the window', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('/');
    // A glossary whose translation column overflows keeps its own box width but grows its scroll width.
    const spill = await page.locator('#fiap dl').evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).length);
    expect(spill).toBe(0);
    for (const selector of ['#fiap article', '#fiap article button', '#open-source article']) {
      for (const box of await page.locator(selector).evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right };
        }),
      )) {
        expect(box.left, selector).toBeGreaterThanOrEqual(0);
        expect(box.right, selector).toBeLessThanOrEqual(390);
      }
    }
    await context.close();
  });
});

test.describe('Open source filter', () => {
  const cards = (page: import('@playwright/test').Page) => page.locator('#open-source article');
  const statuses = async (page: import('@playwright/test').Page) =>
    cards(page).evaluateAll((els) => els.map((el) => el.querySelector('span.rounded-full')?.textContent?.trim()));

  test('Open shows only open pull requests, each badged Open', async ({ page }) => {
    await page.goto('/');
    const group = page.getByRole('group', { name: 'Filter by pull request status' });
    await group.getByRole('button', { name: 'Open', exact: true }).click();
    await expect(group.getByRole('button', { name: 'Open', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(cards(page)).toHaveCount(3);
    expect(await statuses(page)).toEqual(['Open', 'Open', 'Open']);
    await expect(page.locator('#open-source')).toContainText('chrome-devtools-axi');
    await expect(page.locator('#open-source')).toContainText('temporalio/ai-integrations');
    await expect(page.locator('#open-source')).toContainText('Infisical/infisical');
  });

  test('Merged hides every open pull request and keeps the maintainer port labelled', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Merged', exact: true }).click();
    const found = await statuses(page);
    expect(found.length).toBe(4);
    expect(found).not.toContain('Open');
    expect(found).toContain('Merged via maintainer');
    const port = page.locator('#open-source article', { hasText: 'kunchenguid/axi' });
    await expect(port.getByRole('link', { name: /gemini-axi in the community catalog/ })).toHaveAttribute(
      'href',
      'https://github.com/kunchenguid/axi/pull/322',
    );
  });

  test('All brings every card back', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open', exact: true }).click();
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await expect(cards(page)).toHaveCount(9);
  });
});
