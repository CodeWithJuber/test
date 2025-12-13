const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { normalizeAssistantText } = require('../src/lib/normalizeAssistantText');

describe('normalizeAssistantText', () => {
  it('removes orphaned colons and fixes trailing heading colons', () => {
    const input = 'Hello\n:\n### Translation:\nContent';
    const result = normalizeAssistantText(input);

    assert.strictEqual(result, 'Hello\n### Translation\nContent');
  });

  it('splits smashed bullet lists into separate lines', () => {
    const input = '- First item- Second item- Third item';
    const result = normalizeAssistantText(input);

    assert.strictEqual(result, ['- First item', '- Second item', '- Third item'].join('\n'));
  });

  it('keeps regular text untouched when no fixes are needed', () => {
    const input = 'Regular sentence.\n- Single bullet point';
    const result = normalizeAssistantText(input);

    assert.strictEqual(result, input);
  });
});
