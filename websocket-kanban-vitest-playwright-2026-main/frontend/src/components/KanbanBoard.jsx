import React, { useEffect, useState } from "react";
import { DndContext, closestCorners } from "@dnd-kit/core";
import { socket } from "../socket";
import KanbanColumn from "./KanbanColumn";
import TaskForm from "./TaskForm";
import ProgressChart from "./ProgressChart";
import {
  getTasksByColumn,
  addTaskToList,
  removeTaskFromList,
  updateTaskInList,
} from "../taskHelpers";

const COLUMNS = [
  { id: "todo", label: "To Do" },
  { id: "in-progress", label: "In Progress" },
  { id: "done", label: "Done" },
];

function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    function handleSyncTasks(initialTasks) {
      setTasks(initialTasks);
      setIsLoading(false);
    }

    function handleTaskCreate(newTask) {
      setTasks((prev) => addTaskToList(prev, newTask));
    }

    function handleTaskUpdate(updatedTask) {
      setTasks((prev) => updateTaskInList(prev, updatedTask));
      setEditingTask((current) =>
        current && current.id === updatedTask.id ? null : current
      );
    }

    function handleTaskMove(movedTask) {
      setTasks((prev) => updateTaskInList(prev, movedTask));
    }

    function handleTaskDelete({ id }) {
      setTasks((prev) => removeTaskFromList(prev, id));
    }

    socket.on("sync:tasks", handleSyncTasks);
    socket.on("task:create", handleTaskCreate);
    socket.on("task:update", handleTaskUpdate);
    socket.on("task:move", handleTaskMove);
    socket.on("task:delete", handleTaskDelete);

    return () => {
      socket.off("sync:tasks", handleSyncTasks);
      socket.off("task:create", handleTaskCreate);
      socket.off("task:update", handleTaskUpdate);
      socket.off("task:move", handleTaskMove);
      socket.off("task:delete", handleTaskDelete);
    };
  }, []);

  function handleFormSubmit(payload) {
    if (editingTask) {
      socket.emit("task:update", payload);
    } else {
      socket.emit("task:create", payload);
    }
  }

  function handleEdit(task) {
    setEditingTask(task);
  }

  function handleCancelEdit() {
    setEditingTask(null);
  }

  function handleDelete(taskId) {
    socket.emit("task:delete", { id: taskId });
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return; // dropped outside any column

    const taskId = active.id;
    const targetColumn = over.id; // KanbanColumn's droppable id === column.id
    const task = tasks.find((t) => t.id === taskId);

    if (!task || task.column === targetColumn) return; // no-op, same column

    // Optimistically update local state so the move feels instant,
    // then tell the server. The server's task:move broadcast (which
    // also reaches this client) will reconcile if anything differs.
    setTasks((prev) =>
      updateTaskInList(prev, { ...task, column: targetColumn })
    );
    socket.emit("task:move", { id: taskId, column: targetColumn });
  }

  if (isLoading) {
    return (
      <div className="kanban-board kanban-board--loading flex flex-col items-center justify-center min-h-[300px]">
        <p className="text-lg font-medium text-slate-500 animate-pulse">Loading tasks…</p>
      </div>
    );
  }

  return (
    <div className="kanban-board max-w-7xl mx-auto space-y-8">
      <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Board</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <TaskForm
          onSubmit={handleFormSubmit}
          editingTask={editingTask}
          onCancelEdit={handleCancelEdit}
        />
        <ProgressChart tasks={tasks} />
      </div>

      <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="kanban-board__columns grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={getTasksByColumn(tasks, column.id)}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}

export default KanbanBoard;
