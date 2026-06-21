import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, within, act } from "@testing-library/react";

// Mock the shared socket module before importing KanbanBoard, since
// KanbanBoard imports `socket` at module load time.
vi.mock("../../socket", () => {
  const handlers = {};

  const mockSocket = {
    on: vi.fn((event, callback) => {
      handlers[event] = callback;
    }),
    off: vi.fn((event) => {
      delete handlers[event];
    }),
    emit: vi.fn(),
    // Test helper: simulate the server pushing an event to this client.
    __trigger: (event, payload) => {
      if (handlers[event]) handlers[event](payload);
    },
  };

  return { socket: mockSocket };
});

import KanbanBoard from "../../components/KanbanBoard";
import { socket } from "../../socket";

describe("KanbanBoard WebSocket integration", () => {
  beforeEach(() => {
    socket.emit.mockClear();
  });

  test("shows a loading state until sync:tasks is received", () => {
    render(<KanbanBoard />);
    expect(screen.getByText(/loading tasks/i)).toBeInTheDocument();
  });

  test("renders tasks received via sync:tasks, grouped by column", () => {
    render(<KanbanBoard />);

    act(() => {
      socket.__trigger("sync:tasks", [
        { id: "1", title: "Fix login bug", column: "todo", priority: "High", category: "Bug" },
        { id: "2", title: "Write docs", column: "done", priority: "Low", category: "Feature" },
      ]);
    });

    expect(screen.getByText("Fix login bug")).toBeInTheDocument();
    expect(screen.getByText("Write docs")).toBeInTheDocument();

    const todoColumn = screen.getByText(/To Do/).closest(".kanban-column");
    expect(within(todoColumn).getByText("Fix login bug")).toBeInTheDocument();
  });

  test("adds a new task to the board when task:create is received", () => {
    render(<KanbanBoard />);

    // Sync first, same as a real connection would.
    act(() => {
      socket.__trigger("sync:tasks", []);
    });
    expect(screen.getByText(/To Do \(0\)/)).toBeInTheDocument();

    // Simulate another client creating a task; the server broadcasts it back.
    act(() => {
      socket.__trigger("task:create", {
        id: "99",
        title: "New incoming task",
        column: "todo",
        priority: "Medium",
        category: "Enhancement",
      });
    });

    expect(screen.getByText("New incoming task")).toBeInTheDocument();
    expect(screen.getByText(/To Do \(1\)/)).toBeInTheDocument();
  });

  test("emits task:create with the entered title when the form is submitted", async () => {
    const { default: userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();

    render(<KanbanBoard />);
    act(() => {
      socket.__trigger("sync:tasks", []);
    });

    const input = screen.getByPlaceholderText(/new task title/i);
    await user.type(input, "Brand new task");
    await user.click(screen.getByRole("button", { name: /add task/i }));

    expect(socket.emit).toHaveBeenCalledWith(
      "task:create",
      expect.objectContaining({ title: "Brand new task" })
    );
  });
});
