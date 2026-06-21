process.env.USE_MEMORY_DB = process.env.USE_MEMORY_DB || "1";
process.env.PORT = process.env.PORT || "5000";
process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

await import("./server.js");
