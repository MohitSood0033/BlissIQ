// src/navigation/Routes.tsx
import type { RootState } from "@redux/store";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useSelector } from "@redux/hooks";
import React, { useEffect } from "react";
import AuthStack from "./AuthStack";
import MainStack from "./MainStack";
import Toast from "react-native-toast-message";
import { useSocket } from "../hooks/useSocket";

const Stack = createNativeStackNavigator();

const Routes = () => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const isLoggedIn = userData?.id != 0;

  console.log(`[Routes] User logged in: ${isLoggedIn}, User ID: ${userData || "null"}`);

  // Initialize socket connection when logged in
  const socket = useSocket(userData || null, isLoggedIn);

  // Log socket connection status
  useEffect(() => {
    if (socket) {
      console.log("[Routes] Socket instance created:", socket);

      // Connection events
      socket.on("connect", () => {
        console.log("[Socket] Connected to server, Socket ID:", socket.id);
      });

      socket.on("disconnect", (reason) => {
        console.log("[Socket] Disconnected from server. Reason:", reason);
      });

      socket.on("connect_error", (error) => {
        console.log("[Socket] Connection error:", error.message);
      });

      // Listen for custom events from server
      socket.on("some_event", (data) => {
        console.log('[Socket] Received "some_event" with data:', data);
      });

      return () => {
        console.log("[Routes] Cleaning up socket listeners");
        socket.off("connect");
        socket.off("disconnect");
        socket.off("connect_error");
        socket.off("some_event");
      };
    } else {
      console.log("[Routes] No socket instance created (user not logged in)");
    }
  }, [socket]);

  return (
    <>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isLoggedIn ? (
            <Stack.Screen name="MainStack" component={MainStack} />
          ) : (
            <Stack.Screen name="AuthStack" component={AuthStack} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
      <Toast />
    </>
  );
};

export default Routes;
