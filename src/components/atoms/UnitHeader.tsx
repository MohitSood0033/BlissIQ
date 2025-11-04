import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Pressable, Platform, SafeAreaView } from "react-native";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import Cancel from "@assets/Svg/Cancel";
import Star from "@assets/Svg/Star";

const UnitHeader = ({ unit, current, total, onClose, coins }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;

  // --- Coins animation state ---
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevCoins = useRef(coins);

  useEffect(() => {
    const progress = current / total;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [current, total]);

  useEffect(() => {
    if (coins > prevCoins.current) {
      // Animate scale bounce
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.2, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
    }
    prevCoins.current = coins;
  }, [coins]);

  const widthInterpolate = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const spaceIndex = unit?.indexOf(" ") || 0;
  const unitNumber = spaceIndex !== -1 ? unit.substring(0, spaceIndex) : "";
  const title = spaceIndex !== -1 ? unit.substring(spaceIndex + 1) : unit;

  const androidStatusBarHeight = Platform.OS === "android" ? moderateScale(8) : 0;

  return (
    <SafeAreaView style={[styles.safeArea, { paddingTop: androidStatusBarHeight }]}>
      <View style={styles.container}>
        <View style={styles.headerContent}>
          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Cancel />
          </Pressable>

          <Text style={styles.unitText}>Unit</Text>
          <View style={styles.arrowContainer}>
            <Text style={styles.arrowText}>/</Text>
          </View>
          <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
            {unit}
          </Text>

          {/* --- Animated Coins Box --- */}
          <Animated.View style={[styles.pointsContainer, { transform: [{ scale: scaleAnim }] }]}>
            <Star style={styles.starIcon} />
            <Text style={styles.pointsText}>{coins}</Text>
          </Animated.View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressWrapper}>
          <View style={styles.progressBarBackground}>
            <Animated.View style={[styles.progressBarFill, { width: widthInterpolate }]}>
              <View style={styles.whiteLineOverlay} />
            </Animated.View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { backgroundColor: "#fff" },
  container: { backgroundColor: "#fff", width: "100%", paddingBottom: moderateScale(8) },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: moderateScale(12),
    paddingTop: Platform.select({ ios: moderateScale(8), android: moderateScale(12) }),
  },
  closeButton: { alignSelf: "center", padding: moderateScale(4) },
  unitText: {
    color: "#828A9A",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.semiBold,
    marginLeft: moderateScale(12),
    alignSelf: "center",
    includeFontPadding: false,
    flexShrink: 1,
  },
  title: {
    color: "#3A86FF",
    fontFamily: fontFamily.semiBold,
    fontSize: moderateScale(14),
    flex: 1,
    marginLeft: moderateScale(4),
    marginRight: moderateScale(4),
    alignSelf: "center",
    includeFontPadding: false,
  },
  progressWrapper: { flexDirection: "row", alignItems: "center", marginTop: moderateScale(8) },
  progressBarBackground: {
    flex: 1,
    height: moderateScale(3),
    backgroundColor: "#E9EBED",
    borderRadius: moderateScale(31),
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#51B209",
    borderRadius: moderateScale(31),
    position: "relative",
  },
  arrowContainer: { marginHorizontal: moderateScale(2), alignSelf: "center" },
  arrowText: { fontSize: moderateScale(14), color: "black", alignSelf: "center" },
  whiteLineOverlay: {
    position: "absolute",
    top: moderateScale(1),
    left: moderateScale(8),
    right: moderateScale(8),
    height: moderateScale(2),
    backgroundColor: "white",
    opacity: 0.2,
    borderRadius: moderateScale(32),
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFDF5",
    borderRadius: moderateScale(16),
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(6),
    borderWidth: moderateScale(1.5),
    borderColor: "#FEC601",
    marginLeft: moderateScale(8),
    position: "relative",
  },
  starIcon: { height: moderateScale(18), width: moderateScale(18) },
  pointsText: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#303C58",
    fontFamily: fontFamily.semiBold,
    includeFontPadding: false,
    marginLeft: moderateScale(4),
  },
});

export default UnitHeader;
