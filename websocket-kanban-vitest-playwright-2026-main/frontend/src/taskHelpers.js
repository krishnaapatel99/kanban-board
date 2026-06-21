// Pure functions for working with task arrays.
// Kept separate from KanbanBoard.jsx so they can be unit tested
// without rendering any React components or touching sockets.

export function getTasksByColumn(tasks, columnId) {
  return tasks.filter((task) => task.column === columnId);
}

export function addTaskToList(tasks, newTask) {
  return [...tasks, newTask];
}

export function removeTaskFromList(tasks, taskId) {
  return tasks.filter((task) => task.id !== taskId);
}

export function updateTaskInList(tasks, updatedTask) {
  return tasks.map((task) =>
    task.id === updatedTask.id ? updatedTask : task
  );
}
