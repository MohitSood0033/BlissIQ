import React from "react";
import { View, Text, StyleSheet, ActivityIndicator, BackHandler } from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale, verticalScale } from "@utils/scaling";
import { useDispatch } from "react-redux";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import NoData from "@assets/Svg/NoData";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Notification = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  const handleNavigateToCourse = (course) => {
    dispatch(setSelectedCourse(course));
    navigation.navigate("LearningPart", { course });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Fixed Header */}
      <View style={styles.headerContainer}>
        <LearningPartHeader title={"Notification"} onPressBack={handleBackPress} />
      </View>

      {/* Content Area */}
      <View style={styles.contentContainer}>
        <View style={styles.emptyState}>
          <NoData />
          <Text style={styles.noNotifications}>No Notifications yet!</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerContainer: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(8),
    backgroundColor: "#FFF",
    zIndex: 10,
  },
  contentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(16),
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
  },
  noNotifications: {
    textAlign: "center",
    fontSize: moderateScale(16),
    color: "#828A9A",
    marginTop: verticalScale(16),
    fontFamily: "regular",
  },
});

export default Notification;
