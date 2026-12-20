import test from 'node:test';
import assert from 'node:assert/strict';
import { joinItems, kindOf } from '../js/upload.js';

const at = (str, y, height = 10) => ({ str, height, transform: [1, 0, 0, 1, 0, y] });

test('PDF pieces become lines and paragraphs', () => {
  assert.equal(joinItems([at('Pay by ', 700), at('31 January', 700), at('at the office', 688), at('Late fee', 650)]),
    'Pay by 31 January\nat the office\n\nLate fee');
});
test('file kinds', () => {
  assert.equal(kindOf({ name: 'a.PDF', type: '' }), 'pdf');
  assert.equal(kindOf({ name: 'a', type: 'image/jpeg' }), 'image');
  assert.equal(kindOf({ name: 'a.docx', type: '' }), null);
});
