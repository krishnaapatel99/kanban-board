import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

// A single shared socket instance for the whole app.
// Importing this file anywhere returns the same connection,
// rather than each component opening its own.
export const socket = io(SOCKET_URL, {
  autoConnect: true,
});
