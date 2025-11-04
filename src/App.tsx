import "./styles/unistyles";
import store from "@redux/store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import checkLocalStorage from "@utils/handleLocalStorage";
import React, { useLayoutEffect, useState, useEffect } from "react";
import { Provider } from "react-redux";
import Routes from "./navigations/Routes";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { setMaintenanceHandler } from "@utils/apiClient";
import MaintenancePopup from "@utils/MaintenancePopup";
import { useInAppUpdate } from "@utils/useInAppUpdate";

const App = (): React.JSX.Element => {
  const [maintenanceVisible, setMaintenanceVisible] = useState(false);

  useInAppUpdate();

  useLayoutEffect(() => {
    checkLocalStorage();
  }, []);

  useEffect(() => {
    // Register global handler when app mounts
    setMaintenanceHandler(() => {
      setMaintenanceVisible(true);
    });
  }, []);

  const queryClient = new QueryClient();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <Routes />

          {/* Global maintenance popup */}
          <MaintenancePopup
            visible={maintenanceVisible}
            onClose={() => setMaintenanceVisible(false)}
          />
        </QueryClientProvider>
      </Provider>
    </GestureHandlerRootView>
  );
};

export default App;
