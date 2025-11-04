import React from "react";
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { moderateScale } from "@utils/scaling";
import ProgressBar from "react-native-progress/Bar";
import { ButtonContainer } from "@components/atoms";

interface Course {
  id: number;
  course_id: number;
  master_course_id: number;
  course_name: string;
  course_desc: string;
  course_status: string;
  course_completion_percentage: number;
  first_name: string;
  last_name: string;
  shared_at: string;
  shared_by: number;
  slide_count: number;
  student_id: number;
  tags: string[];
  test_count: number;
}
interface Props {
  courses: Course[];
  width?: any;
  isHorizontal?: boolean;
  marginTop?: any;
  onPress?: any;
}

const ContinueLearningNewCard = ({
  courses,
  width = moderateScale(270),
  isHorizontal = true,
  marginTop,
  onPress,
}) => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
        horizontal={isHorizontal}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => onPress(item)}
            style={[styles.card, { width, marginTop }]}
          >
            <View style={styles.info}>
              <Text style={styles.courseTitle}>{item.course_name}</Text>
              {/* <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
                <Text style={styles.author}>{item.author}</Text>
                <View style={{ flexDirection: "row", justifyContent: "center" }}>
                  <UserMultiple width={24} height={24} />
                  <Text style={styles.author}>{item.students}</Text>
                </View>
              </View> */}

              {/* Progress Bar */}
              <View style={styles.progressContainer}>
                <ProgressBar
                  progress={item.course_completion_percentage / 100}
                  style={{ alignSelf: "stretch" }}
                  width={null}
                  height={2}
                  color={item.course_completion_percentage === 100 ? "green" : "#F2994A"} // Green if 100%
                  unfilledColor="#F3F4F6"
                  borderColor="#FFF"
                />
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginTop: 8,
                  alignItems: "center",
                }}
              >
                <Text style={styles.author}>
                  {item.first_name} {item.last_name}
                </Text>

                <Text style={styles.progressText}>
                  {Math.round(item?.course_completion_percentage)}% COMPLETED
                </Text>

                <Text style={styles.topics}>{item.topics} TOPICS</Text>
              </View>
              {/* <View style={styles.tagsContainer}>
                {item.tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View> */}
              {item?.buttonTitle && (
                <ButtonContainer
                  label={item?.buttonTitle}
                  style={{
                    backgroundColor: item?.color === "primary" ? "#382F8A" : "#FFF",
                    borderColor: item?.color === "primary" ? "#FFF" : "#382F8A",
                    borderWidth: item?.color === "primary" ? 0 : 1,
                    marginTop: 10,
                    height: moderateScale(44),
                    alignItems: "center",
                  }}
                  textStyle={{ color: item?.color === "primary" ? "#FFF" : "#382F8A" }}
                />
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: moderateScale(16),
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    width: moderateScale(267),
    borderColor: "#D9D9D9",
    borderWidth: 0.2,
  },
  image: {
    width: "100%",
    height: 140,
  },
  info: {
    padding: moderateScale(16),
  },
  author: {
    fontSize: 14,
    fontWeight: "400",
    color: "#6B7280",
    alignSelf: "center",
  },
  courseTitle: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 19,
  },
  progressContainer: {
    marginTop: 8,
    alignItems: "center",
  },
  progressText: {
    fontSize: 12,
    color: "#6B7280",
    alignSelf: "center",
  },
  topics: {
    fontSize: 12,
    color: "#888",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 16,
  },
  tag: {
    backgroundColor: "#FFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tagText: {
    fontSize: 12,
    color: "#374151",
    fontWeight: "400",
    lineHeight: 16,
  },
});

export default ContinueLearningNewCard;
