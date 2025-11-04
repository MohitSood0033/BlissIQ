import fontFamily from "@constants/fontFamily";
import { moderateScale, scale } from "@utils/scaling";
import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface FilterButtonProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

const FilterButton: React.FC<FilterButtonProps> = ({ label, isActive, onPress }) => {
  console.log(`Filter: ${label}, isActive: ${isActive}`);
  return (
    <TouchableOpacity style={[styles.button, isActive && styles.activeButton]} onPress={onPress}>
      <Text style={[styles.text, isActive && styles.activeText]}>{label}</Text>
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  button: {
    paddingHorizontal: moderateScale(16), // Adjust to desired pill size
    paddingVertical: moderateScale(10),
    borderRadius: 16,
    backgroundColor: "#FFF",
    alignSelf: "flex-start",
    borderWidth: 2,
    borderColor: "#E9EBED",
  },
  activeButton: {
    backgroundColor: "#3A86FF", // Light Blue (match Figma)
    borderColor: "#3A86FF",
  },
  text: {
    fontSize: moderateScale(14),
    color: "#828A9A", // Dark Gray Default
    fontFamily: fontFamily.medium,
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  activeText: {
    color: "#FFFFFF", // White Text for Active
    fontWeight: "500", // Bold to match Figma
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
});

export default FilterButton;
