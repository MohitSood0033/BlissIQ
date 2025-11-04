import { useEffect, useRef } from "react";
import { Alert, Linking, Platform } from "react-native";
import VersionCheck from "react-native-version-check";

const LAST_ALERT_KEY = "lastUpdateAlert";
const ALERT_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const useInAppUpdate = () => {
  const hasChecked = useRef(false);

  const checkForUpdate = async () => {
    try {
      if (hasChecked.current) return;
      hasChecked.current = true;

      console.log("🔍 Checking for app updates...");

      // Use VersionCheck's built-in method which handles both platforms
      const updateInfo = await VersionCheck.needUpdate();
      
      console.log("Update info:", updateInfo);

      if (!updateInfo) {
        console.log("Could not fetch update information");
        return;
      }

      if (!updateInfo.isNeeded) {
        console.log("App is up to date");
        return;
      }

      console.log("Update available!");
      console.log("Current:", updateInfo.currentVersion);
      console.log("Latest:", updateInfo.latestVersion);
      console.log("Store URL:", updateInfo.storeUrl);

      // Check last alert time
      const lastAlertTime = await getLastAlertTime();
      const now = Date.now();

      if (now - lastAlertTime < ALERT_INTERVAL_MS) {
        console.log("Alert was shown recently, skipping");
        return;
      }

      // Show update alert
      Alert.alert(
        "Update Available",
        `A new version (${updateInfo.latestVersion}) is available. Please update to continue.`,
        [
          { 
            text: "Later", 
            style: "cancel",
            onPress: () => saveLastAlertTime(now)
          },
          {
            text: "Update Now",
            onPress: () => {
              saveLastAlertTime(now);
              Linking.openURL(updateInfo.storeUrl).catch(err => 
                console.log("Failed to open store URL:", err)
              );
            },
          },
        ]
      );

    } catch (error) {
      console.log("Update check failed:", error);
    }
  };

  // Storage functions
  const getLastAlertTime = async (): Promise<number> => {
    try {
      const { getItem } = await import("src/services/apiService");
      const lastAlertString = await getItem(LAST_ALERT_KEY);
      return lastAlertString ? Number(lastAlertString) : 0;
    } catch (error) {
      console.log("Failed to get last alert time from storage, using default");
      return 0;
    }
  };

  const saveLastAlertTime = async (timestamp: number): Promise<void> => {
    try {
      const { setItem } = await import("src/services/apiService");
      await setItem(LAST_ALERT_KEY, timestamp.toString());
    } catch (error) {
      console.log("Failed to save last alert time");
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      checkForUpdate();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);
};