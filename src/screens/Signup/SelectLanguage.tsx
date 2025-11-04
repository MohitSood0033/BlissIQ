import { ButtonContainer } from "@components/atoms";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp, RouteProp } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { moderateScale, verticalScale } from "@utils/scaling";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  SafeAreaView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import RoundedProgressBar from "@components/molecules/RoundedProgressBar";
import fontFamily from "@constants/fontFamily";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import axios from "axios";
import Toast from "react-native-toast-message";
import apiConfig from "@utils/apiConfig";

interface RouteParams {
  email: string;
  password: string;
  userType: string;
  selectedClass: string;
  classNumber: number;
}

interface ApiResponse {
  message: string;
  token?: string;
  user?: any;
}

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: moderateScale(16),
  },
  headerRow: {
    gap: moderateScale(16),
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: moderateScale(20),
    marginTop: moderateScale(16),
    color: "#303C58",
    fontFamily: fontFamily.bold,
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
    marginTop: verticalScale(16),
  },
  grid: {
    paddingTop: moderateScale(16),
    paddingBottom: verticalScale(120),
  },
  row: {
    justifyContent: "space-between",
    marginBottom: moderateScale(12),
  },
  classButton: {
    flex: 1,
    marginHorizontal: moderateScale(4),
    paddingVertical: verticalScale(16),
    borderRadius: moderateScale(12),
    borderWidth: 2,
    borderColor: "#E9EBED",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderBottomColor: "#E9EBED",
    borderBottomWidth: 4,
  },
  selectedButton: {
    backgroundColor: "#E9F1FF",
    borderColor: "#609DFF",
    borderBottomColor: "#609DFF",
    borderBottomWidth: 4,
  },
  classText: {
    color: "#1D1D1D",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
  },
  selectedText: {
    color: "#609DFF",
    fontFamily: fontFamily.semiBold,
  },
}));

const SelectLanguage = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, "SelectLanguage">>();
  const { email, password, userType, selectedClass } = route.params as RouteParams;

  const [selectedLanguage, setSelectedLanguage] = useState("Hindi");
  const [selectedLanguageCode, setSelectedLanguageCode] = useState("hi");
  const [isLoading, setIsLoading] = useState(false);

  const { styles } = useStyles(stylesheet);
  const insets = useSafeAreaInsets();
  const BASE_URL = `${apiConfig.BASE_URL}/api`;

  const allLanguages = [
    { value: "en", label: "English" },
    { value: "hi", label: "Hindi" },
    { value: "mr", label: "Marathi" },
    { value: "te", label: "Telugu" },
    { value: "ur", label: "Urdu" },
    { value: "pa", label: "Punjabi" },
    { value: "bn", label: "Bengali" },
    { value: "ta", label: "Tamil" },
    { value: "gu", label: "Gujarati" },
    { value: "kn", label: "Kannada" },
    { value: "ml", label: "Malayalam" },
    { value: "bho", label: "Bhojpuri" },
    { value: "har", label: "Haryanvi" },
    { value: "guj", label: "Gujrati" },
  ];

  const renderItem = ({ item }: { item: { value: string; label: string } }) => {
    const isSelected = selectedLanguage === item.label;
    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedLanguage(item.label);
          setSelectedLanguageCode(item.value);
        }}
        style={[styles.classButton, isSelected && styles.selectedButton]}
        activeOpacity={0.8}
      >
        <Text style={[styles.classText, isSelected && styles.selectedText]} allowFontScaling>
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const handleContinue = async () => {
    setIsLoading(true);
    try {
      await axios.put<ApiResponse>(
        `${BASE_URL}/update-learner-profile`,
        {
          userType: "STUDENT",
          class: selectedClass,
          mother_language: selectedLanguageCode,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${password}`,
          },
        },
      );
      navigation.navigate("Welcome", { email, password });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.response?.data?.message || error.message || "Failed to complete registration",
        visibilityTime: 3000,
        position: "bottom",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF" }}>
      <StatusBar
        barStyle={Platform.OS === "ios" ? "dark-content" : "light-content"}
        backgroundColor="#FFF"
      />

      <View style={[styles.container, { paddingTop: Platform.OS === "android" ? insets.top : "auto" }]}>
        {/* Header */}
        <TouchableOpacity style={styles.headerRow} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <BackBlueArrow />
          <RoundedProgressBar progress={50} />
        </TouchableOpacity>

        <Text style={styles.title} allowFontScaling>
          Choose your mother tongue language
        </Text>

        {/* Grid */}
        <FlatList
          data={allLanguages}
          renderItem={renderItem}
          keyExtractor={(item) => item.value}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />

        {/* Bottom Button */}
        <View style={{ paddingBottom: insets.bottom + 20 }}>
          <ButtonContainer
            textStyle={{ color: "#FFF", fontFamily: fontFamily.medium }}
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            label={isLoading ? "" : "Continue"}
            onPress={handleContinue}
            disabled={isLoading}
            isLoading={isLoading}
          />
        </View>

        <Toast />
      </View>
    </SafeAreaView>
  );
};

export default SelectLanguage;
