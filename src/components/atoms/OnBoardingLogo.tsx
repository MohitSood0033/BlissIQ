import BlissIQ from "@assets/Svg/BlissIQ";
import UserMultiple from "@assets/Svg/UserMultiple";
import React from "react";
import { View, Text } from "react-native";

const OnBoardingLogo = () => {
  const staticData = {
    author: "Sachin Patidar",
    students: 150,
    progress: 0.75,
    topics: 20,
  };

  return (
    <View style={{ flexDirection: "row", marginHorizontal: 10 }}>
      <BlissIQ width={24} height={24} />
      <View style={styles.semiContainer}>
        <Text style={styles.textOne}>BlisIQ</Text>
        <Text style={styles.textTwo}>The Joy Of Learning</Text>
      </View>
    </View>
  );
};

const styles = {
  author: { fontSize: 14, fontWeight: "bold" },
  progressContainer: { marginTop: 24 },
  progressText: { fontSize: 12, fontWeight: "600" },
  topics: { fontSize: 12, fontWeight: "600", color: "#555" },
  semiContainer: {},
  textOne: {
    fontSize: 24,
    fontWeight: "700",
    color: "#393185",
  },
  textTwo: {
    fontSize: 8,
    fontWeight: "700",
  },
};

export default OnBoardingLogo;
