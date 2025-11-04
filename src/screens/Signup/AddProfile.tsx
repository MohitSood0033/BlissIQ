import { ButtonContainer, TextContainer, WrapperContainer } from "@components/atoms";
import { AuthHeader, CustomTextInput, RememberMe } from "@components/molecules";
import fontFamily from "@constants/fontFamily";
import imagePath from "@constants/imagePath";
import { useCustomPost } from "@hooks/useMutationQuery";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp } from "@react-navigation/native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import validate from "@utils/validations";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import LoginResponse, { LoginRequestData } from "./types";
import OnBoardingLogo from "@components/atoms/OnBoardingLogo";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    alignItems: "center",
    padding: 16,
  },
  bottomView: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
  },
  blueSemiCircle: {
    position: "absolute",
    width: width * 1.1,
    height: height * 0.5,
    backgroundColor: "#B0D4FF",
    borderRadius: 500,
    top: -10,
    left: -width * 0.4,
  },
  orangeSemiCircle: {
    position: "absolute",
    width: width * 1.2,
    height: height * 0.5,
    backgroundColor: "#FFE4B5",
    borderBottomRightRadius: width,
    borderBottomLeftRadius: width,
    top: height * -0.2,
    right: -width * 0.5,
  },
  backgroundWrapper: { position: "absolute", width, height },

  logo: { width: 120, height: 40, resizeMode: "contain", marginTop: 50 },
  illustration: { width: 233, height: 156, resizeMode: "contain", marginVertical: 10 },
  signupText: { fontSize: 16, color: "#424242", bottom: 25, position: "absolute", fontWeight: 400 },
  signupLink: { fontSize: 19, fontWeight: "700", color: "#0C2C44" },
}));

const alertFunction = (title: string, message: string) => {
  Alert.alert(
    title,
    message,
    [
      {
        text: "Cancel",
        onPress: () => {},
        style: "cancel",
      },
      { text: "OK", onPress: () => {} },
    ],
    { cancelable: false },
  );
};

const AddProfile = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const [username, setUsername] = useState<string>("kminchelle");
  const [password, setPassword] = useState<string>("0lelplR");

  const { styles } = useStyles(stylesheet);

  const dispatch = useDispatch();

  // const { mutate, isPending } = useCustomPost<LoginResponse, Error, LoginRequestData>(
  //   "/auth/login",
  //   {
  //     onSuccess: ({ data }) => {
  //       // @ts-expect-error : will fix later
  //       dispatch(saveUserData(data));
  //     },
  //     onError: () => {
  //       alertFunction("Error", "An error occurred");
  //     },
  //   },
  // );

  // const onLogin = async () => {
  //   // const isValid = validate({
  //   //   name: username,
  //   //   password,
  //   // });

  //   // if (isValid === true) {
  //   //   mutate({ username, password });
  //   // }
  //   navigation.navigate("Home");
  // };

  const onPressSendMail = () => {
    navigation.navigate("CheckYourMail"); // Navigate to Bottom Tabs after login
  };

  const onPressForgotPass = () => {
    navigation.navigate("");
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      enableOnAndroid={true}
      extraScrollHeight={20} // Adjust scroll height if needed
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <View style={styles.backgroundWrapper}>
          <View style={styles.orangeSemiCircle} />
          <View style={styles.blueSemiCircle} />
        </View>
        <View
          style={{
            width: "100%",
            alignItems: "center",
            zIndex: 10,
            marginVertical: moderateScale(160),
          }}
        >
          <OnBoardingLogo />
        </View>
        <View style={{ width: "100%", marginTop: 20 }}>
          <Text style={{ fontSize: 32, fontWeight: "700" }}>Forgot Password</Text>
          <Text style={{ fontSize: 14, fontWeight: "400", marginTop: 16 }}>
            You’ll receive an Email to reset the password
          </Text>
          <View style={{ marginTop: 20 }}>
            <CustomTextInput
              value={username}
              // leftImage={imagePath.icUser}
              label="Email"
              placeholder="ENTER_YOUR_EMAIL"
              style={{ marginBottom: verticalScale(16) }}
              onChangeText={setUsername}
            />
          </View>
        </View>

        <ButtonContainer
          textStyle={{ color: "#0A2D67", fontWeight: "700" }}
          style={{
            position: "absolute",
            bottom: 20,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#FED06E",
            paddingVertical: 14,
            borderRadius: 8,
            width: "100%",
            justifyContent: "center",
            borderColor: "#FFC445",
            borderWidth: 1,
          }}
          label="Send Email"
          onPress={onPressSendMail}
        />
      </View>
    </KeyboardAwareScrollView>
  );
};

export default AddProfile;
