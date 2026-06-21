process.env.USE_MEMORY_DB = "1";
process.env.PORT = "5010";
process.env.CLIENT_URL = "http://localhost:3010";

await import("./server.js");
