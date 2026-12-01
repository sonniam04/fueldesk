import { API_URL } from "./config";
// src/socket.js
import { io } from "socket.io-client";

// สร้าง socket instance
export const socket = io(API_URL, {
    withCredentials: true,
    transports: ['websocket'],
});
