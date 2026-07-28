import { formatDate } from "./formatDate";

test('returns "Just now" when there is no timestamp', () => {
  expect(formatDate(null)).toBe("Just now");
  expect(formatDate(undefined)).toBe("Just now");
});

test("formats a Firestore-style timestamp (object with toDate())", () => {
  const timestamp = { toDate: () => new Date("2026-03-05T12:00:00Z") };
  expect(formatDate(timestamp)).toBe(
    new Date("2026-03-05T12:00:00Z").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
  );
});

test("formats a plain Date object", () => {
  const date = new Date("2026-01-15T09:30:00Z");
  expect(formatDate(date)).toBe(
    date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
  );
});
