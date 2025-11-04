import React from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { retryLastFailedRequest } from "./apiClient";
import RNRestart from "react-native-restart";
import fontFamily from "@constants/fontFamily";
import { moderateScale } from "./scaling";

const MaintenancePopup = ({ visible, onClose }) => {
  const handleRetry = async () => {
    try {
      await retryLastFailedRequest();
      onClose(); // close popup if retry succeeds
      RNRestart.Restart(); // 🔥 fully restart the app
    } catch (err) {
      // still failing -> keep modal open
      console.log("Retry failed:", err?.message || err);
    }
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>🚧 Maintenance Mode</Text>
          <Text style={styles.message}>
            The server is currently under maintenance. Please try again later.
          </Text>
          <TouchableOpacity style={styles.button} onPress={handleRetry}>
            <Text style={styles.buttonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  container: {
    width: "80%",
    padding: 20,
    borderRadius: 12,
    backgroundColor: "white",
    alignItems: "center",
  },
  title: { fontSize: moderateScale(20), fontFamily: fontFamily.bold, marginBottom: 10,color: '#000' },
  message: { fontSize: moderateScale(16), textAlign: "center", fontFamily: fontFamily.medium, marginBottom: 20,color: '#000' },
  button: {
    backgroundColor: "#007bff",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonText: { color: "white", fontSize: 16 },
});

export default MaintenancePopup;
