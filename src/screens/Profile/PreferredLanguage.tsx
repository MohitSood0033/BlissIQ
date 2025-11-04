import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Text,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import apiConfig from "@utils/apiConfig";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import Toast from "react-native-toast-message";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

// Language mapping for both dropdown and grid views
const languageOptions = [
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
];

// Additional languages for grid view
const additionalLanguages = ["Bhojpuri", "Haryanvi"];

// Generate classes 1-10
const classOptions = Array.from({ length: 10 }, (_, i) => ({
  value: (i + 1).toString(),
  label: `${i + 1}`,
}));

const buttonWidth = (Dimensions.get("window").width - 64) / 2;

const PreferredLanguage = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [language, setLanguage] = useState("en");
  const [selectedClass, setSelectedClass] = useState("1");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState("dropdown"); // 'dropdown' or 'grid'
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  // Fetch learner profile on mount
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/get-learner-profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const resJson = await response.json();
      console.log("Profile:", resJson);

      if (resJson) {
        const motherTongue = resJson?.motherTongue || resJson?.data?.mother_tongue;
        const className = resJson?.className || resJson?.data?.class;

        console.log("Fetched mother tongue:", motherTongue);
        console.log("Fetched class:", className);

        if (motherTongue) {
          if (motherTongue.length === 2 && /^[a-z]{2}$/i.test(motherTongue)) {
            setLanguage(motherTongue.toLowerCase());
          } else {
            const languageMap = {
              english: "en",
              hindi: "hi",
              marathi: "mr",
              telugu: "te",
              urdu: "ur",
              punjabi: "pa",
              bengali: "bn",
              tamil: "ta",
              gujarati: "gu",
              kannada: "kn",
              malayalam: "ml",
              bhojpuri: "bho",
              haryanvi: "har",
            };
            const languageCode = languageMap[motherTongue.toLowerCase()] || "en";
            setLanguage(languageCode);
          }
        }

        if (className) {
          setSelectedClass(className.toString());
        }
      }
    } catch (error) {
      console.log("Fetch Profile Error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to fetch profile data",
        visibilityTime: 3000,
        position: "bottom",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Update profile when language/class changes
  const submitPreferredLanguage = useCallback(
    async (updatedLanguage = language, updatedClass = selectedClass) => {
      console.log("📡 Submitting to API:", {
        mother_tongue: updatedLanguage,
        class: updatedClass ? parseInt(updatedClass, 10) : null,
      });

      try {
        setIsSubmitting(true);
        const response = await fetch(`${BASE_URL}/update-learner-profile`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            mother_language: updatedLanguage,
            class: updatedClass ? parseInt(updatedClass, 10) : null,
          }),
        });

        const resJson = await response.json();
        console.log("✅ Update Success:", resJson);
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Language preference updated successfully",
          visibilityTime: 3000,
          position: "bottom",
        });
      } catch (error) {
        console.log("❌ Update API Error:", error);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to update language preference",
          visibilityTime: 3000,
          position: "bottom",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [language, selectedClass, token],
  );

  // Handle language selection from grid view
  const handleLanguageSelect = (langCode) => {
    setLanguage(langCode);
    submitPreferredLanguage(langCode, selectedClass);
  };

  // Render item for grid view
  const renderLanguageItem = ({ item }) => {
    const isSelected = language === item.value;
    return (
      <TouchableOpacity
        onPress={() => handleLanguageSelect(item.value)}
        style={[styles.classButton, isSelected && styles.selectedButton]}
      >
        <Text style={[styles.classText, isSelected && styles.selectedText]}>{item.label}</Text>
      </TouchableOpacity>
    );
  };

  // Render additional language items
  const renderAdditionalLanguageItem = ({ item }) => {
    const isSelected = language === item.toLowerCase().substring(0, 3);
    return (
      <TouchableOpacity
        onPress={() => handleLanguageSelect(item.toLowerCase().substring(0, 3))}
        style={[styles.classButton, isSelected && styles.selectedButton]}
      >
        <Text style={[styles.classText, isSelected && styles.selectedText]}>{item}</Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#3A86FF" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <LearningPartHeader title={"Preferences"} onPressBack={handleBackPress} />

      {/* View Mode Toggle */}
      {/* <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[styles.toggleButton, viewMode === "dropdown" && styles.activeToggle]}
          onPress={() => setViewMode("dropdown")}
        >
          <Text style={[styles.toggleText, viewMode === "dropdown" && styles.activeToggleText]}>
            Dropdown
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, viewMode === "grid" && styles.activeToggle]}
          onPress={() => setViewMode("grid")}
        >
          <Text style={[styles.toggleText, viewMode === "grid" && styles.activeToggleText]}>
            Grid
          </Text>
        </TouchableOpacity>
      </View> */}

      {/* Language Section */}
      <View style={{ marginTop: moderateScale(20) }}>
        <Text style={styles.heading}>
          Choose the language to translate course content and listen via speaker.
        </Text>
        <Text style={styles.subHeading}>
          Example: If you select Hindi, you'll have options to hear content in English (default) or
          Hindi.
        </Text>
      </View>

      {viewMode === "dropdown" ? (
        <View style={styles.card}>
          <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            containerStyle={styles.dropdownContainer}
            itemTextStyle={styles.itemTextStyle}
            iconStyle={styles.iconStyle}
            data={languageOptions}
            search
            maxHeight={moderateScale(250)}
            labelField="label"
            valueField="value"
            placeholder="Select language"
            searchPlaceholder="Search..."
            value={language}
            onChange={(item) => {
              console.log("🔹 Language Selected:", item);
              setLanguage(item.value);
              submitPreferredLanguage(item.value, selectedClass);
            }}
          />
          {isSubmitting && <ActivityIndicator size="small" color="#3A86FF" style={styles.loader} />}
        </View>
      ) : (
        <View style={styles.card}>
          <FlatList
            data={languageOptions}
            renderItem={renderLanguageItem}
            keyExtractor={(item) => item.value}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              <>
                <Text style={[styles.heading, { marginTop: moderateScale(20) }]}>
                  Additional Languages
                </Text>
                <FlatList
                  data={additionalLanguages}
                  renderItem={renderAdditionalLanguageItem}
                  keyExtractor={(item) => item}
                  numColumns={2}
                  columnWrapperStyle={styles.row}
                  contentContainerStyle={styles.grid}
                  showsVerticalScrollIndicator={false}
                />
              </>
            }
          />
          {isSubmitting && <ActivityIndicator size="small" color="#3A86FF" style={styles.loader} />}
        </View>
      )}

      {/* Class Section */}
      <View style={{ marginTop: moderateScale(20) }}>
        <Text style={styles.heading}>Class</Text>
        <Text style={styles.subHeading}>
          Select your class. Courses for the chosen class will only be visible to you.
        </Text>
      </View>

      <View style={styles.card}>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          containerStyle={styles.dropdownContainer}
          itemTextStyle={styles.itemTextStyle}
          iconStyle={styles.iconStyle}
          data={classOptions}
          search={false}
          maxHeight={moderateScale(250)}
          labelField="label"
          valueField="value"
          placeholder="Select class"
          value={selectedClass}
          onChange={(item) => {
            console.log("🔹 Class Selected:", item);
            setSelectedClass(item.value);
            submitPreferredLanguage(language, item.value);
          }}
        />
        {isSubmitting && <ActivityIndicator size="small" color="#3A86FF" style={styles.loader} />}
      </View>

      <Toast />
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
    position: "relative",
  },
  heading: {
    fontSize: moderateScale(16),
    color: "#303C58",
    fontFamily: fontFamily.medium,
    lineHeight: 22,
  },
  subHeading: {
    fontSize: moderateScale(14),
    color: "#3A86FF",
    fontFamily: fontFamily.regular,
    marginTop: moderateScale(6),
    lineHeight: 20,
  },
  dropdown: {
    height: moderateScale(50),
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(12),
  },
  placeholderStyle: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    color: "#888",
  },
  selectedTextStyle: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#000",
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: moderateScale(14),
    fontFamily: fontFamily.regular,
    color: "#000",
  },
  dropdownContainer: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(8),
  },
  itemTextStyle: {
    color: "#000",
    fontFamily: fontFamily.regular,
    fontSize: moderateScale(14),
  },
  loader: {
    position: "absolute",
    right: 16,
    top: "50%",
    marginTop: -10,
  },
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: moderateScale(20),
    marginTop: moderateScale(10),
  },
  toggleButton: {
    paddingHorizontal: moderateScale(20),
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(5),
    backgroundColor: "#f0f0f0",
  },
  activeToggle: {
    backgroundColor: "#3A86FF",
  },
  toggleText: {
    color: "#000",
    fontFamily: fontFamily.medium,
  },
  activeToggleText: {
    color: "#fff",
  },
  classButton: {
    width: buttonWidth,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E9EBED",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderBottomColor: "#E9EBED",
    borderBottomWidth: 4,
    marginBottom: moderateScale(10),
  },
  selectedButton: {
    backgroundColor: "#E9F1FF",
    borderColor: "#609DFF",
  },
  classText: {
    color: "#1D1D1D",
    fontWeight: "500",
    fontFamily: fontFamily.medium,
  },
  selectedText: {
    color: "#609DFF",
    fontFamily: fontFamily.semiBold,
  },
  grid: {
    gap: 8,
  },
  row: {
    justifyContent: "space-between",
  },
});

export default PreferredLanguage;
