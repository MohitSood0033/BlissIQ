import React, { useState } from "react";
import { View, Text, SafeAreaView, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { AuthStackParamList } from "@navigations/AuthStack";
import { moderateScale, verticalScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import WelcomeBack from "@assets/Svg/WelcomeBack";
import { ButtonContainer } from "@components/atoms";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import { setItem } from "src/services/apiService";
import apiConfig from "@utils/apiConfig";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type WelcomeRouteParams = {
  email: string;
  password: string;
};

const BASE_URL = `${apiConfig.BASE_URL}`;

const Welcome = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<AuthStackParamList, "Welcome">>();
  const { email, password } = route.params as WelcomeRouteParams;
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { styles } = useStyles(stylesheet);

  const handleWelcome = async () => {
    setIsLoading(true);
    setItem("userData", password);
    dispatch(saveUserData(password as any));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Loader overlay */}
      {isLoading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#3A86FF" />
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        <WelcomeBack />
        <Text style={styles.title}>Welcome 👋</Text>
        <Text style={styles.subtitle}>Your profile has been created successfully.</Text>
      </View>

      {/* Bottom Fixed Button */}
      <View style={[styles.buttonWrapper, { paddingBottom: 40 }]}>
        <ButtonContainer
          textStyle={{ color: "#FFF", fontFamily: fontFamily.medium }}
          style={[styles.button, isLoading && { opacity: 0.7 }]}
          label={isLoading ? "" : "Continue To Home"}
          onPress={handleWelcome}
          disabled={isLoading}
          isLoading={isLoading}
        />
      </View>
    </SafeAreaView>
  );
};

export default Welcome;

const stylesheet = createStyleSheet(() => ({
  safeArea: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    backgroundColor: "#FFF",
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  content: {
    flex: 1,
    marginTop: verticalScale(32),
    gap: verticalScale(16),
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  title: {
    fontSize: moderateScale(28),
    fontFamily: fontFamily.semiBold,
    color: "#303C58",
    textAlign: "center",
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.regular,
    color: "#596379",
    textAlign: "center",
    paddingHorizontal: moderateScale(10),
  },
  buttonWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: moderateScale(16),
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    borderRadius: moderateScale(16),
    justifyContent: "center",
    borderColor: "#0063FF",
    borderWidth: 1,
    borderBottomWidth: 3,
    height: moderateScale(52),
    width: "100%",
  },
}));
