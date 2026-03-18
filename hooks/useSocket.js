// hooks/useSocket.js
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

// Module-level singleton — persists across re-renders and hot reloads
let socketInstance = null;

export function useSocket() {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // If singleton already exists, reuse it and sync state
    if (socketInstance) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSocket(socketInstance);
      setIsConnected(socketInstance.connected);
      return;
    }

    const URL =
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:5000";

    socketInstance = io(URL, {
      transports: ["websocket"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    socketInstance.on("connect", () => {
      console.log("✅ Socket connected:", socketInstance.id);
      setIsConnected(true);
      // FIX: Set socket in state only after it's truly connected so consumers
      // never receive an unconnected instance with no .on() support issues.
      setSocket(socketInstance);
    });

    socketInstance.on("disconnect", (reason) => {
      console.log("❌ Socket disconnected:", reason);
      setIsConnected(false);
      if (reason === "io server disconnect") {
        socketInstance.connect();
      }
    });

    socketInstance.on("reconnect", (attempt) => {
      console.log(`🔄 Socket reconnected after ${attempt} attempts`);
      setIsConnected(true);
      setSocket(socketInstance);
    });

    socketInstance.on("reconnect_error", (error) => {
      console.error("❌ Reconnection error:", error.message);
    });

    socketInstance.on("connect_error", (error) => {
      console.error("❌ Connection error:", error.message);
      setIsConnected(false);
    });

    // FIX: Do NOT call setSocket here before connection — wait for "connect"
    // event above so downstream hooks never get a not-yet-connected socket.

    return () => {
      // Do not destroy the singleton on unmount — it should persist for the
      // lifetime of the app. Only clean up if you want full disconnection:
      // socketInstance?.disconnect();
      // socketInstance = null;
    };
  }, []);

  // FIX: Return named object — callers must destructure as { socket, isConnected }
  return { socket, isConnected };
}