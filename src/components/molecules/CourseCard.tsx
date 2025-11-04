import React from "react";
import { View, Text, StyleSheet } from "react-native";

const CourseCard = ({ icon, title, subtitle, progress }) => {
  return (
    <View style={styles.card}>
      {/* Icon at the top-right */}
      <View style={styles.iconContainer}>{icon}</View>

      {/* Text content below the icon */}
      <View style={styles.textContainer}>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.progress}>{progress}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FEF6E0",
    padding: 16,
    borderRadius: 15,
    width: "48%",
    marginBottom: 15,
    justifyContent: "space-between",
  },
  iconContainer: {
    alignSelf: "flex-end",
    marginRight: 20,
    // Moves icon to the top-right
  },
  textContainer: {
    marginTop: 10, // Adds spacing between icon and text
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
  },
  progress: {
    fontSize: 14,
    color: "#666",
  },
});

export default CourseCard;
