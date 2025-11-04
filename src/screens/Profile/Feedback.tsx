import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  BackHandler,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import CoolAlertModal from "@components/atoms/CoolerAlerModal";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}/api`;
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Feedback = ({ navigation }) => {
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const insets = useSafeAreaInsets();
  
  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  const showAlertModal = (title, message) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setShowAlert(true);
  };

  const submitFeedback = async () => {
    if (!feedback.trim()) {
      showAlertModal("Error", "Please enter feedback.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/user-feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: feedback,
        }),
      });

      const resJson = await response.json();
      console.log("res", resJson);

      if (response.ok) {
        showAlertModal("Success", "Feedback submitted successfully");
        setFeedback("");
      } else {
        showAlertModal("Error", resJson?.message || "Something went wrong");
        console.log("error", resJson?.message);
      }
    } catch (error) {
      showAlertModal("Network Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <LearningPartHeader title={"Feedback"} onPressBack={handleBackPress} />

      <View style={styles.card}>
        <Text style={styles.label}>Your Feedback</Text>
        <TextInput
          style={styles.input}
          placeholder="Write your message..."
          placeholderTextColor="#ccc"
          value={feedback}
          multiline
          onChangeText={setFeedback}
        />

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={submitFeedback}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Submitting..." : "Submit"}</Text>
        </TouchableOpacity>
      </View>

      {/* Cool Alert Modal */}
      <CoolAlertModal
        visible={showAlert}
        title={alertTitle}
        message={alertMessage}
        onClose={() => setShowAlert(false)}
        buttonText="OK"
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(16),
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginTop: moderateScale(20),
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
    color: "#333",
    marginBottom: moderateScale(6),
  },
  input: {
    minHeight: moderateScale(100),
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: moderateScale(8),
    padding: moderateScale(10),
    fontFamily: fontFamily.regular,
    fontSize: moderateScale(14),
    color: "#000",
    textAlignVertical: "top",
    marginBottom: moderateScale(12),
  },
  button: {
    backgroundColor: "#3A86FF",
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
    marginBottom: moderateScale(10),
  },
  buttonText: {
    color: "#fff",
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(16),
  },
  supportText: {
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
    color: "#828A9A",
    marginTop: moderateScale(10),
  },
  email: {
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(15),
    color: "#3A86FF",
    marginTop: moderateScale(4),
  },
});

export default Feedback;
