// hooks/useSocket.ts
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { Platform } from "react-native";
import DeviceInfo from "react-native-device-info";
import { jwtDecode } from "jwt-decode";
import apiConfig from "@utils/apiConfig";

const SOCKET_URL = apiConfig.BASE_URL;

interface DecodedToken {
  id: string;
  [key: string]: any;
}

export function useSocket(token: string | null, isLoggedIn: boolean): Socket | null {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    console.log("📍 useSocket effect triggered");

    if (!isLoggedIn || !token) {
      console.log("⛔ Skipping socket connection - user not logged in or token missing");
      return;
    }

    const getDeviceInfoAndConnect = async () => {
      try {
        // Decode token to get user ID
        const decoded: DecodedToken = jwtDecode(token);
        const actualUserId = decoded?.id;

        console.log("🧾 Decoded JWT user data:", decoded);

        if (!actualUserId) {
          console.warn("⚠️ No 'id' found in decoded token.");
          return;
        }
        const deviceName = await DeviceInfo.getDeviceName(); // e.g., "Harsh’s Pixel"
        const modelId = await DeviceInfo.getModel(); // e.g., "Pixel 7"

        const model = `${deviceName} (${modelId})`;
        // Get device info
        const deviceInfo = {
          platform: Platform.OS === "ios" ? "iOS" : "Android",
          version: Platform.Version?.toString(),
          model: model,
        };

        console.log("📱 Device Info:", deviceInfo);

        // Connect to socket
        const socket = io(SOCKET_URL, {
          transports: ["websocket"],
          reconnection: true,
          reconnectionAttempts: 10,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
        });

        socketRef.current = socket;

        const payload = {
          userId: actualUserId,
          deviceInfo,
        };

        socket.on("connect", () => {
          console.log("✅ Socket connected:", socket.id);
          console.log("📤 Sending to socket on connect:", payload);
          socket.emit("user_connected", payload);
        });

        socket.on("disconnect", () => {
          console.log("❌ Socket disconnected");
        });

        socket.io.on("reconnect", (attempt) => {
          console.log(`🔁 Reconnected after ${attempt} attempts`);
          console.log("📤 Sending to socket on reconnect:", payload);
          socket.emit("user_connected", payload);
        });

        socket.io.on("reconnect_failed", () => {
          console.log("⚠️ Reconnect failed");
        });
      } catch (err) {
        console.error("❌ Failed to decode token or connect socket:", err);
      }
    };

    getDeviceInfoAndConnect();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        console.log("🛑 Socket disconnected manually");
      }
    };
  }, [token, isLoggedIn]);

  return socketRef.current;
}
