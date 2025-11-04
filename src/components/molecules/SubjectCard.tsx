import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  Dimensions,
} from "react-native";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import SubjectBook from "@assets/Svg/SubjectBook";

interface CourseItem {
  id: number;
  course_name: string;
  total_courses: number;
  imageUrl: any;
}

interface SubjectCardProps {
  courses: CourseItem[];
  onPress?: (item: CourseItem) => void;
  gridView?: boolean;
}

const SubjectCard = ({ courses, onPress, gridView = false }: SubjectCardProps) => {
  // Calculate card width for grid view based on screen width
  const CARD_SPACING = moderateScale(16);

  const CARD_WIDTH = moderateScale(144);

  // Calculate card width for grid view based on screen width
  const screenWidth = Dimensions.get("window").width;
  const gridCardWidth = (screenWidth - moderateScale(48)) / 2;
  const renderItem = ({ item }: { item: CourseItem }) => (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      style={[
        styles.card,
        gridView
          ? { width: gridCardWidth, marginRight: 0 } // Grid mode styling
          : { width: CARD_WIDTH, marginRight: moderateScale(16) }, // Horizontal mode styling
      ]}
      activeOpacity={0.8}
    >
      <Image source={item.imageUrl} style={styles.icon} resizeMode="contain" />
      <Text style={styles.title}>{item.course_name}</Text>
      <View style={styles.courseCountContainer}>
        <SubjectBook />
        <Text style={styles.courseCountText}>{item.total_courses} Courses</Text>
      </View>
    </TouchableOpacity>
  );

  if (gridView) {
    return (
      <View style={styles.gridContainer}>
        <FlatList
          data={courses}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => `${item.id}`}
          contentContainerStyle={[styles.gridContentContainer, { paddingBottom: CARD_SPACING }]}
          renderItem={renderItem}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => `${item.id}`}
        contentContainerStyle={styles.horizontalContentContainer}
        renderItem={renderItem}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: moderateScale(16),
  },
  gridContainer: {
    paddingVertical: moderateScale(8),
  },
  horizontalContentContainer: {
    // paddingHorizontal: moderateScale(16),
  },
  gridContentContainer: {
    // paddingHorizontal: moderateScale(16),
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: moderateScale(16),
  },
  card: {
    padding: moderateScale(20),
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    borderColor: "#F0F2F5",
    borderWidth: moderateScale(1),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    margin: 2,
  },
  icon: {
    width: moderateScale(50),
    height: moderateScale(50),
    marginBottom: moderateScale(10),
  },
  title: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#1F2937",
    marginBottom: moderateScale(6),
    textAlign: "center",
  },
  courseCountContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  courseCountText: {
    fontSize: moderateScale(12),
    fontFamily: fontFamily.medium,
    color: "#6B7280",
    textAlign: "center",
    marginLeft: 8,
  },
});

export default SubjectCard;
