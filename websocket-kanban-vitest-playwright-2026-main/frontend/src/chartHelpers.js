// Pure functions for deriving chart-ready data from a tasks array.
// Kept separate from the chart component so the logic can be
// unit tested without rendering Chart.js or any DOM.

const COLUMN_ORDER = ["todo", "in-progress", "done"];
const COLUMN_LABELS = {
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Done",
};

export function getTaskCountsByColumn(tasks) {
  const counts = { todo: 0, "in-progress": 0, done: 0 };
  for (const task of tasks) {
    if (counts[task.column] !== undefined) {
      counts[task.column] += 1;
    }
  }
  return counts;
}

export function getCompletionPercentage(tasks) {
  if (tasks.length === 0) return 0;
  const doneCount = tasks.filter((t) => t.column === "done").length;
  return Math.round((doneCount / tasks.length) * 100);
}

// Shapes data for a Chart.js bar chart of task counts per column.
export function buildColumnCountsChartData(tasks) {
  const counts = getTaskCountsByColumn(tasks);
  return {
    labels: COLUMN_ORDER.map((id) => COLUMN_LABELS[id]),
    datasets: [
      {
        label: "Tasks",
        data: COLUMN_ORDER.map((id) => counts[id]),
        backgroundColor: ["#94a3b8", "#60a5fa", "#34d399"],
      },
    ],
  };
}
