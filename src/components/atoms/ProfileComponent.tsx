import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { moderateScale } from "@utils/scaling";
import ProfileBookIcon from "@assets/Svg/ProfileBookIcon";
import ProfileProgressIcon from "@assets/Svg/ProfileProgressIcon";
import ProfileFinishedIcon from "@assets/Svg/ProfileFinishedIcon";

interface ProfileComponentProps {
  enrolled?: number;
  inProgress?: number;
  finished?: number;
  onPressEnrolled?: () => void;
  onPressInProgress?: () => void;
  onPressFinished?: () => void;
}

const ProfileComponent: React.FC<ProfileComponentProps> = ({
  enrolled,
  inProgress,
  finished,
  onPressEnrolled,
  onPressInProgress,
  onPressFinished,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.item} onPress={onPressEnrolled}>
        <View style={[styles.iconContainer]}>
          <ProfileBookIcon width={36} height={36} />
        </View>
        <Text style={styles.number}>{enrolled}</Text>
        <Text style={styles.label}>Enrolled Courses</Text>
      </TouchableOpacity>
      <View style={styles.divider} />
      <TouchableOpacity style={styles.item} onPress={onPressInProgress}>
        <View style={[styles.iconContainer]}>
          <ProfileProgressIcon width={36} height={36} />
        </View>
        <Text style={styles.number}>{inProgress}</Text>
        <Text style={styles.label}>{"In\nProgress"}</Text>
      </TouchableOpacity>
      <View style={styles.divider} />
      <TouchableOpacity style={styles.item} onPress={onPressFinished}>
        <View style={[styles.iconContainer]}>
          <ProfileFinishedIcon width={36} height={36} />
        </View>
        <Text style={styles.number}>{finished}</Text>
        <Text style={styles.label}>Finished Courses</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#F4F1FF",
    borderRadius: 24,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: moderateScale(16),
  },
  item: {
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  number: {
    fontSize: 18,
    textAlign: "center",
    fontWeight: "700",
    color: "#303C58",
  },
  label: {
    fontSize: 12,
    color: "#596379",
    textAlign: "center",
    fontWeight: "500",
    flexWrap: "wrap",
    paddingHorizontal: 4,
  },
  divider: {
    width: 2,
    height: 100,
    backgroundColor: "#E3DAFD",
  },
});

export default ProfileComponent;
