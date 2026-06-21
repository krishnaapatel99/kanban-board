import { describe, test, expect } from "vitest";
import {
  getTaskCountsByColumn,
  getCompletionPercentage,
  buildColumnCountsChartData,
} from "../../chartHelpers";

const sampleTasks = [
  { id: "1", column: "todo" },
  { id: "2", column: "todo" },
  { id: "3", column: "in-progress" },
  { id: "4", column: "done" },
];

describe("getTaskCountsByColumn", () => {
  test("counts tasks correctly per column", () => {
    expect(getTaskCountsByColumn(sampleTasks)).toEqual({
      todo: 2,
      "in-progress": 1,
      done: 1,
    });
  });

  test("returns all-zero counts for an empty task list", () => {
    expect(getTaskCountsByColumn([])).toEqual({
      todo: 0,
      "in-progress": 0,
      done: 0,
    });
  });

  test("ignores tasks with an unrecognized column value", () => {
    const tasks = [{ id: "1", column: "archived" }];
    expect(getTaskCountsByColumn(tasks)).toEqual({
      todo: 0,
      "in-progress": 0,
      done: 0,
    });
  });
});

describe("getCompletionPercentage", () => {
  test("calculates the percentage of done tasks, rounded", () => {
    // 1 done out of 4 total = 25%
    expect(getCompletionPercentage(sampleTasks)).toBe(25);
  });

  test("returns 0 for an empty task list (avoids divide-by-zero)", () => {
    expect(getCompletionPercentage([])).toBe(0);
  });

  test("returns 100 when all tasks are done", () => {
    const allDone = [
      { id: "1", column: "done" },
      { id: "2", column: "done" },
    ];
    expect(getCompletionPercentage(allDone)).toBe(100);
  });

  test("returns 0 when no tasks are done", () => {
    const noneDone = [
      { id: "1", column: "todo" },
      { id: "2", column: "in-progress" },
    ];
    expect(getCompletionPercentage(noneDone)).toBe(0);
  });
});

describe("buildColumnCountsChartData", () => {
  test("produces labels and counts in todo/in-progress/done order", () => {
    const chartData = buildColumnCountsChartData(sampleTasks);
    expect(chartData.labels).toEqual(["To Do", "In Progress", "Done"]);
    expect(chartData.datasets[0].data).toEqual([2, 1, 1]);
  });
});
