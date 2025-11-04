import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  Pressable,
  TouchableOpacity,
  StatusBar,
  Platform,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { AuthStackParamList } from "@navigations/AuthStack";
import { moderateScale, verticalScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import { ButtonContainer } from "@components/atoms";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import RoundedProgressBar from "@components/molecules/RoundedProgressBar";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import Professional from "@assets/Svg/Professional";
import Student from "@assets/Svg/Student";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const StudentSelectionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<AuthStackParamList, "StudentSelectionScreen">>();
  const { email, password } = route.params;
  const [isLoading, setIsLoading] = useState(false);
  const [selection, setSelection] = useState("student");
  const { styles } = useStyles(stylesheet);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    setSelection("student");
  }, []);

  const handleSelection = (selectedOption: string) => {
    setSelection(selectedOption);
  };

  const handleContinue = () => {
    setIsLoading(true);
    setTimeout(() => {
      navigation.navigate("SelectClasses", {
        email,
        password,
        userType: selection.toUpperCase(),
      });
      setIsLoading(false);
    }, 1000);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { paddingTop: insets.top }]}>
      <StatusBar
        barStyle={Platform.OS === "ios" ? "dark-content" : "light-content"}
        backgroundColor="#FFF"
      />

      {/* Header */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => navigation.goBack()}
      >
        <BackBlueArrow />
        <RoundedProgressBar progress={0.7} />
      </TouchableOpacity>

      {/* Title */}
      <Text style={styles.title} allowFontScaling>
        Who are you
      </Text>

      {/* Selection Cards */}
      <View style={styles.cardWrapper}>
        <View style={styles.row}>
          <Pressable
            style={({ pressed }) => [
              styles.container,
              selection === "student" && styles.selectedContainer,
              pressed && styles.pressed,
            ]}
            onPress={() => handleSelection("student")}
          >
            <Student />
            <Text
              style={[styles.label, selection === "student" && styles.selectedLabel]}
              allowFontScaling
            >
              Student
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.container,
              selection === "professional" && styles.selectedContainer,
              pressed && styles.pressed,
            ]}
            onPress={() => handleSelection("professional")}
          >
            <Professional />
            <Text
              style={[styles.label, selection === "professional" && styles.selectedLabel]}
              allowFontScaling
            >
              Professional
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Bottom Button */}
      <View style={[styles.buttonWrapper, { paddingBottom: insets.bottom + verticalScale(16) }]}>
        <ButtonContainer
          textStyle={{ color: "#FFF", fontFamily: fontFamily.medium }}
          style={[styles.button, isLoading && { opacity: 0.7 }]}
          label={isLoading ? "" : "Continue"}
          onPress={handleContinue}
          disabled={isLoading}
          isLoading={isLoading}
        />
      </View>
    </SafeAreaView>
  );
};

export default StudentSelectionScreen;

const stylesheet = createStyleSheet(() => ({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    marginTop: verticalScale(8),
  },
  title: {
    color: "#303C58",
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(18),
    marginTop: moderateScale(16),
    marginHorizontal: moderateScale(16),
  },
  cardWrapper: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: moderateScale(16),
  },
  row: {
    flexDirection: "row",
    gap: moderateScale(12),
  },
  container: {
    flex: 1,
    alignItems: "center",
    padding: moderateScale(16),
    gap: moderateScale(12),
    borderRadius: moderateScale(16),
    borderWidth: 2,
    borderColor: "#E9EBED",
    backgroundColor: "#F8F9FA",
  },
  selectedContainer: {
    borderColor: "#609DFF",
    backgroundColor: "#F7FAFF",
    borderBottomWidth: 4,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    fontSize: moderateScale(14),
    color: "#596379",
    fontFamily: fontFamily.medium,
  },
  selectedLabel: {
    color: "#303C58",
    fontFamily: fontFamily.semiBold,
  },
  buttonWrapper: {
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
    borderBottomColor: "#0063FF",
    borderBottomWidth: 3,
    height: moderateScale(52),
    width: "100%",
  },
}));
