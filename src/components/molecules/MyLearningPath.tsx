import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import * as Progress from "react-native-progress";
import ArrowDown from "@assets/Svg/ArrowDown";
import ArrowRightIcon from "@assets/Svg/ArrowRightIcon";
import BookCourseSubtopic from "@assets/Svg/BookCourseSubtopic";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import Bulb from "@assets/Svg/Bulb";
import GreenTick from "@assets/Svg/GreenTick";

const { width } = Dimensions.get("window");
const SUB_CIRCLE_SIZE = moderateScale(35);
const PROGRESS_CIRCLE_SIZE = moderateScale(26);

const calculateProgress = (content) => {
  if (!content || content.length === 0) return 0;

  const slideGroups = content.filter((item) => item.type === "slide-group");
  const totalCompletedSlides = slideGroups.reduce(
    (sum, item) => sum + (item.completedSlides || 0),
    0,
  );
  const totalSlideCount = slideGroups.reduce((sum, item) => sum + (item.slideCount || 0), 0);

  return totalSlideCount > 0 ? totalCompletedSlides / totalSlideCount : 0;
};

// Function to check if all subtopics in a topic are completed
const areAllSubtopicsCompleted = (content) => {
  if (!content || content.length === 0) return false;

  // Check if every subtopic has status "complete"
  return content.every((subtopic) => subtopic.status === "complete");
};

const MyLearningPath = ({ curriculumData, onSubtopicPress, isEnrolled }) => {
  const [expandedTopicId, setExpandedTopicId] = useState(null);
  const [localCurriculum, setLocalCurriculum] = useState(curriculumData);

  const toggleSubtopics = (id: any) => {
    setExpandedTopicId((prevId) => (prevId === id ? null : id));
  };

  console.log("curric", curriculumData);

  useEffect(() => {
    setLocalCurriculum(curriculumData);
  }, [curriculumData]);

  return (
    <View style={styles.outerContainer}>
      <FlatList
        data={localCurriculum?.topics || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => {
          const topicProgress = calculateProgress(item.content); // Calculate topic progress
          const allSubtopicsCompleted = areAllSubtopicsCompleted(item.content); // Check if all subtopics are completed

          return (
            <View style={styles.topicWrapper}>
              <View style={styles.topicContainer}>
                <TouchableOpacity
                  style={[
                    styles.topicHeader,
                    { gap: 4 },
                    expandedTopicId === item.id && styles.expandedHeader,
                  ]}
                  onPress={() => toggleSubtopics(item.id)}
                >
                  <View
                    style={[styles.iconWrapper, expandedTopicId === item.id && styles.expandedIcon]}
                  >
                    {expandedTopicId === item.id ? <ArrowDown /> : <ArrowRightIcon />}
                  </View>
                  <Text
                    style={[styles.topicTitle, expandedTopicId === item.id && styles.expandedTitle]}
                  >
                    {item.name}
                  </Text>
                  {isEnrolled === true && (
                    <>
                      {/* Show green tick if all subtopics are completed */}
                      {allSubtopicsCompleted ? (
                        <GreenTick width={PROGRESS_CIRCLE_SIZE} height={PROGRESS_CIRCLE_SIZE} />
                      ) : (
                        <Progress.Circle
                          progress={topicProgress}
                          size={PROGRESS_CIRCLE_SIZE}
                          color="#51B209"
                          unfilledColor="#E9EBED"
                          borderWidth={1}
                          borderColor="#fff"
                          thickness={4}
                        />
                      )}
                    </>
                  )}
                </TouchableOpacity>

                {/* Subtopics Section */}
                {expandedTopicId === item.id && item?.content?.length > 0 && (
                  <View style={styles.subtopicsContainer}>
                    {item.content.map(
                      (sub: {
                        id: React.Key | null | undefined;
                        type: string;
                        name:
                          | string
                          | number
                          | boolean
                          | React.ReactElement<any, string | React.JSXElementConstructor<any>>
                          | Iterable<React.ReactNode>
                          | React.ReactPortal
                          | null
                          | undefined;
                        status: string;
                      }) => (
                        <TouchableOpacity
                          key={sub.id}
                          onPress={onSubtopicPress ? () => onSubtopicPress(sub.id) : null}
                          style={styles.subtopicButton}
                        >
                          <View style={[styles.subtopicRow, { gap: 8 }]}>
                            <View style={styles.subCircle}>
                              {sub.type === "test" ? (
                                <Bulb style={styles.iconInside} />
                              ) : (
                                <BookCourseSubtopic style={styles.iconInside} />
                              )}
                            </View>
                            <Text style={styles.subtopicTitle}>{sub.name}</Text>
                            {isEnrolled === true &&
                              (sub?.status === "complete" ? (
                                <GreenTick width={24} height={24} />
                              ) : (
                                <Progress.Circle
                                  progress={calculateProgress([sub])}
                                  size={PROGRESS_CIRCLE_SIZE}
                                  color="#51B209"
                                  unfilledColor="#E9EBED"
                                  borderWidth={1}
                                  borderColor="#fff"
                                  thickness={4}
                                />
                              ))}
                          </View>
                        </TouchableOpacity>
                      ),
                    )}
                  </View>
                )}
              </View>
              {index < curriculumData.topics.length - 1 && <View style={styles.divider} />}
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    borderRadius: moderateScale(16),
    borderWidth: 2,
    borderColor: "#E9EBED",
  },
  topicWrapper: {},
  topicContainer: {
    backgroundColor: "#FFF",
    borderRadius: moderateScale(16),
    overflow: "hidden",
  },
  topicHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: moderateScale(16),
    backgroundColor: "#FFF",
  },
  expandedHeader: {
    backgroundColor: "#FFF",
    borderBottomColor: "#E9EBED",
    borderBottomWidth: 2,
  },
  iconWrapper: {
    width: moderateScale(24),
    height: moderateScale(24),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  expandedIcon: {
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
  },
  topicTitle: {
    fontSize: moderateScale(14),
    color: "#303C58",
    flex: 1,
    fontFamily: fontFamily.bold,
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  expandedTitle: {
    fontSize: moderateScale(14),
    color: "#303C58",
    flex: 1,
    fontFamily: fontFamily.bold,
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  subtopicsContainer: {
    backgroundColor: "#FBFBFB",
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(16),
  },
  subtopicButton: {
    // marginBottom: moderateScale(8),
  },
  subtopicRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: moderateScale(12),
  },
  subCircle: {
    justifyContent: "center",
    alignItems: "center",
    marginLeft: moderateScale(30),
  },
  iconInside: {
    width: moderateScale(24),
    height: moderateScale(24),
  },
  subtopicTitle: {
    fontSize: moderateScale(14),
    color: "#596379",
    fontWeight: "500",
    flex: 1,
    fontFamily: fontFamily.medium,
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  divider: {
    height: 2,
    backgroundColor: "#E9EBED",
  },
});

export default MyLearningPath;
