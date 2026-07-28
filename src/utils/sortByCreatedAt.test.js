const { sortByCreatedAtDesc } = require("./sortByCreatedAt");

function createTimestamp(seconds) {
  return { toDate: () => new Date(seconds * 1000) };
}

test("sorts items by createdAt in descending order", () => {
  const items = [
    { id: 1, createdAt: createTimestamp(10) },
    { id: 2, createdAt: createTimestamp(30) },
    { id: 3, createdAt: createTimestamp(20) },
  ];

  const sorted = sortByCreatedAtDesc(items);

  expect(sorted.map((item) => item.id)).toEqual([2, 3, 1]);
});

test("keeps items without a timestamp at the end", () => {
  const items = [
    { id: 1, createdAt: null },
    { id: 2, createdAt: createTimestamp(5) },
    { id: 3, createdAt: undefined },
  ];

  const sorted = sortByCreatedAtDesc(items);

  expect(sorted.map((item) => item.id)).toEqual([2, 1, 3]);
});

test("does not mutate the original array", () => {
  const items = [{ id: 1, createdAt: createTimestamp(1) }, { id: 2, createdAt: createTimestamp(2) }];
  const original = [...items];

  sortByCreatedAtDesc(items);

  expect(items).toEqual(original);
});
