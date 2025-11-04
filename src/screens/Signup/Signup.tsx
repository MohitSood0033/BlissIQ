import { ButtonContainer } from "@components/atoms";
import fontFamily from "@constants/fontFamily";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import React, { useEffect, useState } from "react";
import { enableLayoutAnimations } from "react-native-reanimated";
import {
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  StatusBar,
  Linking,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import RoundedProgressBar from "@components/molecules/RoundedProgressBar";
import CustomUnderlineInput from "@components/molecules/CustomUnderlineInput";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import axios from "axios";
import { setItem } from "src/services/apiService";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import GoogleIcon from "@assets/Svg/GoogleIcon";
import apiConfig from "@utils/apiConfig";
import appleAuth, { AppleButton } from "@invertase/react-native-apple-authentication";
import DeviceInfo from "react-native-device-info";

enableLayoutAnimations(false);

const BASE_URL = `${apiConfig.BASE_URL}`;

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: verticalScale(16),
    paddingTop: Platform.OS === "android" ? verticalScale(24) : verticalScale(16),
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Platform.OS === "android" ? 0 : moderateScale(16),
  },
  backButtonContainer: {
    gap: 16,
    flexDirection: "row",
    alignItems: "center",
    marginTop: Platform.OS === "android" ? verticalScale(8) : 0,
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: fontFamily.bold,
    marginTop: verticalScale(24),
    color: "#303C58",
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
    width: "100%",
    marginTop: verticalScale(24),
    marginBottom: verticalScale(20),
  },
  googleButton: {
    borderWidth: 2,
    borderColor: "#E9EBED",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: moderateScale(16),
    width: "100%",
    justifyContent: "center",
    height: moderateScale(52),
    marginTop: verticalScale(16),
  },
  buttonText: {
    color: "#FFF",
    fontFamily: fontFamily.bold,
  },
  googleButtonText: {
    color: "#3A86FF",
    fontSize: moderateScale(18),
    fontFamily: fontFamily.medium,
  },
  loadingIndicator: {
    marginRight: 8,
  },
  containerLine: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: moderateScale(24),
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#D3D3D3",
  },
  text: {
    marginHorizontal: 10,
    color: "#7A7A7A",
    fontWeight: "500",
  },
  inputContainer: {
    width: "100%",
    marginBottom: verticalScale(16),
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderWidth: 2,
    borderColor: '#3A86FF',
    borderRadius: moderateScale(4),
    marginRight: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(2),
  },
  checkboxChecked: {
    backgroundColor: '#3A86FF',
  },
  checkmark: {
    color: 'white',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
  },
  termsText: {
    flex: 1,
    fontSize: moderateScale(14),
    fontFamily: fontFamily.regular,
    color: '#596379',
    lineHeight: moderateScale(20),
  },
  termsLink: {
    color: '#3A86FF',
    fontFamily: fontFamily.medium,
    textDecorationLine: 'underline',
  },
}));

const Signup = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });
  const [signUpData, setSignUpData] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });
  const { styles } = useStyles(stylesheet);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [deviceId, setDeviceId] = useState<string>("");
  const [acceptedTerms, setAcceptedTerms] = useState(false); // Add this state
  const dispatch = useDispatch();

  useEffect(() => {
    GoogleSignin.configure({
      iosClientId: "442559006081-bni55vi4o5915kimq8dbs2ro89t37e00.apps.googleusercontent.com",
      forceCodeForRefreshToken: true,
    });
  }, []);

  useEffect(() => {
    const getDeviceId = async () => {
      try {
        const id = await DeviceInfo.getUniqueId();
        setDeviceId(id);
        console.log("Device ID:", id);
      } catch (error) {
        setDeviceId("");
      }
    };

    getDeviceId();
  }, []);

  const validateForm = (): boolean => {
    let valid = true;
    const newErrors = {
      firstName: "",
      lastName: "",
      email: "",
    };

    if (!signUpData.firstName.trim()) {
      newErrors.firstName = "First name is required";
      valid = false;
    } else if (signUpData.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
      valid = false;
    }

    if (!signUpData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
      valid = false;
    } else if (signUpData.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
      valid = false;
    }

    if (!signUpData.email.trim()) {
      newErrors.email = "Email is required";
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signUpData.email)) {
      newErrors.email = "Please enter a valid email address";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const onPressCreateAccount = async () => {
    if (!acceptedTerms) {
      Alert.alert(
        "Terms & Conditions",
        "Please accept the Terms & Conditions to create your account",
        [{ text: "OK" }]
      );
      return;
    }

    if (validateForm()) {
      setIsLoading(true);
      const payload = {
        first_name: signUpData.firstName,
        last_name: signUpData.lastName,
        email: signUpData.email,
      };
      console.log("pa", payload);

      try {
        const response = await axios.post(`${BASE_URL}/api/signup`, payload);
        await setItem("termsAccepted", "true");
        navigation.navigate("SignupOtp", { email: signUpData.email });
      } catch (error: any) {
        let errorMessage = "Something went wrong. Please try again.";
        if (error.response) {
          errorMessage = error.response.data.message || errorMessage;
        } else if (error.request) {
          errorMessage = "Network error. Please check your connection.";
        }
        Alert.alert("Signup Failed", errorMessage, [{ text: "OK" }]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    if (!acceptedTerms) {
      Alert.alert(
        "Terms & Conditions",
        "Please accept the Terms & Conditions to continue",
        [{ text: "OK" }]
      );
      return;
    }

    setIsGoogleLoading(true);
    try {
      try {
        await GoogleSignin.signOut();
      } catch (signOutError) {
        console.log("Sign out error (may be expected):", signOutError);
      }
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      const {
        data: { idToken, user },
      } = await GoogleSignin.signIn();
      console.log("res", user.email);

      const response = await axios.post(`${BASE_URL}/api/mobile/google-login`, {
        googleUserId: user.id,
        email: user.email,
        name: user.givenName || "",
        deviceId: deviceId,
      });

      if (response.data) {
        await setItem("termsAccepted", "true");

        if (response?.data?.isFirsttimeLogin === true) {
          navigation.navigate("AwesomePage", {
            email: user.email,
            password: response?.data?.token,
          });
        } else {
          setItem("userData", response.data.token);
          dispatch(saveUserData(response.data.token));
          navigation.navigate("Home");
        }
      } else {
        throw new Error(response.data.message || "Authentication failed");
      }
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      let errorMessage = "Google sign-in failed";

      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        errorMessage = "Sign-in cancelled";
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = "Google Play Services not available";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const onAppleButtonPress = async () => {
    if (!acceptedTerms) {
      Alert.alert(
        "Terms & Conditions",
        "Please accept the Terms & Conditions to continue",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      if (!appleAuth.isSupported) {
        Alert.alert("Error", "Apple Sign-In is not supported on this device");
        return;
      }

      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      });
      console.log("appleAuthRequestResponse", appleAuthRequestResponse);
      const credentialState = await appleAuth.getCredentialStateForUser(
        appleAuthRequestResponse.user,
      );
      if (credentialState === appleAuth.State.AUTHORIZED) {
      }
      const { identityToken, email, fullName, user, authorizationCode } = appleAuthRequestResponse;
      if (!identityToken) {
        throw new Error("Apple Sign-In failed - no identity token returned");
      }

      const response = await axios.post(`${BASE_URL}/api/mobile/apple-login`, {
        identityToken,
        authorizationCode,
        email,
        fullName,
        user,
        deviceId: deviceId,
      });
      console.log("response???", response);

      if (response.data) {
        await setItem("termsAccepted", "true");

        if (response?.data?.isFirsttimeLogin === true) {
          navigation.navigate("AwesomePage", {
            email: email || "",
            password: response?.data?.token,
          });
        } else {
          setItem("userData", response.data.token);
          dispatch(saveUserData(response.data.token));
          navigation.navigate("Home");
        }
      } else {
        throw new Error(response.data.message || "Authentication failed");
      }
    } catch (error: any) {
      console.error("Apple Sign-In Error:", error);

      if (error.code === appleAuth.Error.CANCELED) {
        Alert.alert("Cancelled", "Apple sign-in was cancelled");
      } else {
        Alert.alert("Error", error.message || "Apple sign-in failed");
      }
    }
  };

  const handleInputChange = (field: keyof typeof signUpData, text: string) => {
    setSignUpData((prev) => ({
      ...prev,
      [field]: text,
    }));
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
      return true;
    }
    return false;
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener("hardwareBackPress", handleBackPress);
    return () => backHandler.remove();
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      {Platform.OS === "android" && <StatusBar backgroundColor="white" barStyle="dark-content" />}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
      >
        <KeyboardAwareScrollView
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid={true}
          enableAutomaticScroll={true}
          extraHeight={Platform.OS === 'ios' ? 100 : 0}
          extraScrollHeight={Platform.OS === 'ios' ? 20 : 100}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backButtonContainer} onPress={handleBackPress}>
            <BackBlueArrow />
          </TouchableOpacity>

          <Text style={styles.title}>Create an account</Text>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleSignIn}
            disabled={isGoogleLoading}
          >
            {isGoogleLoading && (
              <ActivityIndicator style={styles.loadingIndicator} color="#3A86FF" size="small" />
            )}
            <View style={{ flexDirection: "row", gap: moderateScale(6) }}>
              {!isGoogleLoading && (
                <View style={{ marginTop: moderateScale(2) }}>
                  <GoogleIcon />
                </View>
              )}
              <Text style={styles.googleButtonText}>
                {isGoogleLoading ? "Signing in..." : "Sign in with Google"}
              </Text>
            </View>
          </TouchableOpacity>

          {Platform.OS === "ios" && (
            <AppleButton
              buttonStyle={AppleButton.Style.WHITE}
              buttonType={AppleButton.Type.SIGN_IN}
              style={styles.googleButton}
              onPress={onAppleButtonPress}
            />
          )}

          <View style={styles.containerLine}>
            <View style={styles.line} />
            <Text style={styles.text}>OR</Text>
            <View style={styles.line} />
          </View>

          <View style={styles.inputContainer}>
            <CustomUnderlineInput
              value={signUpData.firstName}
              label="First name"
              placeholder="Enter your first name"
              onChangeText={(text) => handleInputChange("firstName", text)}
              error={errors.firstName}
            />
            <CustomUnderlineInput
              value={signUpData.lastName}
              label="Last Name"
              placeholder="Enter your last name"
              onChangeText={(text) => handleInputChange("lastName", text)}
              error={errors.lastName}
            />
            <CustomUnderlineInput
              value={signUpData.email}
              label="Email"
              placeholder="Enter your email"
              onChangeText={(text) => handleInputChange("email", text)}
              error={errors.email}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.termsContainer}>
            <TouchableOpacity
              style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              {acceptedTerms && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text
                style={styles.termsLink}
                onPress={() => Linking.openURL(`${BASE_URL}/terms-condition`)}
              >
                Terms & Conditions
              </Text>{' '}
              and{' '}
              <Text
                style={styles.termsLink}
                onPress={() => Linking.openURL(`${BASE_URL}/privacy-policy`)}
              >
                Privacy Policy
              </Text>
            </Text>
          </View>

          <ButtonContainer
            textStyle={styles.buttonText}
            style={styles.button}
            label="Create account"
            onPress={onPressCreateAccount}
            disabled={isLoading}
            isLoading={isLoading}
          />
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Signup;