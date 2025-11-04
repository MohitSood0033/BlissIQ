import imagePath from "@constants/imagePath";
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

const LeaderboardGraph = () => {
  const data = [
    {
      name: "Darrell Doe",
      points: 2524,
      courses: 45,
      image: imagePath.icboy,
      rank: 2,
      color: "#FCE9A2",
    },
    {
      name: "Sachin Patidar",
      points: 2524,
      courses: 70,
      image: imagePath.icgirl,
      rank: 1,
      color: "#D8EAFE",
    },
    {
      name: "Neha Bist",
      points: 2524,
      courses: 40,
      image: imagePath.iclady,
      rank: 3,
      color: "#CDEACE",
    },
  ];

  return (
    <View style={styles.container}>
      {data.map((item, index) => (
        <View key={index} style={styles.userContainer}>
          {/* Profile Image */}
          <Image source={item.image} style={styles.image} />
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.points}>{item.points} pts.</Text>

          {/* Rank Bar */}
          <View style={[styles.bar, { height: item.courses * 3, backgroundColor: item.color }]}>
            <Text style={styles.rank}>{item.rank}</Text>
            <Text style={styles.courses}>{item.courses}</Text>
            <Text style={styles.courseCompleted}>Course Completed</Text>
            <Text style={styles.goldMedal}>🏅 Gold</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    marginTop: 20,
    padding: 16,
  },
  userContainer: {
    alignItems: "center",
    marginHorizontal: 10,
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginTop: 8,
  },
  name: {
    fontWeight: "bold",
    fontSize: 14,
    marginTop: 8,
  },
  points: {
    backgroundColor: "white",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom: 5,
    marginTop: 8,
  },
  bar: {
    width: 90,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "flex-end",
    padding: 8,
    marginTop: 15,
  },
  rank: {
    fontSize: 18,
    fontWeight: "bold",
    position: "absolute", // Position it relative to the bar
    top: -2, // Move above the bar
    alignSelf: "center", // Keep it centered
    paddingVertical: 10,
  },
  courses: {
    fontSize: 14,
    fontWeight: "600",
    alignSelf: "center",
    lineHeight: 19,
  },
  goldMedal: {
    color: "#FFD700",
    fontWeight: "bold",
    marginTop: 5,
  },
  courseCompleted: {
    fontSize: 12,
    fontWeight: "400",
    color: "#4B5563",
    textAlign: "center", // Ensures text is centered
    alignSelf: "center",
    lineHeight: 16,
  },
});

export default LeaderboardGraph;
