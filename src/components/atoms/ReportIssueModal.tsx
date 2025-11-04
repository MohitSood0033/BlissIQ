import fontFamily from "@constants/fontFamily";
import React, { useState } from "react";
import { Modal, View, Text, TouchableOpacity, TextInput, StyleSheet } from "react-native";

// Enum values
const FeedbackType = ["TECHNICALBUG", "GENERAL", "CONTENT"];
const FeedbackSeverity = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const ReportIssueModal = ({ visible, onClose, onSubmit }) => {
  const [type, setType] = useState("BUG");
  const [severity, setSeverity] = useState("LOW");
  const [message, setMessage] = useState("");

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Report an Issue</Text>

          {/* Type */}
          <Text style={styles.label}>Type</Text>
          <View style={styles.row}>
            {FeedbackType.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.chip, type === t && styles.activeChip]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.chipText, type === t && styles.activeChipText]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Severity */}
          <Text style={styles.label}>Severity</Text>
          <View style={styles.row}>
            {FeedbackSeverity.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, severity === s && styles[`sev${s}`]]}
                onPress={() => setSeverity(s)}
              >
                <Text style={styles.chipText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Input */}
          <TextInput
            style={styles.input}
            placeholder="Describe the issue..."
            placeholderTextColor="#9e9e9e"
            multiline
            value={message}
            onChangeText={setMessage}
          />

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={onClose}>
              <Text style={{ color: "#212121", fontFamily: fontFamily.medium }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.submit}
              onPress={() => {
                onSubmit({ type, severity, message });
                onClose();
              }}
            >
              <Text style={{ color: "#fff", fontFamily: fontFamily.medium }}>Submit</Text>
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: "90%",
  },
  title: {
    fontSize: 18,
    marginBottom: 12,
    fontFamily: fontFamily.bold,
    color: "#212121",
  },
  row: { flexDirection: "row", marginBottom: 12, flexWrap: "wrap" },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ccc",
    marginRight: 8,
    marginBottom: 8,
  },
  activeChip: { backgroundColor: "#007bff", borderColor: "#007bff" },
  activeChipText: { color: "#fff" },
  chipText: { color: "#333", fontFamily: fontFamily.medium },
  label: { fontFamily: fontFamily.semiBold, marginBottom: 6, color: "#212121" },
  sevLOW: { backgroundColor: "#4caf50" }, // Green
  sevMEDIUM: { backgroundColor: "#2196f3" }, // Blue
  sevHIGH: { backgroundColor: "#ff9800" }, // Orange
  sevCRITICAL: { backgroundColor: "#d32f2f" }, // Strong Red

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    textAlignVertical: "top",
    color: "#212121", // <-- Fix text color
    fontFamily: fontFamily.regular,
  },
  actions: { flexDirection: "row", justifyContent: "flex-end", marginTop: 12 },
  cancel: { padding: 12, marginRight: 10 },
  submit: { padding: 12, backgroundColor: "#007bff", borderRadius: 8 },
});

export default ReportIssueModal;
