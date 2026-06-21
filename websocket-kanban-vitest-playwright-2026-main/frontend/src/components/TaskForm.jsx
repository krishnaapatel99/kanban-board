import React, { useState, useEffect } from "react";
import { validateFile, uploadFile, isImageType } from "../uploadHelpers";

const PRIORITIES = ["Low", "Medium", "High"];
const CATEGORIES = ["Bug", "Feature", "Enhancement"];
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

// Used for both creating a new task (editingTask is null) and
// editing an existing one (editingTask is the task object).
function TaskForm({ onSubmit, editingTask, onCancelEdit }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Low");
  const [category, setCategory] = useState("Feature");
  const [attachment, setAttachment] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || "");
      setDescription(editingTask.description || "");
      setPriority(editingTask.priority || "Low");
      setCategory(editingTask.category || "Feature");
      setAttachment(editingTask.attachment || null);
    } else {
      resetForm();
    }
    setFileError(null);
  }, [editingTask]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("Low");
    setCategory("Feature");
    setAttachment(null);
  }

  async function handleFileChange(e) {
    const file = e.target.files[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      setFileError(validation.error);
      return;
    }

    setFileError(null);
    setIsUploading(true);
    try {
      const uploaded = await uploadFile(file);
      setAttachment(uploaded);
    } catch (err) {
      setFileError(err.message || "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleRemoveAttachment() {
    setAttachment(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    if (editingTask) {
      onSubmit({
        id: editingTask.id,
        updates: { title: trimmed, description, priority, category, attachment },
      });
    } else {
      onSubmit({
        title: trimmed,
        description,
        column: "todo",
        priority,
        category,
        attachment,
      });
      resetForm();
    }
  }

  return (
    <form className="task-form bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 w-full h-full flex flex-col backdrop-blur-md" onSubmit={handleSubmit}>
      <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
        <span className="text-base">✨</span>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {editingTask ? "Edit Task" : "Create Task"}
        </h3>
      </div>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New task title"
        aria-label="Task title"
        className="w-full px-4 py-2 text-sm border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-150 placeholder:text-slate-500 bg-slate-950/40 text-slate-100 hover:bg-slate-950/60"
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        aria-label="Task description"
        className="w-full px-4 py-2 text-sm border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-150 placeholder:text-slate-500 bg-slate-950/40 text-slate-100 hover:bg-slate-950/60"
      />

      <div className="flex flex-col sm:flex-row gap-4">
        <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider flex-1">
          Priority
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Priority"
            className="w-full px-3 py-2 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-150 bg-slate-950/65 text-sm text-slate-205 text-slate-200 font-medium cursor-pointer"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider flex-1">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Category"
            className="w-full px-3 py-2 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-150 bg-slate-950/65 text-sm text-slate-205 text-slate-200 font-medium cursor-pointer"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="task-form__attachment border border-dashed border-slate-800 rounded-lg p-4 bg-slate-950/20 flex flex-col gap-2">
        <label htmlFor="task-attachment-input" className="text-xs font-bold text-slate-400 uppercase tracking-wider cursor-pointer">Attachment</label>
        <input
          id="task-attachment-input"
          type="file"
          onChange={handleFileChange}
          aria-label="Attach a file"
          className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-slate-800 file:text-slate-300 hover:file:bg-slate-700 cursor-pointer"
        />

        {isUploading && <p role="status" className="text-xs text-indigo-400 font-bold animate-pulse">Uploading…</p>}

        {fileError && (
          <p role="alert" className="task-form__file-error text-xs text-rose-600 font-bold mt-1">
            {fileError}
          </p>
        )}

        {attachment && !isUploading && (
          <div className="task-form__attachment-preview flex items-center justify-between gap-3 bg-slate-900 p-2 border border-slate-800/80 rounded-lg mt-2 shadow-sm">
            {isImageType(attachment.type) ? (
              <img
                src={`${SOCKET_URL}${attachment.url}`}
                alt={attachment.name}
                className="task-form__attachment-image w-10 h-10 object-cover rounded border border-slate-800"
              />
            ) : (
              <span className="text-xs text-slate-300 font-medium truncate flex-grow">{attachment.name}</span>
            )}
            <button type="button" onClick={handleRemoveAttachment} className="px-2 py-1 text-xs font-bold text-rose-450 text-rose-400 hover:bg-rose-950/30 rounded-md transition-colors duration-150">
              Remove
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 mt-auto">
        {editingTask && (
          <button type="button" onClick={onCancelEdit} className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors duration-150 cursor-pointer">
            Cancel
          </button>
        )}
        <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer">
          {editingTask ? "Save Changes" : "Add Task"}
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
