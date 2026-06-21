import { describe, test, expect } from "vitest";
import {
  getTasksByColumn,
  addTaskToList,
  removeTaskFromList,
  updateTaskInList,
} from "../../taskHelpers";

const sampleTasks = [
  { id: "1", title: "Task A", column: "todo" },
  { id: "2", title: "Task B", column: "in-progress" },
  { id: "3", title: "Task C", column: "todo" },
];

describe("getTasksByColumn", () => {
  test("returns only tasks matching the given column", () => {
    const result = getTasksByColumn(sampleTasks, "todo");
    expect(result).toHaveLength(2);
    expect(result.map((t) => t.id)).toEqual(["1", "3"]);
  });

  test("returns an empty array when no tasks match", () => {
    const result = getTasksByColumn(sampleTasks, "done");
    expect(result).toEqual([]);
  });

  test("does not mutate the original array", () => {
    const original = [...sampleTasks];
    getTasksByColumn(sampleTasks, "todo");
    expect(sampleTasks).toEqual(original);
  });
});

describe("addTaskToList", () => {
  test("appends the new task to the end of the list", () => {
    const newTask = { id: "4", title: "Task D", column: "todo" };
    const result = addTaskToList(sampleTasks, newTask);
    expect(result).toHaveLength(4);
    expect(result[3]).toEqual(newTask);
  });

  test("does not mutate the original array", () => {
    const original = [...sampleTasks];
    addTaskToList(sampleTasks, { id: "4", title: "Task D", column: "todo" });
    expect(sampleTasks).toEqual(original);
  });
});

describe("removeTaskFromList", () => {
  test("removes the task with the matching id", () => {
    const result = removeTaskFromList(sampleTasks, "2");
    expect(result).toHaveLength(2);
    expect(result.find((t) => t.id === "2")).toBeUndefined();
  });

  test("returns the same-length list if id is not found", () => {
    const result = removeTaskFromList(sampleTasks, "does-not-exist");
    expect(result).toHaveLength(3);
  });
});

describe("updateTaskInList", () => {
  test("replaces the task with matching id with the updated version", () => {
    const updated = { id: "2", title: "Task B Updated", column: "done" };
    const result = updateTaskInList(sampleTasks, updated);
    expect(result.find((t) => t.id === "2")).toEqual(updated);
  });

  test("leaves other tasks unchanged", () => {
    const updated = { id: "2", title: "Task B Updated", column: "done" };
    const result = updateTaskInList(sampleTasks, updated);
    expect(result.find((t) => t.id === "1")).toEqual(sampleTasks[0]);
  });
});
