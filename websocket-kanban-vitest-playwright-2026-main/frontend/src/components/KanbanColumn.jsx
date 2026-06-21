import React from "react";
import { useDroppable } from "@dnd-kit/core";
import TaskCard from "./TaskCard";

const COLUMN_STYLES = {
  todo: {
    bg: "bg-slate-900/50 border-slate-800/80",
    borderOver: "border-slate-650 bg-slate-800/40",
    accentLine: "bg-slate-550 bg-slate-500",
  },
  "in-progress": {
    bg: "bg-indigo-950/20 border-indigo-900/35",
    borderOver: "border-indigo-800 bg-indigo-900/25",
    accentLine: "bg-blue-400",
  },
  done: {
    bg: "bg-emerald-950/15 border-emerald-900/30",
    borderOver: "border-emerald-800 bg-emerald-900/20",
    accentLine: "bg-emerald-400",
  },
};

function KanbanColumn({ column, tasks, onEdit, onDelete }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  const styles = COLUMN_STYLES[column.id] || COLUMN_STYLES.todo;

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column ${styles.bg} border-2 rounded-2xl p-4 transition-all duration-200 min-h-[500px] flex flex-col shadow-sm ${
        isOver ? `kanban-column--drag-over ${styles.borderOver}` : ""
      }`}
      data-column-id={column.id}
    >
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-dashed border-slate-850 border-slate-800/80">
        <h3 className="kanban-column__title font-bold text-slate-200 text-base flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${styles.accentLine}`} />
          {column.label} ({tasks.length})
        </h3>
      </div>
      <div className="kanban-column__tasks space-y-3 flex-grow">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}

export default KanbanColumn;
