const test = require('node:test');
const assert = require('node:assert/strict');
const { sortByCreatedAtDesc } = require('./sortByCreatedAt');

function createTimestamp(seconds) {
  return { toDate: () => new Date(seconds * 1000) };
}

test('sorts items by createdAt in descending order', () => {
  const items = [
    { id: 1, createdAt: createTimestamp(10) },
    { id: 2, createdAt: createTimestamp(30) },
    { id: 3, createdAt: createTimestamp(20) },
  ];

  const sorted = sortByCreatedAtDesc(items);

  assert.deepEqual(sorted.map((item) => item.id), [2, 3, 1]);
});

test('keeps items without a timestamp at the end', () => {
  const items = [
    { id: 1, createdAt: null },
    { id: 2, createdAt: createTimestamp(5) },
    { id: 3, createdAt: undefined },
  ];

  const sorted = sortByCreatedAtDesc(items);

  assert.deepEqual(sorted.map((item) => item.id), [2, 1, 3]);
});
