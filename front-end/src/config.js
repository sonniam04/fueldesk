// Base URL of the back-end API and Socket.IO server.
// Override with VITE_API_URL in front-end/.env (e.g. for a deployed back-end).
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
