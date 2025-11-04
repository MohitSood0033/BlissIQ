import React from "react";
import { View, Text, Image, Pressable, StyleSheet, Dimensions } from "react-native";
import { moderateScale } from "@utils/scaling";
import SearchIcon from "@assets/Svg/SearchIcon";
import fontFamily from "@constants/fontFamily";

const screenWidth = Dimensions.get("window").width;
const imageWidth = screenWidth - moderateScale(34);

type ContinueLearningProps = {
  onPressSearchCourse?: () => void;
};

const ContinueLearning = ({ onPressSearchCourse }: ContinueLearningProps) => {
  return (
    <View style={styles.container}>
      <Image source={require("@assets/images/HomeFindCourse.png")} style={styles.image} />
      <View style={styles.overlay}>
        <Text style={styles.title}>Find a course</Text>
        <Text style={styles.stitle}>want to learn</Text>

        <Pressable style={[styles.button, { gap: 8 }]} onPress={onPressSearchCourse}>
          <SearchIcon style={styles.icon} />
          <Text style={[styles.buttonText, { color: "#828A9A", top: 1 }]}>Search Course</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: imageWidth,
    height: moderateScale(150),
    overflow: "hidden",
    position: "relative",
    alignSelf: "center",
    borderRadius: moderateScale(16),
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: moderateScale(16),
    justifyContent: "space-between",
  },
  title: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "#FFF",
    fontFamily: fontFamily.semiBold,
    lineHeight: 26,
  },
  stitle: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "#FFF",
    fontFamily: fontFamily.semiBold,
    lineHeight: 26,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#FFF",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderColor: "rgba(255, 255, 255, 0.25)",
    borderWidth: 1,
    borderBottomWidth: 3,
    borderBottomColor: "rgba(255, 255, 255, 0.25)",
    shadowColor: "rgba(255, 255, 255, 0.25)",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#303C58",
    fontFamily: fontFamily.medium,
    letterSpacing: 0.028,
    lineHeight: 20,
  },
  icon: {
    width: 20,
    height: 20,
  },
});

export default ContinueLearning;
