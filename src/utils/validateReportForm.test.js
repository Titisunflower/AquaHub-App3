const { isReportFormValid } = require("./validateReportForm");

test("rejects an empty form", () => {
  expect(isReportFormValid({ title: "", location: "" })).toBe(false);
});

test("rejects a form with only whitespace", () => {
  expect(isReportFormValid({ title: "   ", location: "   " })).toBe(false);
});

test("rejects a form missing just the location", () => {
  expect(isReportFormValid({ title: "Burst pipe", location: "" })).toBe(false);
});

test("accepts a form with both title and location filled in", () => {
  expect(isReportFormValid({ title: "Burst pipe", location: "KG 11 Ave" })).toBe(true);
});
