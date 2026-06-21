import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { isImageType } from "../uploadHelpers";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

const PRIORITY_CLASSES = {
  high: "bg-rose-50 text-rose-700 border-rose-100",
  medium: "bg-amber-50 text-amber-600 border-amber-100",
  low: "bg-emerald-50 text-emerald-700 border-emerald-100",
};

function TaskCard({ task, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: isDragging ? 10 : "auto",
      }
    : undefined;

  const attachment = task.attachment;
  const hasAttachment = attachment && attachment.url;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card ${
        isDragging ? "task-card--dragging opacity-50 scale-95 border-dashed" : ""
      } bg-slate-900/80 border border-slate-800 rounded-xl shadow-sm hover:shadow-md hover:border-slate-700/80 transition-all duration-200 p-4 flex flex-col gap-3 group`}
      data-task-id={task.id}
    >
      {/* Drag handle: only this element starts a drag, so Edit/Delete
          buttons below remain clickable without triggering a drag. */}
      <div
        className="task-card__drag-handle cursor-grab active:cursor-grabbing flex-grow flex flex-col gap-1.5"
        {...listeners}
        {...attributes}
      >
        <h4 className="task-card__title font-bold text-slate-100 text-sm tracking-tight leading-snug line-clamp-2">
          {task.title}
        </h4>
        {task.description && (
          <p className="task-card__description text-xs text-slate-400 leading-relaxed line-clamp-3">
            {task.description}
          </p>
        )}
        <div className="task-card__meta flex flex-wrap gap-1.5 items-center mt-1">
          <span
            className={`badge badge--priority-${task.priority?.toLowerCase()} text-[10px] font-bold px-2 py-0.5 border rounded-md uppercase tracking-wider ${
              PRIORITY_CLASSES[task.priority?.toLowerCase()] || PRIORITY_CLASSES.low
            }`}
          >
            {task.priority}
          </span>
          <span className="badge badge--category text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700/70 rounded-md px-2 py-0.5">
            {task.category}
          </span>
        </div>

        {hasAttachment && (
          <div className="task-card__attachment mt-2 border border-slate-800 rounded-lg overflow-hidden bg-slate-950/40">
            {isImageType(attachment.type) ? (
              <img
                src={`${SOCKET_URL}${attachment.url}`}
                alt={attachment.name}
                className="task-card__attachment-image w-full h-28 object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            ) : (
              <a
                href={`${SOCKET_URL}${attachment.url}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="task-card__attachment-link text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1.5 p-2 truncate"
              >
                📎 {attachment.name}
              </a>
            )}
          </div>
        )}
      </div>
      <div className="task-card__actions flex items-center justify-end gap-1.5 border-t border-slate-800/80 pt-3">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.title}`}
          className="px-2.5 py-1 text-xs font-bold text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-md transition-colors duration-150"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete ${task.title}`}
          className="px-2.5 py-1 text-xs font-bold text-rose-450 text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 rounded-md transition-colors duration-150"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
