import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  BackHandler,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale, verticalScale } from "@utils/scaling";
import { useDispatch } from "react-redux";
import fontFamily from "@constants/fontFamily";
import { CustomTextInput } from "@components/molecules";
import { ButtonContainer } from "@components/atoms";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}/api`;
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ChangePassword = ({ navigation }) => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const [favCourses, setFavCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const [errors, setErrors] = useState({
    oldPassword: "",
    NewPassword: "",
    RetypeNewPassword: "",
  });
  const [changePass, setChangePass] = useState({
    oldPassword: "",
    NewPassword: "",
    RetypeNewPassword: "",
  });
  const handleInputChange = (field: keyof typeof changePass, text: string) => {
    setChangePass((prev) => ({
      ...prev,
      [field]: text,
    }));
    // Clear error when user types
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp(); // Exits app on Android if no previous screen
    }
    return true; // Prevent default behavior
  };

  const onPressChangePass = async () => {
    let valid = true;
    const newErrors = {
      oldPassword: "",
      NewPassword: "",
      RetypeNewPassword: "",
    };

    const { oldPassword, NewPassword, RetypeNewPassword } = changePass;

    // Validation checks (unchanged)
    if (!oldPassword) {
      newErrors.oldPassword = "Old password is required.";
      valid = false;
    }

    if (!NewPassword) {
      newErrors.NewPassword = "New password is required.";
      valid = false;
    }

    if (!RetypeNewPassword) {
      newErrors.RetypeNewPassword = "Please retype the new password.";
      valid = false;
    }

    if (oldPassword && NewPassword && oldPassword === NewPassword) {
      newErrors.NewPassword = "New password must be different from old password.";
      valid = false;
    }

    if (NewPassword && RetypeNewPassword && NewPassword !== RetypeNewPassword) {
      newErrors.RetypeNewPassword = "Passwords do not match.";
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    try {
      setLoading(true);

      const response = await fetch(`${BASE_URL}/resetPassword`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          oldPassword: oldPassword,
          newPassword: NewPassword,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // ✅ Password changed successfully
        Alert.alert("Success", "Password changed successfully");
        navigation.goBack();
      } else {
        console.log("result", result);

        // ❌ Handle error from server
        Alert.alert("Error", result?.message);
      }
    } catch (error) {
      console.error("Password change error:", error);
      Alert.alert("Error", "Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LearningPartHeader title={"ChangePassword"} onPressBack={handleBackPress} />
      <View style={styles.buttonContainer}>
        <CustomTextInput
          value={changePass.oldPassword}
          label="Old Password"
          placeholder="Enter Your Password"
          secureTextEntry
          rightImage={true}
          style={{
            marginBottom: Platform.OS === "android" ? 0 : verticalScale(16),
          }}
          onChangeText={(text) => handleInputChange("oldPassword", text)}
        />
        {errors.oldPassword ? <Text style={styles.errorText}>{errors.oldPassword}</Text> : null}
        <CustomTextInput
          value={changePass.NewPassword}
          label="New Password"
          placeholder="Enter Your New Password"
          secureTextEntry
          onChangeText={(text) => handleInputChange("NewPassword", text)}
          rightImage={true}
        />
        {errors.NewPassword ? <Text style={styles.errorText}>{errors.NewPassword}</Text> : null}

        <CustomTextInput
          value={changePass.RetypeNewPassword}
          label="Retype New Password"
          placeholder="Enter Your New Password"
          secureTextEntry
          onChangeText={(text) => handleInputChange("RetypeNewPassword", text)}
          rightImage={true}
        />
        {errors.RetypeNewPassword ? (
          <Text style={styles.errorText}>{errors.RetypeNewPassword}</Text>
        ) : null}
      </View>
      <ButtonContainer
        textStyle={{ color: "#FFF", fontFamily: fontFamily.semiBold }}
        style={styles.button}
        label={"Change Password"}
        onPress={onPressChangePass}
        // disabled={isPending}
        isLoading={loading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(16),
    marginBottom: 10,
  },

  noFavorites: {
    textAlign: "center",
    fontSize: 16,
    color: "#828A9A",
  },
  buttonContainer: {
    marginTop: 10,
    backgroundColor: "#FFF",
    borderRadius: 12,
    paddingVertical: 10,
  },
  menuContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  button: {
    position: "absolute",
    bottom: verticalScale(20),
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    // paddingVertical: verticalScale(14),
    borderRadius: moderateScale(16),
    width: "100%",
    justifyContent: "center",
    marginTop: verticalScale(24),
    height: moderateScale(52),
    paddingHorizontal: verticalScale(40),
  },
  menuText: {
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
    marginLeft: 16,
    color: "#303C58",
    fontFamily: fontFamily.medium,
  },
  divider: {
    height: 2,
    backgroundColor: "#E9EBED",
    marginVertical: 5,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  errorText: {
    color: "red",
    marginTop: 4,
    fontSize: 12,
    marginLeft: 8,
  },
});

export default ChangePassword;
