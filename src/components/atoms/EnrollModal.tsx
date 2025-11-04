import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet, Image } from "react-native";
import EnrollTick from "@assets/Svg/EnrollTick";
import Lottie from "lottie-react-native";
import tickIcon from "../../assets/Animation/Lottie/Tick.json"; // Import your Lottie JSON file

const EnrollModal = ({ visible, onClose }) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.iconContainer}>
            <Lottie
              source={tickIcon}
              autoPlay
              loop={false}
              style={{
                width: 200, // Adjust size as needed
                height: 200,
              }}
            />
          </View>
          <Text style={styles.title}>Congratulations!</Text>
          <Text style={styles.message}>You successfully enrolled in the course.</Text>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Start Learning</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: 320,
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    elevation: 5,
  },
  iconContainer: {
    borderRadius: 50,
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1E1E",
    marginBottom: 8,
  },
  message: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 20,
  },
  button: {
    display: "flex",
    paddingVertical: 14,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    alignSelf: "stretch",
    borderRadius: 16,
    backgroundColor: "#3A86FF",
    // Enhanced bottom shadow
    shadowColor: "#0063FF",
    shadowOffset: {
      width: 0,
      height: 6, // Increased height for more pronounced bottom shadow
    },
    shadowOpacity: 0.8, // Slightly reduced for smoother look
    shadowRadius: 4, // Increased for softer edges
    elevation: 8, // Increased for Android
    // Optional border for definition
    borderWidth: 1,
    borderColor: "#0063FF", // Slightly transparent border
    borderBottomWidth: 4,
    borderBottomColor: "#0063FF",
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default EnrollModal;
