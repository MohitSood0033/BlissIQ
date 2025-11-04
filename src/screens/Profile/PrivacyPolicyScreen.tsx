import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import BouncingLoader from "@components/atoms/BouncingLoader";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}`;
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale } from "@utils/scaling";

const PrivacyPolicyScreen = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(true);
  const insets = useSafeAreaInsets();
  
  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.contentWrapper}>
        <LearningPartHeader onPressBack={handleBack} />
        {isLoading && (
          <View style={styles.loaderContainer}>
            <BouncingLoader />
          </View>
        )}
        <WebView
          source={{ uri: `${BASE_URL}/privacy-policy` }}
          style={styles.webview}
          onLoadEnd={handleLoadEnd}
          startInLoadingState={true}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
  },
  webview: {
    flex: 1,
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    zIndex: 1,
    marginTop: moderateScale(60),
  },
});

export default PrivacyPolicyScreen;