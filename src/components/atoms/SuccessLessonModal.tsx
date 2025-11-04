import { moderateScale } from "@utils/scaling";
import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import LottieView from "lottie-react-native";
import fontFamily from "@constants/fontFamily";

interface SuccessLessonModalProps {
  visible: boolean;
  onPressNext: () => void;
}

const SuccessLessonModal: React.FC<SuccessLessonModalProps> = ({ visible, onPressNext }) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Title */}
          <Text style={styles.title}> Congratulations!</Text>

          {/* Lottie Celebration Animation */}
          <LottieView
            source={require("../../assets/Animation/Lottie/Trophy.json")} // replace with your lottie file
            autoPlay
            loop={true}
            style={styles.lottie}
          />

          {/* Success Message */}
          <Text style={styles.message}>You’ve successfully completed the lesson</Text>

          {/* Next Lesson Button */}
          <TouchableOpacity style={styles.button} onPress={onPressNext} activeOpacity={0.8}>
            <Text style={styles.buttonText}>Next Lesson </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  title: {
    fontSize: moderateScale(28),
    color: "#0063FF",
    marginBottom: 12,
    fontFamily: fontFamily.bold,
  },
  lottie: {
    width: moderateScale(180),
    height: moderateScale(180),
    marginVertical: 16,
  },
  message: {
    fontSize: moderateScale(16),
    color: "#333",
    textAlign: "center",
    marginBottom: 28,
    lineHeight: 22,
    fontFamily: fontFamily.medium,
  },
  button: {
    backgroundColor: "#3A86FF",
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: "#0063FF",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default SuccessLessonModal;
