import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  BackHandler,
  TouchableOpacity,
} from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import LessonCard from "@components/molecules/LessonCard";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import { useDispatch } from "react-redux";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import ArrowRightIcon from "@assets/Svg/ArrowRightIcon";
import Lock from "@assets/Svg/Lock";
import Privacy from "@assets/Svg/Privacy";
import Help from "@assets/Svg/Help";
import fontFamily from "@constants/fontFamily";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const MenuItem = ({ title, Icon, onPress, color = "#1E1E1E" }) => {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuContent}>
        <Icon />
        <Text style={[styles.menuText, { color }]}>{title}</Text>
      </View>
      <ArrowRightIcon color={title === "Logout" ? "red" : undefined} />
    </TouchableOpacity>
  );
};

const Settings = ({ navigation }) => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const [favCourses, setFavCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  // useEffect(() => {
  //   fetchFavorites();
  // }, []);

  const onPressPrivacy = () => {
    navigation.navigate("PrivacyPolicyScreen");
  };

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp(); // Exits app on Android if no previous screen
    }
    return true; // Prevent default behavior
  };
  const onPressChangePass = () => {
    navigation.navigate("ChangePassword");
  };
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LearningPartHeader title={"Settings"} onPressBack={handleBackPress} />
      <View style={styles.buttonContainer}>
        {/* <MenuItem
          title="Change Password"
          Icon={Lock}
          onPress={() => {
            onPressChangePass();
          }}
        /> */}
        {/* <View style={styles.divider} /> */}
        <MenuItem
          title="Privacy Policy"
          Icon={Privacy}
          onPress={() => {
            onPressPrivacy();
          }}
        />
        <View style={styles.divider} />
        <MenuItem
          title="Help Center"
          Icon={Help}
          onPress={() => {
            navigation.navigate("HelpCenter");
          }}
        />
        {/* <View style={styles.divider} />

        <MenuItem
          title="Feedback"
          Icon={Help}
          onPress={() => {
            navigation.navigate("Feedback");
          }}
        /> */}
        <View style={styles.divider} />
        <MenuItem
          title="Preferences"
          Icon={Help}
          onPress={() => {
            navigation.navigate("PreferredLanguage");
          }}
        />
        <View style={styles.divider} />
        <MenuItem
          title="Organisation Settings"
          Icon={Help}
          onPress={() => {
            navigation.navigate("OrganisationSettings");
          }}
        />
        <View style={styles.divider} />
        <MenuItem
          title="Delete Account"
          Icon={Help}
          onPress={() => {
            navigation.navigate("DeleteProfile");
          }}
        />
        <View style={styles.divider} />
      </View>

      <View
        style={{
          position: "absolute",
          alignItems: "center",
          justifyContent: "center",
          alignSelf: "center",
          bottom: 80,
        }}
      >
        <Text style={{ fontSize: 16, color: "black" }}>Version 2.0.6(18)</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(16),
    marginBottom: 10,
  },

  noFavorites: {
    textAlign: "center",
    fontSize: 16,
    color: "#828A9A",
  },
  buttonContainer: {
    marginTop: 10,
    backgroundColor: "#FFF",
    borderRadius: 12,
    paddingVertical: 10,
  },
  menuContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuText: {
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
    marginLeft: 16,
    color: "#303C58",
    fontFamily: fontFamily.medium,
  },
  divider: {
    height: 2,
    backgroundColor: "#E9EBED",
    marginVertical: 5,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
});

export default Settings;
