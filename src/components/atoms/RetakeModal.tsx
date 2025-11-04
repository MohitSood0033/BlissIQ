import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated } from "react-native";
import fontFamily from "@constants/fontFamily";
import WrongAnswer from "@assets/Svg/WrongAnswer";
// import Success from "@assets/Svg/Success"; // <-- replace this with your desired icon

const RetakeModal = ({ visible, onClose, retake, accuracy }) => {
  const translateY = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const messages = [
    "🎉 Great start! Keep going!",
    "🔥 You're on fire! Two in a row!",
    "🚀 Triple streak! You're unstoppable!",
    "🏆 Four in a row! You're in champion mode!",
    "🌟 Halfway to perfection! Keep it up!",
    "⚡ Six straight! Your knowledge is electric!",
    "🧠 Seven in a row! Are you a genius?!",
    "💎 Eight correct! You're shining bright!",
    "🎯 Nine straight! Precision at its best!",
    "👑 PERFECT 10! You're a true quiz master!",
  ];

  const message =
    typeof streak === "number" && streak > 0
      ? messages[Math.min(streak - 1, messages.length - 1)]
      : "🎉 Great start! Keep going!";

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Animated.View style={[styles.modalContainer, { transform: [{ translateY }] }]}>
          <View style={styles.contentBox}>
            <View style={{ flexDirection: "row" }}>
              <WrongAnswer width={60} height={60} />
              <Text style={styles.title}>Wrong Answer!</Text>
            </View>
            {accuracy !== undefined && !isNaN(accuracy) && (
              <View style={styles.accuracyContainer}>
                <Text style={styles.accuracyLabel}>Accuracy</Text>
                <Text style={styles.accuracyText}>{Math.round(accuracy)}%</Text>
              </View>
            )}
            <TouchableOpacity style={styles.button} onPress={retake}>
              <Text style={styles.buttonText}>Retake</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    width: "100%",
    backgroundColor: "#FDEBEA",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  contentBox: {},
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1B1B1F",
    marginTop: 12,
    marginLeft: 8,
    fontFamily: fontFamily.bold,
  },
  subText: {
    fontSize: 16,
    marginTop: 6,
    color: "#1B1B1F",
    textAlign: "center",
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#EA5953",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
    width: "100%",
    borderWidth: 1,
    borderColor: "#CF3D37",
    borderBottomColor: "#CF3D37",
    borderBottomWidth: 4,
    marginTop: 24,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    fontFamily: fontFamily.medium,
  },
  accuracyContainer: {
    // marginTop: 5,
    flexDirection: "row",
    gap: 8,
  },
  accuracyLabel: {
    fontSize: 14,
    color: "#828A9A",
    marginBottom: 8,
    fontFamily: fontFamily.medium,
  },
  accuracyText: {
    fontSize: 14,
    color: "#EA5953",
    textAlign: "center",
    fontFamily: fontFamily.bold,
  },
});

export default RetakeModal;
