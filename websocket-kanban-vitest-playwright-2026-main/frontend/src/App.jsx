import React from "react";
import KanbanBoard from "./components/KanbanBoard";

function App() {
  return (
    <div className="App min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-indigo-950 py-8 px-4 sm:px-6 lg:px-8 text-slate-100 relative overflow-hidden">
      {/* Background glowing aurora blobs */}
      <div className="absolute top-[-15%] left-[-15%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-15%] w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[10%] w-[450px] h-[450px] rounded-full bg-blue-500/5 blur-[100px] pointer-events-none" />

      {/* Subtle dot grid pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] pointer-events-none" />

      <div className="relative z-10">
        <h1 className="text-3xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-sky-200 to-emerald-250 mb-8 sm:text-4xl">Real-time Kanban Board</h1>
        <KanbanBoard />
      </div>
    </div>
  );
}

export default App;
