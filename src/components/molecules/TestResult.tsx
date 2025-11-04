import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const TestResult = ({ data }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Test Passed</Text>

      {/* Pass data dynamically to InfoCard */}
      <View style={styles.infoContainer}>
        <InfoCard title="Time Allowed" value={data.timeAllowed} />
        <InfoCard title="No. of questions" value={data.totalQuestions.toString()} />
        <InfoCard title="Attempts" value={data.attempts.toString()} />
      </View>

      <Text style={styles.score}>Score : {data.score}</Text>

      <TouchableOpacity style={styles.passedButton}>
        <Text style={styles.passedButtonText}>Passed</Text>
      </TouchableOpacity>
      {/* Instructions Section */}
      <View style={styles.instructions}>
        <Text style={styles.instructionHeader}>Instructions:</Text>
        <Text style={styles.instructionText}>
          • The test will automatically submit when the timer runs out, so manage your time wisely.
        </Text>
        <Text style={styles.instructionText}>
          • Please attempt all the questions to maximize your score.
        </Text>
        <Text style={styles.instructionText}>
          • The test has a strict time limit, so stay focused throughout.
        </Text>
        <Text style={styles.instructionText}>
          • Maintain honesty and integrity—avoid any unfair practices.
        </Text>
      </View>
    </View>
  );
};

// InfoCard Component
const InfoCard = ({ title, value }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F5F7", padding: 20, alignItems: "center" },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  infoContainer: { flexDirection: "row", justifyContent: "space-between", width: "100%" },
  card: {
    flex: 1,
    margin: 5,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 8,
    alignItems: "center",
  },
  cardTitle: { fontSize: 14, color: "#666" },
  cardValue: { fontSize: 18, fontWeight: "bold", marginTop: 5 },
  score: { fontSize: 18, fontWeight: "bold", marginTop: 20, color: "#3D348B" },
  passedButton: {
    backgroundColor: "#3D348B",
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  passedButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  instructions: {
    marginTop: 20,
    width: "100%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
  },
  instructionHeader: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  instructionText: {
    fontSize: 14,
    color: "#555",
  },
});

export default TestResult;
