import "dotenv/config";

import express from "express";
import http from "http";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import cors from "cors";
import Task from "./models/Task.js";
import uploadRouter from "./routes/upload.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const CLIENT_URL = process.env.CLIENT_URL || "*";
const USE_MEMORY_DB = process.env.USE_MEMORY_DB === "1" || !MONGODB_URI;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api", uploadRouter);

let memoryTasks = [];
let nextMemoryId = 1;

function normalizeTask(task) {
  if (!task) return null;
  if (typeof task.toJSON === "function") return task.toJSON();
  return task;
}

function buildMemoryTask(data) {
  const now = new Date().toISOString();
  return {
    id: String(nextMemoryId++),
    title: data.title,
    description: data.description || "",
    column: data.column || "todo",
    priority: data.priority || "Low",
    category: data.category || "Feature",
    attachment: data.attachment || null,
    createdAt: now,
    updatedAt: now,
  };
}

const taskStore = USE_MEMORY_DB
  ? {
      async list() {
        return memoryTasks;
      },
      async create(data) {
        const task = buildMemoryTask(data);
        memoryTasks.push(task);
        return task;
      },
      async update(id, updates) {
        let updated = null;
        memoryTasks = memoryTasks.map((task) => {
          if (task.id !== id) return task;
          updated = { ...task, ...updates, id: task.id, updatedAt: new Date().toISOString() };
          return updated;
        });
        return updated;
      },
      async move(id, column) {
        return this.update(id, { column });
      },
      async delete(id) {
        const existing = memoryTasks.find((task) => task.id === id);
        memoryTasks = memoryTasks.filter((task) => task.id !== id);
        return existing;
      },
      async reset() {
        memoryTasks = [];
        nextMemoryId = 1;
      },
    }
  : {
      async list() {
        const tasks = await Task.find().sort({ createdAt: 1 });
        return tasks.map(normalizeTask);
      },
      async create(data) {
        return normalizeTask(await Task.create(data));
      },
      async update(id, updates) {
        return normalizeTask(await Task.findByIdAndUpdate(id, updates, { new: true }));
      },
      async move(id, column) {
        return this.update(id, { column });
      },
      async delete(id) {
        return normalizeTask(await Task.findByIdAndDelete(id));
      },
    };

if (USE_MEMORY_DB) {
  console.log("Using in-memory task store");
} else {
  mongoose
    .connect(MONGODB_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => {
      console.error("MongoDB connection error:", err.message);
      process.exit(1);
    });
}

app.post("/api/test/reset", async (_req, res) => {
  if (!USE_MEMORY_DB || typeof taskStore.reset !== "function") {
    return res.status(404).json({ error: "Reset is only available in memory mode." });
  }

  await taskStore.reset();
  io.emit("sync:tasks", []);
  res.status(204).end();
});

io.on("connection", async (socket) => {
  console.log("A user connected:", socket.id);

  try {
    socket.emit("sync:tasks", await taskStore.list());
  } catch (err) {
    console.error("Failed to load tasks for sync:", err.message);
    socket.emit("task:error", { action: "sync", message: err.message });
  }

  socket.on("task:create", async (data) => {
    try {
      const task = await taskStore.create({
        title: data.title,
        description: data.description,
        column: data.column,
        priority: data.priority,
        category: data.category,
        attachment: data.attachment,
      });
      io.emit("task:create", task);
    } catch (err) {
      console.error("task:create failed:", err.message);
      socket.emit("task:error", { action: "create", message: err.message });
    }
  });

  socket.on("task:update", async ({ id, updates }) => {
    try {
      const task = await taskStore.update(id, updates);
      if (task) io.emit("task:update", task);
    } catch (err) {
      console.error("task:update failed:", err.message);
      socket.emit("task:error", { action: "update", message: err.message });
    }
  });

  socket.on("task:move", async ({ id, column }) => {
    try {
      const task = await taskStore.move(id, column);
      if (task) io.emit("task:move", task);
    } catch (err) {
      console.error("task:move failed:", err.message);
      socket.emit("task:error", { action: "move", message: err.message });
    }
  });

  socket.on("task:delete", async ({ id }) => {
    try {
      const deleted = await taskStore.delete(id);
      if (deleted) io.emit("task:delete", { id });
    } catch (err) {
      console.error("task:delete failed:", err.message);
      socket.emit("task:error", { action: "delete", message: err.message });
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
