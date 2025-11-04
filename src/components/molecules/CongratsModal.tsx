import React, { useEffect, useRef } from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Star, Clock, Target } from "lucide-react-native";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";

const CongratsModal = ({ visible, onClose }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      rotateAnim.setValue(0);
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 8000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ).start();
    } else {
      rotateAnim.stopAnimation();
    }
  }, [visible]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Left Section with gradient and rotating background star */}
          <LinearGradient colors={["#1A73E8", "#3A86FF", "#5CC8FF"]} style={styles.leftSection}>
            {/* Rotating translucent background star */}
            <Animated.View
              style={[
                styles.bgStarContainer,
                {
                  transform: [{ rotate: spin }],
                },
              ]}
            >
              <Star size={200} color="rgba(255,255,255,0.35)" fill="rgba(255,255,255,0.2)" />
            </Animated.View>

            {/* Foreground small trophy star */}
            {/* <View style={styles.trophyWrapper}>
              <Star size={60} color="#FFD700" fill="#FFD700" />
            </View> */}

            <Text style={styles.title}>🎉 Congratulations!</Text>
            <Text style={styles.subtitle}>You’ve successfully completed</Text>
            <Text style={styles.lesson}>"Preface"</Text>
          </LinearGradient>

          {/* Right Section with stats */}
          <View style={styles.rightSection}>
            <Text style={styles.performanceTitle}>Your Performance</Text>

            <View style={styles.statsRow}>
              <View style={[styles.statBox, { backgroundColor: "#FFE8B0" }]}>
                <Star size={18} color="#111" fill="#111" />
                <Text style={styles.statLabel}>Points</Text>
                <Text style={styles.statValue}>4</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: "#E1E9FF" }]}>
                <Clock size={18} color="#111" />
                <Text style={styles.statLabel}>Time</Text>
                <Text style={styles.statValue}>0.1 min</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: "#DFFFE2" }]}>
                <Target size={18} color="#111" />
                <Text style={styles.statLabel}>Accuracy</Text>
                <Text style={styles.statValue}>100%</Text>
              </View>
            </View>

            <View style={styles.feedbackBox}>
              <Text style={styles.feedbackTitle}>Excellent Work!</Text>
              <Text style={styles.feedbackText}>
                Keep up this momentum to reach your learning goals.
              </Text>
            </View>

            <TouchableOpacity style={styles.button} onPress={onClose}>
              <Text style={styles.buttonText}>Continue Learning</Text>
            </TouchableOpacity>
          </View>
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
  card: {
    width: "90%",
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  leftSection: {
    paddingVertical: moderateScale(50),
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  bgStarContainer: {
    position: "absolute",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    width: 200,
    height: 200,
    zIndex: 0,
    opacity: 0.8,
  },

  trophyWrapper: {
    backgroundColor: "#fff",
    borderRadius: 50,
    padding: 15,
    marginBottom: 15,
    zIndex: 2,
  },
  title: {
    fontSize: 22,
    color: "#fff",
    textAlign: "center",
    zIndex: 2,
    fontFamily: fontFamily.bold,
  },
  subtitle: {
    fontSize: moderateScale(14),
    color: "#fff",
    textAlign: "center",
    marginTop: 8,
    zIndex: 2,
    fontFamily: fontFamily.semiBold,
  },
  lesson: {
    fontSize: moderateScale(16),
    color: "#fff",
    textAlign: "center",
    marginTop: 6,
    fontWeight: "600",
    zIndex: 2,
  },
  rightSection: {
    padding: 20,
  },
  performanceTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "black",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statBox: {
    flex: 1,
    marginHorizontal: 3,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#333",
    marginTop: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111",
    marginTop: 3,
  },
  feedbackBox: {
    backgroundColor: "#F5EFFF",
    borderRadius: 12,
    padding: 10,
    marginTop: 15,
  },
  feedbackTitle: {
    fontWeight: "bold",
    color: "#333",
  },
  feedbackText: {
    fontSize: 13,
    color: "#555",
  },
  button: {
    backgroundColor: "#3A86FF",
    borderRadius: 15,
    paddingVertical: 12,
    marginTop: 20,
  },
  buttonText: {
    textAlign: "center",
    color: "#fff",
    fontFamily: fontFamily.semiBold,
  },
});

export default CongratsModal;
