// Content rules shared by the repository scan (scripts/check-content.mjs)
// and the rendered-page tests. Patterns are assembled from parts so this
// file never contains the strings it forbids.

const join = (...parts) => parts.join('');
const char = (code) => String.fromCharCode(code);

/** @type {ReadonlyArray<{ name: string, pattern: RegExp }>} */
export const CONTENT_RULES = [
  { name: 'em dash (U+2014)', pattern: new RegExp(char(0x2014)) },
  { name: 'en dash (U+2013)', pattern: new RegExp(char(0x2013)) },
  { name: 'retired brand name', pattern: new RegExp(join('hub', '[\\s_-]?', 'swap'), 'i') },
];

/**
 * @param {string} text
 * @returns {string[]} names of the rules the text breaks
 */
export function brokenRules(text) {
  return CONTENT_RULES.filter((rule) => rule.pattern.test(text)).map((rule) => rule.name);
}
