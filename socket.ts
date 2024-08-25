import { io } from "socket.io-client";

export const socket = io(
  process.env.EXPO_PUBLIC_URL || "http://192.168.0.128:3000"
);
