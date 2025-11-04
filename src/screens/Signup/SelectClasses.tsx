import React, { useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { moderateScale, verticalScale } from "@utils/scaling";
import { createStyleSheet, useStyles } from "react-native-unistyles";

import { ButtonContainer } from "@components/atoms";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import RoundedProgressBar from "@components/molecules/RoundedProgressBar";
import fontFamily from "@constants/fontFamily";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp, RouteProp } from "@react-navigation/native";

interface RouteParams {
  email: string;
  language: string;
  password: string;
  userType: string;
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
  },
  grid: {
    paddingTop: moderateScale(16),
    paddingBottom: verticalScale(120), // space above bottom button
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

const SelectClasses = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, "SelectClasses">>();
  const { email, language, password, userType } = route.params as RouteParams;

  const [selectedClass, setSelectedClass] = useState("Pre Nursery");
  const [isLoading, setIsLoading] = useState(false);
  const { styles } = useStyles(stylesheet);
  const insets = useSafeAreaInsets();

  // Class mapping
  const classToNumber: Record<string, number> = {
    "Pre Nursery": 0,
    Nursery: 0,
    I: 1,
    II: 2,
    III: 3,
    IV: 4,
    V: 5,
    VI: 6,
    VII: 7,
    VIII: 8,
    IX: 9,
    X: 10,
    XI: 11,
    XII: 12,
  };

  const classes = [
    "Pre Nursery",
    "Nursery",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
  ];

  const renderItem = ({ item }: { item: string }) => {
    const isSelected = selectedClass === item;
    return (
      <TouchableOpacity
        onPress={() => setSelectedClass(item)}
        style={[styles.classButton, isSelected && styles.selectedButton]}
        activeOpacity={0.8}
      >
        <Text style={[styles.classText, isSelected && styles.selectedText]} allowFontScaling>
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  const handleSelectClasses = () => {
    setIsLoading(true);
    navigation.navigate("SelectLanguage", {
      email,
      password,
      userType,
      selectedClass: classToNumber[selectedClass] ?? selectedClass,
    });
    setIsLoading(false);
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
          <RoundedProgressBar progress={100} />
        </TouchableOpacity>

        <Text style={styles.title} allowFontScaling>
          Choose your class
        </Text>

        {/* Grid */}
        <FlatList
          data={classes}
          renderItem={renderItem}
          keyExtractor={(item) => item}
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
            onPress={handleSelectClasses}
            disabled={isLoading}
            isLoading={isLoading}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default SelectClasses;
