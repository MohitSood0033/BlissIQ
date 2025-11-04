import { moderateScale } from "@utils/scaling";
import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import FastImage from "react-native-fast-image";

interface ResultModalProps {
  visible: boolean;
  isPassed: boolean;
  correctAnswers: number;
  totalQuestions: number;
  onPressNext: () => void;
}

const ResultModal: React.FC<ResultModalProps> = ({
  visible,
  isPassed,
  correctAnswers,
  totalQuestions,
  onPressNext,
}) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onPressNext} // Add this line
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.modalContainer,
            isPassed ? styles.successBackground : styles.failBackground,
          ]}
        >
          {/* Title */}
          <Text style={[styles.title, isPassed ? styles.successText : styles.failText]}>
            {isPassed ? "🎉 Congratulations!!" : "❌ Oops! Try Again"}
          </Text>

          {/* Completion Text */}
          <Text style={styles.subTitle}>{isPassed ? "You have Passed!" : "You have Failed"}</Text>

          {/* Celebration or Fail GIF */}
          <FastImage
            source={
              isPassed
                ? require("../../assets/GIF/passTest.gif")
                : require("../../assets/GIF/crying.gif")
            }
            style={styles.image}
            resizeMode={FastImage.resizeMode.contain}
          />

          {/* ✅ New: Display Score */}
          <Text style={styles.scoreText}>
            ✅ Correct Answers: {correctAnswers} / {totalQuestions}
          </Text>

          {/* Success or Fail Message */}
          <Text style={styles.message}>
            {isPassed
              ? "Well done! You have successfully completed the lesson."
              : "Don't give up! Review the material and try again."}
          </Text>

          {/* Next Lesson Button */}
          <TouchableOpacity
            style={[styles.button, isPassed ? styles.successButton : styles.failButton]}
            onPress={onPressNext}
          >
            <Text style={styles.buttonText}>{isPassed ? "Next Lesson" : "Retry Lesson"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "80%",
    height: moderateScale(403),
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  successBackground: {
    borderColor: "#E58E6F",
  },
  failBackground: {
    borderColor: "#D9534F",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  successText: {
    color: "#E58E6F",
  },
  failText: {
    color: "#D9534F",
  },
  subTitle: {
    fontSize: 16,
    color: "#4A4A4A",
    marginBottom: 32,
  },
  image: {
    width: 80,
    height: 80,
    marginVertical: 32,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#23262F",
    textAlign: "center",
    marginBottom: 16, // ✅ Added space
  },
  message: {
    fontSize: 14,
    color: "#000",
    textAlign: "center",
    marginBottom: 32,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  successButton: {
    backgroundColor: "#FA9271",
    borderColor: "#F5734A",
    shadowColor: "#F5734A",
  },
  failButton: {
    backgroundColor: "#D9534F",
    borderColor: "#A94442",
    shadowColor: "#A94442",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default ResultModal;
