import "@testing-library/jest-dom";
import { vi } from "vitest";

// jsdom doesn't implement <canvas> rendering, which Chart.js needs.
// We don't want to test that Chart.js itself draws correctly (that's
// Chart.js's own test suite's job) - we just want to confirm our
// components pass the right data to it. So we replace the chart
// components with simple stand-ins that expose their props for
// assertions, instead of installing a native canvas binding.
vi.mock("react-chartjs-2", () => ({
  Bar: ({ data }) => {
    const React = require("react");
    return React.createElement("div", {
      "data-testid": "mock-bar-chart",
      "data-chart-json": JSON.stringify(data),
    });
  },
}));
