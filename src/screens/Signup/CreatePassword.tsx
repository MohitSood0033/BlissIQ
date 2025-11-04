import React, { useState } from "react";
import { View, Text, SafeAreaView, TouchableOpacity, Alert, Platform } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { AuthStackParamList } from "@navigations/AuthStack";
import CustomUnderlineInput from "@components/molecules/CustomUnderlineInput";
import { moderateScale, verticalScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import RoundedProgressBar from "@components/molecules/RoundedProgressBar";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { ButtonContainer } from "@components/atoms";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const CreatePassword = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<AuthStackParamList, "CreatePassword">>();
  const { email } = route.params;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const { styles } = useStyles(stylesheet);

  const handleResetPassword = async () => {
    // Validation
    let valid = true;
    const newErrors = {
      newPassword: "",
      confirmPassword: "",
    };

    if (!newPassword) {
      newErrors.newPassword = "New password is required";
      valid = false;
    } else if (newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
      valid = false;
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    setIsLoading(true);
    console.log("hello", email, newPassword);

    try {
      const response = await fetch(`${BASE_URL}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, newPassword }),
      });

      const text = await response.text();
      console.log("Raw response:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        // Handle maintenance or HTML error
        throw new Error("Server is under maintenance. Please try again later.");
      }

      if (response.ok) {
        Alert.alert("Success", "Password reset successfully");
        navigation.navigate("AwesomePage", {
          email,
          password: newPassword, // Include the new password
        });
      } else {
        throw new Error(data?.message || "Failed to reset password");
      }
    } catch (error) {
      Alert.alert("Error", error.message || "Something went wrong");
    }
  };
  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      setTimeout(() => {
        navigation.goBack();
      }, 100);
      return true;
    }
    return false;
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white", padding: verticalScale(16) }}>
      <TouchableOpacity
        style={{ gap: 16, flexDirection: "row", alignItems: "center" }}
        onPress={handleBackPress}
      >
        <BackBlueArrow />

        <RoundedProgressBar progress={100} />
      </TouchableOpacity>
      <View style={{ marginTop: verticalScale(32) }}>
        <Text
          style={{
            fontSize: moderateScale(20),
            fontFamily: fontFamily.bold,
            color: "#303C58",
          }}
        >
          Create a password
        </Text>

        <View style={{ marginTop: verticalScale(32) }}>
          <CustomUnderlineInput
            value={newPassword}
            label="Create a new Password"
            placeholder="Enter new password"
            secureTextEntry
            onChangeText={setNewPassword}
            error={errors.newPassword}
            style={{
              color: "#303C58",
              marginBottom: Platform.OS === "android" ? 0 : verticalScale(16),
              fontSize: 16,
              fontFamily: fontFamily.medium,
            }}
          />

          <CustomUnderlineInput
            value={confirmPassword}
            label="Confirm a new Password"
            placeholder="Confirm new password"
            secureTextEntry
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
            style={{
              color: "#303C58",
              marginBottom: Platform.OS === "android" ? 0 : verticalScale(16),
              fontSize: 16,
              fontFamily: fontFamily.medium,
            }}
          />
        </View>
      </View>
      {/* <TouchableOpacity
        style={[styles.button, isLoading && { opacity: 0.7 }]}
        onPress={handleResetPassword}
        disabled={isLoading}
      >
        <Text style={styles.text}>{isLoading ? "Processing..." : "Continue"}</Text>
      </TouchableOpacity> */}
      <ButtonContainer
        textStyle={{ color: "#FFF", fontFamily: fontFamily.medium }}
        style={[styles.button, isLoading && { opacity: 0.7 }]}
        label={"Continue"}
        onPress={handleResetPassword}
        disabled={isLoading}
        isLoading={isLoading}
      />
    </SafeAreaView>
  );
};

export default CreatePassword;
const stylesheet = createStyleSheet(() => ({
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    // paddingVertical: moderateScale(14),
    borderRadius: moderateScale(16),
    justifyContent: "center",
    borderColor: "#0063FF",
    borderWidth: 1,
    borderBottomColor: "#0063FF",
    borderBottomWidth: 3,
    height: moderateScale(52),
    position: "absolute",
    bottom: 60,
    width: "100%",
    alignSelf: "center",
  },
  newButton: {
    borderWidth: 2,
    borderColor: "#E9EBED",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    // paddingVertical: verticalScale(14),
    borderRadius: moderateScale(16),
    width: "100%",
    justifyContent: "center",
    height: moderateScale(52),
    paddingHorizontal: verticalScale(40),
  },
  highlight: {
    color: "#3A86FF", // Purple accent
  },
  lowerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: "#E9EBED", // Light gray
  },
  text: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: fontFamily.semiBold,
  },
  footerText: {
    fontSize: 14,
    color: "#303C58",
    marginBottom: moderateScale(10),
    fontFamily: fontFamily.medium,
    alignSelf: "center",
  },
  loginText: {
    color: "#3A86FF",
    fontFamily: fontFamily.semiBold,
    textDecorationLine: "underline",
  },
}));
