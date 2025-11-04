import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import ProgressBar from "react-native-progress/Bar";
import { moderateScale } from "@utils/scaling";
import imagePath from "@constants/imagePath";
import { blissIq } from "src/services/configureAxios";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import fontFamily from "@constants/fontFamily";

// Constants
const progressColors = ["#EC8B67", "#9374E9", "#4BA5E2", "#50C878"];

// Interfaces
interface Course {
  id: number;
  course_name: string;
  course_completion_percentage?: number;
  first_name?: string;
  last_name?: string;
  slide_count?: number;
  test_count?: number;
  master_course_id?: number;
  total_completed_slides?: number;
  total_finished_questions?: number;
  total_questions_in_course_tests?: number;
  creator_name?: string;
  classes?: {
    class_name: string | number;
  };
}

interface Props {
  courses: Course[];
  onPress?: (course: Course) => void;
  showProgressBar: boolean;
}

const MyLearningCard: React.FC<Props> = ({ courses, onPress, showProgressBar }) => {
  const [coverImages, setCoverImages] = useState<{ [key: number]: string }>({});
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;

  useEffect(() => {
    const fetchCoverImages = async () => {
      try {
        const coverImageData: { [key: number]: string } = {};

        const requests = courses.map(async (course) => {
          try {
            const courseId = course.master_course_id || course.id;
            const response = await blissIq.post(
              "/api/retrieve-cover-image",
              { courseId },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              },
            );

            if (response.data?.dataUrl) {
              coverImageData[course.id] = response.data.dataUrl;
            }
          } catch (error) {
            console.error(`Error fetching cover image for course ${course.id}:`, error);
          }
        });

        await Promise.all(requests);
        setCoverImages(coverImageData);
      } catch (error) {
        console.error("Error fetching cover images:", error);
      }
    };

    fetchCoverImages();
  }, [courses, token]);

  const getProgressColor = (progress: number) => {
    if (progress === 0) return "#808080";
    if (progress > 70 && progress < 80) return "#51B209";
    if (progress < 80) return "#F19335";
    return "#51B209";
  };

  // Render each course item
  const renderCourse = ({ item, index }: { item: Course; index: number }) => {
    const totalLessons = (item?.slide_count || 0) + (item?.test_count || 0);

    // Calculate progress only if showProgressBar is true
    let progress = 0;
    if (showProgressBar && item.slide_count && item.total_completed_slides !== undefined) {
      progress = Math.round(
        ((item.total_completed_slides + (item.total_finished_questions || 0) * 5) /
          (item.slide_count + (item.total_questions_in_course_tests || 0) * 5)) *
        100 || 0,
      );
    }

    const progressBarColor = progressColors[index % progressColors.length];
    const coverImage =
      coverImages[item.id] && coverImages[item.id].startsWith("http")
        ? { uri: coverImages[item.id] }
        : imagePath.icHome1;

    return (
      <View>
        <TouchableOpacity onPress={() => onPress?.(item)} style={[styles.card, { gap: 16 }]}>
          <Image source={coverImage} style={styles.image} />
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>{item?.course_name}</Text>
            </View>

            {/* Show class name for store courses */}
            {!showProgressBar && item.classes && (
              <Text style={styles.classText}>Class: {item.classes.class_name}</Text>
            )}

            {/* Show creator name for store courses */}
            {!showProgressBar && item.creator_name && (
              <Text style={styles.creatorText}>By: {item.creator_name}</Text>
            )}

            {/* Progress section - only show for student courses */}
            {showProgressBar && (
              <>
                <View style={styles.progressContainer}>
                  <Text style={styles.progressText}>
                    <Text style={styles.bold}>{item.total_completed_slides}</Text>/
                    {item.slide_count}
                  </Text>
                  <Text style={styles.progressText}>{progress}%</Text>
                </View>

                <View style={styles.progressBarWrapper}>
                  <ProgressBar
                    progress={progress / 100}
                    color="transparent"
                    unfilledColor="#E9EBED"
                    borderWidth={0}
                    style={styles.progressBar}
                    width={null}
                  />
                  {progress > 0 && (
                    <>
                      <View
                        style={[
                          styles.customYellowBar,
                          {
                            width: `${progress}%`,
                            backgroundColor: getProgressColor(progress),
                          },
                        ]}
                      />
                      <View
                        style={[
                          styles.overlayLine,
                          {
                            left: 4,
                            right: `${100 - progress * 100 + 4}%`,
                          },
                        ]}
                      />
                    </>
                  )}
                </View>
              </>
            )}
          </View>
        </TouchableOpacity>
        <View style={styles.separator} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCourse}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: moderateScale(16),
    alignItems: "center",
  },
  image: {
    width: moderateScale(90),
    height: moderateScale(90),
    borderRadius: moderateScale(12),
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 14,
    color: "#303C58",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
    fontFamily: fontFamily.bold,
    overflow: "hidden",
  },
  classText: {
    fontSize: 12,
    color: "#596379",
    marginTop: 4,
    fontFamily: fontFamily.medium,
  },
  creatorText: {
    fontSize: 12,
    color: "#596379",
    marginTop: 2,
    fontFamily: fontFamily.medium,
  },
  progressContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 8,
  },
  progressText: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: moderateScale(16),
    letterSpacing: moderateScale(0.024),
    color: "#596379",
    fontFamily: fontFamily.medium,
  },
  bold: {
    lineHeight: moderateScale(16),
    letterSpacing: moderateScale(0.024),
    color: "#303C58",
    fontFamily: fontFamily.bold,
    fontSize: 12,
  },
  progressBarWrapper: {
    position: "relative",
    height: 6,
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: "#E9EBED",
    alignSelf: "stretch",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#E9EBED",
    borderWidth: 0,
    borderRadius: 6,
  },
  overlayLine: {
    position: "absolute",
    top: 1,
    bottom: 2,
    height: 2,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 6,
  },
  customYellowBar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#FEC601",
    borderRadius: 6,
  },
  separator: {
    height: 2,
    alignSelf: "stretch",
    backgroundColor: "#E5E7EB",
  },
});

export default MyLearningCard;