import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from "react-native";

const NavigationButtons = ({
  currentPage,
  totalPages,
  onPageChange,
  onNextSubtopic,
  isNextDisabled,
  isInteractive, // e.g., Quiz, FillBlank, Rearrange
  onCheckAnswer, // function to check answer
  isAnswerCorrect, // boolean to check if answer is correct
  hasAnswered,
  isCheckAnswerDisabled, // if answer was fetched or submitted
  isLoading = false, // New prop to indicate loading state
}) => {
  const shouldShowCheckButton = isInteractive && isAnswerCorrect === undefined && !hasAnswered;

  // Show "Check Answer" for interactive types before answering
  if (shouldShowCheckButton) {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          style={[styles.previousButton, (currentPage === 1 || isLoading) && styles.disabledButton]}
          onPress={() => !isLoading && currentPage > 1 && onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || isLoading}
        >
          <Text
            style={[styles.previousText, (currentPage === 1 || isLoading) && styles.disabledText]}
          >
            Previous
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.nextButton, (isCheckAnswerDisabled || isLoading) && styles.disabledButton]}
          onPress={onCheckAnswer}
          disabled={isCheckAnswerDisabled || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text
              style={[styles.nextText, (isCheckAnswerDisabled || isLoading) && styles.disabledText]}
            >
              Check
            </Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  // Show navigation buttons (Previous / Continue / Next)
  return (
    <View style={styles.container}>
      {/* Previous Button - always shown except when Check Answer is shown */}
      <TouchableOpacity
        style={[styles.previousButton, (currentPage === 1 || isLoading) && styles.disabledButton]}
        onPress={() => !isLoading && currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1 || isLoading}
      >
        <Text
          style={[styles.previousText, (currentPage === 1 || isLoading) && styles.disabledText]}
        >
          Previous
        </Text>
      </TouchableOpacity>

      {/* Main Action Button */}
      <TouchableOpacity
        style={[styles.nextButton, (isNextDisabled || isLoading) && styles.disabledButton]}
        onPress={() => {
          if (!isNextDisabled && !isLoading) {
            if (currentPage < totalPages) {
              onPageChange(currentPage + 1);
            } else {
              onNextSubtopic();
            }
          }
        }}
        disabled={(isNextDisabled && !shouldShowCheckButton) || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={[styles.nextText, (isNextDisabled || isLoading) && styles.disabledText]}>
            {currentPage === totalPages ? "Next Topic" : "Next"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: Platform.OS === "ios" ? moderateScale(20) : moderateScale(20),
  },
  previousButton: {
    flex: 1,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(24),
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    borderBottomColor: "#E9EBED",
    alignItems: "center",
    justifyContent: "center",
    marginRight: moderateScale(10),
  },
  previousText: {
    color: "#23262F",
    fontSize: 16,
    fontFamily: fontFamily.medium,
  },
  nextButton: {
    flex: 1,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(24),
    borderBottomWidth: 4,
    borderWidth: 1,
    borderColor: "#0063FF",
    borderRadius: 16,
    backgroundColor: "#3A86FF",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: moderateScale(10),
  },
  nextText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: fontFamily.medium,
  },
  disabledButton: {
    backgroundColor: "#E0E0E0",
    shadowColor: "transparent",
    borderColor: "#E9EBED",
  },
  disabledText: {
    color: "#B0B3B8",
  },
});

export default NavigationButtons;
