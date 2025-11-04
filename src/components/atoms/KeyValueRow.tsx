import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface KeyValueRowProps {
  label: string;
  value: string;
}

const KeyValueRow: React.FC<KeyValueRowProps> = ({ label, value }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start", // Ensure text aligns at the top
    width: "100%",

    paddingVertical: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    width: "50%",
  },
  value: {
    marginLeft: 2,
    fontSize: 16,
    color: "#555",
    // flex: 1, // Allow value to take the remaining space
    flexShrink: 1, // Ensure text wraps within its available space
  },
});

export default KeyValueRow;
