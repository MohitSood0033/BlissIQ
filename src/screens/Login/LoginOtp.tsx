import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp, RouteProp } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import fontFamily from "@constants/fontFamily";
import { enableLayoutAnimations } from "react-native-reanimated";
import Toast from "react-native-toast-message";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import RoundedProgressBar from "@components/molecules/RoundedProgressBar";
import { ButtonContainer } from "@components/atoms";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import { setItem } from "src/services/apiService";
import apiConfig from "@utils/apiConfig";
import DeviceInfo from "react-native-device-info";

enableLayoutAnimations(false);

const BASE_URL = `${apiConfig.BASE_URL}`;

const LoginOtp = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, "LoginOtp">>();
  const { email } = route.params;
  const [otp, setOtp] = useState<string[]>(new Array(5).fill(""));
  const otpInputs = React.useRef<Array<TextInput | null>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { styles } = useStyles(stylesheet);
  const [timer, setTimer] = useState(30);
  const [deviceId, setDeviceId] = useState<string>("");
  const dispatch = useDispatch();

  useEffect(() => {
    const getDeviceId = async () => {
      try {
        const id = await DeviceInfo.getUniqueId();
        setDeviceId(id);
      } catch (error) {
        setDeviceId("");
      }
    };

    getDeviceId();
  }, []);

  const showToast = (type: string, text1: string, text2?: string) => {
    Toast.show({
      type: type,
      text1: text1,
      text2: text2,
      visibilityTime: 3000,
      autoHide: true,
      position: "bottom",
      topOffset: 40,
    });
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async () => {
    const otpCode = otp.join("");

    if (otpCode.length !== 5) {
      showToast("error", "Error", "Please enter the complete 5-digit OTP");
      return;
    }

    setIsLoading(true);

    try {
      const loginData = {
        email,
        otp: otpCode,
        role: "learner",
        deviceId: deviceId,
        isMobileLogin: true,
      };

      const response = await fetch(`${BASE_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      // First, check if the response is OK and has content
      if (!response.ok) {
        // Try to parse error response as JSON, but fallback to text if it fails
        let errorMessage = "Login failed";
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonError) {
          // If JSON parsing fails, try to get text response
          try {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          } catch (textError) {
            // If all fails, use status text
            errorMessage = response.statusText || errorMessage;
          }
        }
        throw new Error(errorMessage);
      }

      // Check if response has content before trying to parse as JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response");
      }

      const data = await response.json();
      console.log("response", data);

      // Check if it's first time login
      if (data.isFirsttimeLogin === true) {
        // Navigate to AwesomePage for first-time users
        navigation.navigate("AwesomePage", {
          email,
          password: data.token,
        });
      } else {
        // Save to storage & Redux store for returning users
        await setItem("userData", data.token);
        dispatch(saveUserData(data.token));

        showToast("success", "Success", "Login successful!");

        // Navigate to home screen
        navigation.navigate("Home");
      }
    } catch (error) {
      let errorMessage = "Something went wrong. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;

        // Handle specific JSON parse errors
        if (error.message.includes("JSON") || error.message.includes("json")) {
          errorMessage = "Server response format error. Please try again.";
        }
      }
      showToast("error", "Error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (timer > 0) return; // prevent clicking before timeout

    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to resend OTP");
      }

      showToast("success", "Success", "New OTP has been sent to your email");
      setOtp(new Array(5).fill(""));
      setTimer(30); // Restart timer
      otpInputs.current[0]?.focus();
    } catch (error) {
      let errorMessage = "Something went wrong. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      showToast("error", "Error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return true;
    }
    return false;
  };

  const handleOtpChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 4 && otpInputs.current[index + 1]) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (
      e.nativeEvent.key === "Backspace" &&
      !otp[index] &&
      index > 0 &&
      otpInputs.current[index - 1]
    ) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <KeyboardAwareScrollView
          contentContainerStyle={styles.contentContainer}
          enableOnAndroid
          extraScrollHeight={20}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={{ gap: 16, flexDirection: "row", alignItems: "center" }}
            onPress={handleBackPress}
          >
            <BackBlueArrow />
            <RoundedProgressBar progress={0.7} />
          </TouchableOpacity>

          <Text style={styles.title}>You've got mail</Text>

          <Text style={styles.subtitle}>
            We have sent the OTP verification code to your email address. Check your email and enter
            the code below.
          </Text>

          <View style={{ width: "100%", marginTop: verticalScale(32) }}>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  style={styles.otpBox}
                  keyboardType="numeric"
                  maxLength={1}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  ref={(ref) => (otpInputs.current[index] = ref)}
                  autoFocus={index === 0}
                />
              ))}
            </View>
          </View>

          <Text style={styles.didntReceiveText}>Didn't receive email?</Text>

          <TouchableOpacity
            style={{ alignItems: "center", marginTop: moderateScale(20) }}
            onPress={handleResendOTP}
            disabled={timer > 0 || isLoading}
          >
            <Text style={[styles.resendOtp, { color: timer > 0 ? "#A0A3BD" : "#3A86FF" }]}>
              {timer > 0 ? `You can resend code in ${timer}s` : "Resend OTP"}
            </Text>
          </TouchableOpacity>

          <ButtonContainer
            textStyle={styles.buttonText}
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            label={"Verify OTP"}
            onPress={handleVerify}
            disabled={isLoading}
            isLoading={isLoading}
          />
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
      <Toast />
    </SafeAreaView>
  );
};

export default LoginOtp;

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: verticalScale(16),
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Platform.OS === "android" ? 0 : moderateScale(16),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: fontFamily.bold,
    marginTop: verticalScale(24),
    color: "#303C58",
  },
  subtitle: {
    fontSize: 16,
    fontFamily: fontFamily.regular,
    marginTop: verticalScale(8),
    color: "#596379",
  },
  didntReceiveText: {
    color: "#596379",
    fontFamily: fontFamily.regular,
    fontSize: 16,
    alignSelf: "center",
    marginTop: verticalScale(32),
  },
  resendOtp: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
  },
  button: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    borderRadius: moderateScale(16),
    justifyContent: "center",
    borderColor: "#0063FF",
    borderWidth: 1,
    borderBottomColor: "#0063FF",
    borderBottomWidth: 3,
    height: moderateScale(52),
    marginTop: verticalScale(40),
    width: "100%",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: fontFamily.semiBold,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(8),
  },
  otpBox: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderWidth: 1,
    borderColor: "#E9EBED",
    borderRadius: moderateScale(8),
    textAlign: "center",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    backgroundColor: "#F8F9FA",
  },
}));
