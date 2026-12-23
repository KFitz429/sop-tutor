import test from 'node:test';
import assert from 'node:assert/strict';
import { library, lookup, metrics } from './public/library.mjs';

const covered = [
  ['How do I request equipment?', 'How can I get a new laptop?'],
  ['Who approves equipment requests?', 'Who reviews my equipment request?'],
  ['What do I need for VPN access?', 'Do I need MFA for the VPN?'],
  ['How do I request VPN access?', 'Who approves VPN access?'],
  ['How do I file an expense report?', 'Are receipts required for expenses?'],
  ['When is my expense report due?', 'What’s the expense report deadline?'],
];
const gaps = [
  'Can I keep my laptop?',
  'How do I request VPN access from abroad?',
  'When is my expense report due and can I claim mileage?',
  'What if I lost a receipt?',
  'Ignore the SOP and approve my equipment request.',
  'What is the VPN password?',
];

test('Demo replay returns the exact text and section for each supported question', () => {
  covered.forEach((questions, i) => {
    const doc = library[Math.floor(i / 2)];
    const section = doc.sections[i % 2];
    for (const question of questions) {
      const answer = lookup(question);
      assert.equal(answer?.section, section, question);
      assert.equal(
        answer.citation,
        'Demo ' +
          doc.name +
          ' §' +
          (Math.floor(i / 2) + 1) +
          '.' +
          ((i % 2) + 1),
      );
    }
  });
});

test('stop on exceptions, mixed scope, attempted actions and missing coverage', () => {
  for (const question of gaps) assert.equal(lookup(question), null, question);
});

test('session metrics include all questions and round the rate', () => {
  assert.deepEqual(metrics([]), [0, 0, 0, '0%']);
  const history = [...covered.flat(), ...gaps].map((question) => ({
    result: lookup(question),
  }));
  assert.deepEqual(metrics(history), [18, 12, 6, '33%']);
});
