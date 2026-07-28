import React from "react";
import { render } from "@testing-library/react-native";
import StatusPill, { statusColor } from "./StatusPill";
import { colors } from "../theme/colors";

test("statusColor maps each known status to its brand color", () => {
  expect(statusColor("Resolved")).toBe(colors.statusResolved);
  expect(statusColor("In Progress")).toBe(colors.statusInProgress);
  expect(statusColor("Pending")).toBe(colors.statusPending);
});

test("statusColor falls back to the pending color for an unknown status", () => {
  expect(statusColor("Unknown")).toBe(colors.statusPending);
});

test("renders the status label as visible text", () => {
  const { getByText } = render(<StatusPill status="Resolved" />);
  expect(getByText("Resolved")).toBeTruthy();
});
