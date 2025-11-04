import ScrollToTop from "@assets/Svg/ScrollToTop";
import { ButtonContainer } from "@components/atoms";
import EnrollModal from "@components/atoms/EnrollModal";
import ProgressBarCourse from "@components/atoms/ProgressBarCourse";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import MyLearningPath from "@components/molecules/MyLearningPath";
import fontFamily from "@constants/fontFamily";
import { useCustomQuery } from "@hooks/useMutationQuery";
import { HomeData } from "@models/HomeData";
import { HomeStackParamList } from "@navigations/MainStack";
import { NavigationProp, useFocusEffect, useNavigation } from "@react-navigation/native";
import { RootState } from "@redux/store";
import { moderateScale } from "@utils/scaling";
import axios from "axios";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  TextInput,
} from "react-native";
import { useSelector } from "react-redux";
import { blissIq } from "src/services/configureAxios";
import { jwtDecode } from "jwt-decode";
import apiConfig from "@utils/apiConfig";
import ReportIssueModal from "@components/atoms/ReportIssueModal";
import Star from "@assets/Svg/Star";
import RatingStar from "@assets/Svg/RatingStar";

const screenHeight = Dimensions.get("window").height;
const buttonHeight = moderateScale(64); // approximate total button + margin
const extraPadding = buttonHeight + moderateScale(40); // add a bit more

const ItemSeparatorComponent = (): React.JSX.Element => (
  <View style={{ height: moderateScale(20) }} />
);

const BASE_URL = `${apiConfig.BASE_URL}/api`;

// Review interface
interface Review {
  id?: string;
  comment: string;
  createdAt?: string;
  created_at?: string;
  rating: number;
  user: {
    id?: string;
    login_info?: {
      user_profile: {
        first_name: string;
        last_name: string;
      };
    };
    name?: string;
    email?: string;
  };
  isMyReview?: boolean; // Add this flag to identify user's own review
}

interface MyReview {
  id?: string;
  rating: number;
  comment: string;
  created_at?: string;
}

const LearningPart = ({ route }): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { course } = route.params || {};
  const [isExpanded, setIsExpanded] = useState(false);
  const [curriculumData, setCurriculumData] = useState([]);
  const maxLength = 100;
  const [selectedTab, setSelectedTab] = useState("content");
  const [loading, setLoading] = useState(true);
  const [contentData, setContentData] = useState([]);
  const { userData } = useSelector((state: RootState) => state.auth);
  const [coverImageUrl, setCoverImageUrl] = useState(null);
  const selectedCourse = useSelector((state: RootState) => state.course.selectedCourse);
  const [courseInfo, setCourseInfo] = useState(null);
  const [showReadMore, setShowReadMore] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [completionPercentage, setCompletionPercentage] = useState("");
  const [docodedData, setDecodedData] = useState();
  const [isRequesting, setIsRequesting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const { data: posts, isLoading, isError } = useCustomQuery<HomeData>("/products", "?limit=150");
  const courseData = course || selectedCourse;
  const masterCourseId = courseData?.master_course_id
    ? courseData?.master_course_id
    : courseData?.id;
  const insets = useSafeAreaInsets();
  const { height } = Dimensions.get("window");
  const bottomOffset = height < 700 ? moderateScale(32) : moderateScale(16);
  const extraPadding = buttonHeight + moderateScale(40) + insets.bottom;

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [myReview, setMyReview] = useState<MyReview | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  const handleBackPress = () => {
    navigation.goBack();
    return true;
  };
  const token = userData;
  const onTextLayout = useCallback((event) => {
    const { lines } = event.nativeEvent;
    setShowReadMore(lines.length > 4);
  }, []);
  useEffect(() => {
    if (!token) {
      console.warn("No token found, decoding skipped.");
      return;
    }

    try {
      const decodedToken = jwtDecode(token);
      console.log("Decoded Token:", decodedToken);
      setDecodedData(decodedToken);
    } catch (error) {
      console.error("Invalid Token", error);
    }
  }, [token]);

  useEffect(() => {
    fetchCourseData();
  }, [refreshKey]);

  // Fetch my review for the course
  const fetchMyReview = useCallback(async () => {
    try {
      const token = userData;
      const response = await blissIq.get(`/api/course-review/${masterCourseId}/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });

      console.log("My review response:", response?.data);

      if (response.data) {
        setMyReview(response.data);
        setReviewRating(response.data.rating || 0);
        setReviewComment(response.data.comment || "");
      } else {
        setMyReview(null);
        setReviewRating(0);
        setReviewComment("");
      }
    } catch (error) {
      console.error("❌ Error fetching my review:", error);
      setMyReview(null);
      setReviewRating(0);
      setReviewComment("");
    }
  }, [masterCourseId, userData]);

  // Fetch all reviews for the course
  // Fetch all reviews for the course
  const fetchAllReviews = useCallback(async () => {
    if (!masterCourseId) return;

    try {
      setReviewsLoading(true);
      const token = userData;

      const response = await blissIq.get(`/api/course-review/${masterCourseId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });

      console.log("All reviews response:", response?.data);

      if (response.data && Array.isArray(response.data.reviews)) {
        // Get current user info from token
        let currentUserFirstName = "";
        let currentUserLastName = "";

        try {
          const decodedToken = jwtDecode(token);
          console.log("Decoded token for user info:", decodedToken);

          // Extract user first name and last name from token
          // Adjust these based on your token structure
          currentUserFirstName = decodedToken.first_name || decodedToken.name || "";
          currentUserLastName = decodedToken.last_name || "";

          console.log(
            "Current user from token - First:",
            currentUserFirstName,
            "Last:",
            currentUserLastName,
          );
        } catch (error) {
          console.error("Error decoding token:", error);
        }

        // Mark user's own review by comparing first and last names
        const reviewsWithOwnership = response.data.reviews.map((review: Review) => {
          const reviewFirstName = review.user?.login_info?.user_profile?.first_name || "";
          const reviewLastName = review.user?.login_info?.user_profile?.last_name || "";

          console.log("Review user - First:", reviewFirstName, "Last:", reviewLastName);

          // Compare first name and last name to identify user's own review
          const isMyReview =
            reviewFirstName.toLowerCase() === currentUserFirstName.toLowerCase() &&
            reviewLastName.toLowerCase() === currentUserLastName.toLowerCase();

          console.log(
            "Is my review?",
            isMyReview,
            "Review:",
            `${reviewFirstName} ${reviewLastName}`,
            "Current:",
            `${currentUserFirstName} ${currentUserLastName}`,
          );

          return {
            ...review,
            isMyReview: isMyReview,
          };
        });

        setReviews(reviewsWithOwnership);
        setAverageRating(response.data.averageRating || 0);
        setTotalReviews(response.data.totalReviews || response.data.reviews.length);
      } else {
        // Fallback to empty array if no reviews found
        setReviews([]);
        setAverageRating(0);
        setTotalReviews(0);
      }
    } catch (error) {
      console.error("❌ Error fetching all reviews:", error);
      // Fallback to empty array
      setReviews([]);
      setAverageRating(0);
      setTotalReviews(0);
    } finally {
      setReviewsLoading(false);
    }
  }, [masterCourseId, userData]);

  // Submit or update review
  const submitReview = async () => {
    if (!masterCourseId || reviewRating === 0) {
      Alert.alert("Error", "Please select a rating");
      return;
    }

    try {
      setIsSubmittingReview(true);
      const token = userData;

      const payload = {
        courseId: parseInt(masterCourseId),
        rating: reviewRating,
        comment: reviewComment,
      };
      console.log("payload", payload, myReview);

      // Use the same POST API for both creating and updating reviews
      const response = await blissIq.post(`/api/create-course-review`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Review submitted:", response?.data);
      Alert.alert(
        "Success",
        myReview ? "Review updated successfully!" : "Review submitted successfully!",
      );

      // Refresh reviews
      await fetchMyReview();
      await fetchAllReviews();
      setShowReviewModal(false);
      setEditingReview(null);
    } catch (error) {
      console.error("❌ Error submitting review:", error);
      Alert.alert("Error", "Failed to submit review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Delete review
  const deleteReview = async () => {
    if (!myReview) return;

    try {
      setIsSubmittingReview(true);
      const token = userData;

      await blissIq.delete(`/api/course-review/${masterCourseId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      Alert.alert("Success", "Review deleted successfully!");

      // Reset review state
      setMyReview(null);
      setReviewRating(0);
      setReviewComment("");
      setEditingReview(null);

      // Refresh reviews
      await fetchAllReviews();
    } catch (error) {
      console.error("❌ Error deleting review:", error);
      Alert.alert("Error", "Failed to delete review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Start editing a review
  const startEditReview = (review: Review) => {
    setEditingReview(review);
    setReviewRating(review.rating);
    setReviewComment(review.comment);
    setShowReviewModal(true);
  };

  const fetchCourseData = useCallback(async () => {
    const courseId = masterCourseId; // Use master_course_id as fallback

    if (!courseId) {
      console.log("❌ No valid course ID found, skipping API calls.");
      return;
    }

    try {
      const token = userData;
      console.log("🟢 Fetching course data for ID:", courseId);

      // First fetch only the course info
      const infoResponse = await blissIq.get(`/api/fetch-course-info`, {
        params: { courseId },
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });

      console.log("Course info response:", infoResponse?.data?.rows);
      setCourseInfo(infoResponse?.data?.rows);

      // Only fetch completion percentage if user is enrolled
      if (infoResponse?.data?.rows?.is_enrolled) {
        console.log("courseIdMy==>", courseId);

        try {
          const completionResponse = await blissIq.get(`/api/get-course-completion-percentage`, {
            params: { courseId },
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            timeout: 10000,
          });

          console.log(
            "✅ Course completion percentage:",
            completionResponse?.data[0]?.course_completion_percentage,
          );
          setCompletionPercentage(completionResponse?.data[0]?.course_completion_percentage);
        } catch (err) {
          console.error("❌ Error fetching completion percentage:", err);
        }
      }
    } catch (error) {
      console.error("❌ Error fetching course data:", error.response?.status, error.message);
    }
  }, [masterCourseId, userData]);

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          setLoading(true);
          const token = userData;

          // Fetch curriculum data
          const curriculumResponse = await axios.get(`${BASE_URL}/get-student-sidebar-hierarchy`, {
            params: { courseId: masterCourseId, store: "store" },
            headers: { Authorization: `Bearer ${token}` },
          });

          console.log("curriculum data", curriculumResponse?.data);
          setCurriculumData(curriculumResponse.data);

          // Fetch cover image for the course
          const coverImageResponse = await blissIq.post(
            "/api/retrieve-cover-image",
            { courseId: masterCourseId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            },
          );

          if (coverImageResponse.data?.dataUrl) {
            setCoverImageUrl(coverImageResponse.data.dataUrl);
          }

          // Fetch reviews
          await fetchMyReview();
          await fetchAllReviews();
        } catch (err) {
          console.log("Error fetching data", err);
          // Handle error appropriately
        } finally {
          setLoading(false);
        }
      };

      if (masterCourseId && userData) {
        fetchData();
      }

      // Optional cleanup function
      return () => {
        // Cleanup if needed (e.g., cancel ongoing requests)
      };
    }, [masterCourseId, userData, fetchMyReview, fetchAllReviews]),
  );

  const getButtonLabel = () => {
    if (!courseInfo) return "Loading..."; // Fallback

    // When not enrolled
    if (courseInfo?.is_enrolled === false) {
      return courseInfo.visibility === "0" ? "Request Access" : "Enroll Course";
    }

    // When enrolled
    if (courseInfo?.is_enrolled === true) {
      // Check if course status is requested
      if (courseInfo?.course_status === "requested") {
        return "Requested";
      }

      // Check completion percentage for imported/accepted courses
      const percentage = parseFloat(completionPercentage) || 0;

      if (percentage > 0) {
        return "Continue Learning";
      } else {
        return "Start Learning";
      }
    }

    return "Enroll Course"; // Default fallback
  };

  const onPressRequestAccess = async () => {
    try {
      setIsRequesting(true);
      const token = userData;

      const response = await blissIq.post(
        `/api/request-course-access/${courseData?.id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      console.log("Access request response:", response);
      setCourseInfo((prev) => ({
        ...prev,
        is_enrolled: false,
        visibility: "0",
      }));
      Alert.alert("Success", "Access requested successfully");
    } catch (error) {
      console.error("Error requesting access:", error);
      Alert.alert("Error", "Failed to request access");
    } finally {
      setIsRequesting(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCourseData();
      const updateCompletionPercentage = async () => {
        const courseId = masterCourseId;

        if (!courseId) {
          console.log("❌ No valid course ID found, skipping update API call.");
          return;
        }

        try {
          const token = userData;
          console.log("🔄 Updating course completion for ID:", courseId);

          const response = await blissIq.post(
            `/api/update-course-completion-percentage`,
            { masterCourseId: courseId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              timeout: 10000,
            },
          );

          console.log("✅ Course completion updated:", response?.data);
        } catch (error) {
          console.error(
            "❌ Error updating course completion:",
            error.response?.status,
            error.message,
          );
        }
      };

      updateCompletionPercentage();
    }, [masterCourseId, userData]),
  );

  // Render star rating
  const renderStars = (rating: number, size: number = 16, onPress?: (rating: number) => void) => {
    console.log("reating", rating);

    return (
      <View style={{ flexDirection: "row" }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => onPress && onPress(star)}
            disabled={!onPress}
            style={{ marginRight: moderateScale(2) }}
          >
            <RatingStar
              fill={star <= rating ? "#FFD700" : "#E5E7EB"}
              width={moderateScale(size)}
              height={moderateScale(size)}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  // Render review item
  const renderReviewItem = ({ item }: { item: Review }) => {
    // Handle both createdAt and created_at date fields
    const reviewDate = item.createdAt || item.created_at;

    console.log(
      "Review item rating:",
      item.rating,
      "for user:",
      item.user?.login_info?.user_profile?.first_name,
      "isMyReview:",
      item.isMyReview,
    );

    return (
      <View
        style={[
          styles.reviewItem,
          item.isMyReview && styles.myReviewItem, // Highlight user's own review
        ]}
      >
        <View style={styles.reviewHeader}>
          <View style={styles.reviewUserInfo}>
            <View style={[styles.userAvatar, item.isMyReview && styles.myReviewAvatar]}>
              <Text style={styles.userAvatarText}>
                {item.user?.login_info?.user_profile?.first_name?.[0]?.toUpperCase() || "U"}
              </Text>
            </View>
            <View>
              <Text style={styles.userName}>
                {item.user?.login_info?.user_profile?.first_name || "Anonymous"}{" "}
                {item.user?.login_info?.user_profile?.last_name || ""}
                {item.isMyReview && " (You)"}
              </Text>
              {renderStars(item.rating)}
            </View>
          </View>
          <View style={styles.reviewHeaderRight}>
            <Text style={styles.reviewDate}>
              {reviewDate ? new Date(reviewDate).toLocaleDateString() : "Unknown date"}
            </Text>
            {item.isMyReview && (
              <TouchableOpacity style={styles.editButton} onPress={() => startEditReview(item)}>
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        <Text style={styles.reviewComment}>{item.comment}</Text>
      </View>
    );
  };

  // Render review modal
  const renderReviewModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>
          {editingReview ? "Edit Your Review" : "Write a Review"}
        </Text>

        <Text style={styles.modalSubtitle}>How would you rate this course?</Text>

        <View style={styles.ratingContainer}>{renderStars(reviewRating, 32, setReviewRating)}</View>

        <Text style={styles.modalSubtitle}>Your comments</Text>
        <ScrollView style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            value={reviewComment}
            onChangeText={setReviewComment}
            placeholder="Share your experience with this course..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </ScrollView>

        <View style={styles.modalButtons}>
          {/* {editingReview && (
            <TouchableOpacity
              style={[styles.modalButton, styles.deleteButton]}
              onPress={deleteReview}
              disabled={isSubmittingReview}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          )} */}
          <TouchableOpacity
            style={[styles.modalButton, styles.cancelButton]}
            onPress={() => {
              setShowReviewModal(false);
              setEditingReview(null);
            }}
            disabled={isSubmittingReview}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.modalButton,
              styles.submitButton,
              reviewRating === 0 && styles.disabledButton,
            ]}
            onPress={submitReview}
            disabled={isSubmittingReview || reviewRating === 0}
          >
            {isSubmittingReview ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.submitButtonText}>{editingReview ? "Update" : "Submit"}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  // Render reviews tab content
  const renderReviewsContent = () => {
    if (reviewsLoading) {
      return (
        <View style={styles.reviewsLoadingContainer}>
          <ActivityIndicator size="small" color="#3A86FF" />
          <Text style={styles.loadingText}>Loading reviews...</Text>
        </View>
      );
    }

    return (
      <View style={styles.reviewsContainer}>
        {/* Average Rating Summary */}
        <View style={styles.ratingSummary}>
          <View style={styles.ratingOverview}>
            <Text style={styles.averageRating}>{averageRating.toFixed(1)}</Text>
            <View style={styles.starsContainer}>
              {renderStars(Math.round(Number(averageRating)))}
            </View>
            <Text style={styles.totalReviews}>{totalReviews} reviews</Text>
          </View>

          {/* Add Review Button */}
          {!myReview && (
            <TouchableOpacity
              style={styles.addReviewButton}
              onPress={() => {
                setEditingReview(null);
                setReviewRating(0);
                setReviewComment("");
                setShowReviewModal(true);
              }}
            >
              <Text style={styles.addReviewButtonText}>Write a Review</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Reviews List */}
        {reviews.length > 0 ? (
          <FlatList
            data={reviews}
            renderItem={renderReviewItem}
            keyExtractor={(item, index) => item.id || `review-${index}`}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.reviewSeparator} />}
          />
        ) : (
          <View style={styles.noReviewsContainer}>
            <Text style={styles.noReviewsText}>No reviews yet</Text>
            <Text style={styles.noReviewsSubText}>Be the first to review this course!</Text>
            <TouchableOpacity
              style={styles.addReviewButton}
              onPress={() => {
                setEditingReview(null);
                setReviewRating(0);
                setReviewComment("");
                setShowReviewModal(true);
              }}
            >
              <Text style={styles.addReviewButtonText}>Write a Review</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  // Render tab content based on selection
  const renderTabContent = () => {
    switch (selectedTab) {
      case "reviews":
        return renderReviewsContent();
      case "content":
      default:
        return (
          <View style={styles.contentContainer}>
            <MyLearningPath
              onSubtopicPress={
                courseInfo?.is_enrolled === true &&
                (courseInfo?.course_status === "imported" ||
                  courseInfo?.course_status === "accepted")
                  ? onSubtopicPress
                  : null
              }
              curriculumData={curriculumData}
              isEnrolled={courseInfo?.is_enrolled}
              isAccessGranted={
                courseInfo?.course_status === "imported" || courseInfo?.course_status === "accepted"
              }
            />
          </View>
        );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
    navigation.navigate("MyLearning");
  };

  const onPressButton = () => {
    navigation.navigate("StartCourse", {
      curriculumData,
      continueCourse: "buttonPress",
      masterCourseId: masterCourseId,
      studentId: docodedData?.id,
    });
  };
  const toggleReadMore = () => {
    setIsExpanded(!isExpanded);
  };
  const onSubtopicPress = (subTopicId) => {
    // Only allow navigation if course status is imported or accepted
    if (courseInfo?.course_status !== "imported" && courseInfo?.course_status !== "accepted") {
      Alert.alert("Access Pending", "Your course access request is still being processed");
      return;
    }

    if (!subTopicId) {
      console.warn("Subtopic ID is missing!");
      return;
    }

    navigation.navigate("StartCourse", {
      curriculumData,
      subTopicId,
      masterCourseId,
      onGoBack: () => {
        // This will trigger when we return from StartCourse
        setRefreshKey((prev) => prev + 1);
        fetchCourseData();
      },
    });
  };
  const MAX_LENGTH = 50;
  const onPressEnroll = async () => {
    try {
      setIsRequesting(true);
      const token = userData;

      const response = await blissIq.post(
        `/api/request-course/${courseData?.id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json, text/plain, */*",
          },
        },
      );

      console.log("Enroll response:", response);
      await fetchCourseData(); // Refresh data
      setModalVisible(true);
    } catch (error) {
      console.error("❌ Error enrolling:", error.response?.status, error.message);
      Alert.alert("Error", "Failed to enroll in course");
    } finally {
      setIsRequesting(false);
    }
  };
  const onSubmitReport = async ({ type, severity, message }) => {
    try {
      if (!masterCourseId) {
        Alert.alert("Error", "No courseId found");
        return;
      }

      const token = userData;
      const payload = {
        courseId: masterCourseId,
        type,
        severity,
        message,
        platform: "MOBILE",
        bugImage: {},
      };

      console.log("📤 Sending feedback:", payload);

      const res = await blissIq.post("/api/user-feedback", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("submitted", res?.data);

      Alert.alert("Success", "Your feedback has been submitted!");
    } catch (error) {
      console.error("❌ Feedback error:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to submit feedback. Try again later.");
    }
  };
  const onPressReport = () => setShowReportModal(true);

  return (
    <View style={{ flex: 1, backgroundColor: "#FFF" }}>
      {/* Fixed Header with Safe Area */}
      <View
        style={{
          paddingTop: insets.top, // This ensures space for status bar
          backgroundColor: "#FFF",
          zIndex: 10,
        }}
      >
        {courseInfo?.is_enrolled === false && (
          <View style={{ position: "relative" }}>
            {coverImageUrl && (
              <Image
                source={{ uri: coverImageUrl }}
                style={[
                  styles.coverImage,
                  {
                    height: moderateScale(220),
                    marginTop: Platform.select({ ios: 0, android: 0 }),
                  },
                ]}
                resizeMode="contain"
              />
            )}
            <View
              style={{
                position: "absolute",
                top: Platform.select({ ios: 10, android: 10 }),
                left: 10,
                right: 10,
              }}
            >
              <LearningPartHeader
                onPressBack={handleBackPress}
                onPressReport={onPressReport}
                reportIcon={true}
              />
            </View>
          </View>
        )}

        {courseInfo?.is_enrolled === true && (
          <View
            style={{
              padding: moderateScale(16),
              paddingBottom: moderateScale(16),
              paddingTop: Platform.select({ ios: 10, android: 16 }),
            }}
          >
            <View style={{ marginTop: moderateScale(0) }}>
              <LearningPartHeader
                onPressBack={handleBackPress}
                onPressReport={onPressReport}
                reportIcon={true}
              />
            </View>
            <Text
              style={{
                fontSize: moderateScale(24),
                color: "#303C58",
                fontFamily: fontFamily.bold,
                lineHeight: moderateScale(32),
                paddingTop: moderateScale(16),
              }}
            >
              {courseData?.course_name}
            </Text>
            <ProgressBarCourse percentage={completionPercentage} />
          </View>
        )}
      </View>

      {/* Tabs */}
      {courseInfo?.is_enrolled === true && (
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "content" && styles.activeTab]}
            onPress={() => setSelectedTab("content")}
          >
            <Text style={[styles.tabText, selectedTab === "content" && styles.activeText]}>
              Curriculum
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "reviews" && styles.activeTab]}
            onPress={() => setSelectedTab("reviews")}
          >
            <Text style={[styles.tabText, selectedTab === "reviews" && styles.activeText]}>
              Reviews
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Scrollable Content */}
      <ScrollView
        ref={scrollRef}
        onScroll={(event) => {
          const offsetY = event.nativeEvent.contentOffset.y;
          setShowScrollTop(offsetY > 50);
        }}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingBottom: extraPadding,
          paddingTop: Platform.select({ ios: 0, android: 0 }), // Remove top padding since header is fixed
        }}
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {courseInfo?.is_enrolled === false && (
          <View style={{ paddingHorizontal: moderateScale(16) }}>
            <Text
              style={{
                fontSize: moderateScale(18),
                color: "#303C58",
                fontFamily: fontFamily.bold,
                fontWeight: "700",
                marginTop: Platform.select({ ios: 10, android: 8 }),
              }}
            >
              {courseData?.course_name}
            </Text>
            <Text
              style={{
                fontSize: moderateScale(14),
                color: "#828A9A",
                fontFamily: fontFamily.medium,
                fontWeight: "700",
                marginTop: 8,
              }}
            >
              {courseData?.slide_count} Lessons
            </Text>
            <View style={{ marginTop: moderateScale(16) }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text
                  style={{
                    color: "#303C58",
                    fontFamily: fontFamily.bold,
                    fontSize: moderateScale(16),
                  }}
                >
                  About course
                </Text>
              </View>

              {/* Course description with read more/less */}
              <Text
                style={{
                  color: "#596379",
                  fontFamily: fontFamily.medium,
                  fontSize: moderateScale(14),
                  lineHeight: moderateScale(20),
                }}
                numberOfLines={isExpanded ? undefined : 4}
                onTextLayout={onTextLayout}
              >
                {courseData?.course_desc}
              </Text>

              {showReadMore && (
                <TouchableOpacity onPress={toggleReadMore}>
                  <Text
                    style={{
                      color: "#3A86FF",
                      fontFamily: fontFamily.medium,
                      fontSize: moderateScale(14),
                      marginTop: moderateScale(4),
                    }}
                  >
                    {isExpanded ? "Read less" : "Read more"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {courseInfo?.is_enrolled === true ? (
          renderTabContent()
        ) : (
          <View style={styles.contentContainer}>
            <Text style={{ color: "black", fontFamily: fontFamily.bold, fontSize: 16 }}>
              Curriculum
            </Text>
            {/* Default content for unenrolled users */}
            <MyLearningPath
              onSubtopicPress={null} // Disable subtopic presses for unenrolled users
              curriculumData={curriculumData}
              isEnrolled={false}
              isAccessGranted={false}
            />
          </View>
        )}
      </ScrollView>

      {/* Bottom Button */}
      <View
        style={{
          paddingHorizontal: moderateScale(16),
          paddingBottom: insets.bottom > 0 ? insets.bottom + moderateScale(16) : moderateScale(16),
        }}
      >
        <ButtonContainer
          label={getButtonLabel()}
          style={{
            width: "100%",
            alignSelf: "center",
            backgroundColor: "#3A86FF",
            borderRadius: moderateScale(16),
            position: "absolute",
            bottom: insets.bottom > 0 ? insets.bottom + bottomOffset : bottomOffset,
            paddingHorizontal: moderateScale(24),
            paddingVertical: moderateScale(14),
            borderColor: "#0063FF",
            borderWidth: 0.1,
            borderBottomWidth: 3,
            borderBottomColor: "#0063FF",
          }}
          textStyle={{
            fontFamily: fontFamily.medium,
            color: "#FFF",
            fontSize: moderateScale(14),
            lineHeight: moderateScale(20),
            fontWeight: "500",
            letterSpacing: moderateScale(0.028),
          }}
          isLoading={isRequesting}
          disabled={isRequesting}
          onPress={() => {
            if (isRequesting) return;

            if (!courseInfo?.is_enrolled) {
              if (courseInfo.visibility === "0") {
                onPressRequestAccess();
              } else {
                onPressEnroll();
              }
            } else {
              // Allow access for both imported and accepted statuses
              if (
                courseInfo?.course_status === "imported" ||
                courseInfo?.course_status === "accepted"
              ) {
                onPressButton();
              } else if (courseInfo?.course_status === "requested") {
                // Already handled by disabled state, but just in case
                Alert.alert("Request Pending", "Your course request is being processed");
              } else {
                Alert.alert("Access Denied", "Your course request was not approved");
              }
            }
          }}
        />
      </View>

      {/* Back to Top Button */}
      {showScrollTop && (
        <TouchableOpacity
          onPress={() => {
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
          style={[
            styles.backToTopButton,
            {
              bottom: insets.bottom > 0 ? insets.bottom + moderateScale(100) : moderateScale(100),
            },
          ]}
        >
          <ScrollToTop />
        </TouchableOpacity>
      )}

      <EnrollModal
        visible={isModalVisible}
        onClose={() => {
          setModalVisible(false);
          fetchCourseData();
        }}
      />
      <ReportIssueModal
        visible={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSubmit={onSubmitReport}
      />

      {/* Review Modal */}
      {showReviewModal && renderReviewModal()}
    </View>
  );
};

export default LearningPart;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#E9EBED",
    backgroundColor: "#FFF",
    paddingHorizontal: moderateScale(16),
  },
  tab: {
    paddingVertical: moderateScale(16),
    marginRight: moderateScale(32),
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: {
    fontSize: moderateScale(14),
    color: "#828A9A",
    fontFamily: fontFamily.semiBold,
  },
  activeTab: {
    borderBottomColor: "#3A86FF",
  },
  activeText: {
    fontSize: moderateScale(14),
    color: "#3A86FF",
    fontFamily: fontFamily.semiBold,
  },
  indicatorContainer: { height: 5, flexDirection: "row" },
  indicator: { height: 3, width: 100, backgroundColor: "#e99575", borderRadius: 10 },
  aboutIndicator: { marginLeft: 100 },
  contentContainer: { padding: moderateScale(16), paddingTop: moderateScale(8) },
  contentText: { fontSize: 16, color: "#333", lineHeight: 22 },
  button: {
    backgroundColor: "#e99575",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: { fontSize: 16, color: "#fff", fontWeight: "bold" },
  coverImage: {
    width: "100%",
    height: moderateScale(264),
    borderRadius: 12,
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  backToTopButton: {
    position: "absolute",
    bottom: moderateScale(100),
    right: moderateScale(24),
    backgroundColor: "#FFF", // Use pure white for contrast
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000", // Stronger shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10, // For Android
    zIndex: 999, // Ensure it's on top
    // borderWidth: 1,
  },
  // Reviews Styles
  reviewsContainer: {
    padding: moderateScale(16),
  },
  reviewsLoadingContainer: {
    padding: moderateScale(40),
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: moderateScale(8),
    color: "#828A9A",
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
  },
  ratingSummary: {
    backgroundColor: "#F8F9FF",
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: moderateScale(16),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingOverview: {
    alignItems: "center",
    flex: 1,
  },
  averageRating: {
    fontSize: moderateScale(32),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    marginBottom: moderateScale(4),
  },
  starsContainer: {
    marginBottom: moderateScale(8),
  },
  totalReviews: {
    fontSize: moderateScale(14),
    color: "#828A9A",
    fontFamily: fontFamily.medium,
  },
  reviewItem: {
    backgroundColor: "#FFF",
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  myReviewItem: {
    backgroundColor: "#F0F8FF",
    borderColor: "#3A86FF",
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: moderateScale(12),
  },
  reviewUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  userAvatar: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "#3A86FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: moderateScale(12),
  },
  myReviewAvatar: {
    backgroundColor: "#1E40AF",
  },
  userAvatarText: {
    color: "#FFF",
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(16),
  },
  userName: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    marginBottom: moderateScale(4),
  },
  reviewHeaderRight: {
    alignItems: "flex-end",
  },
  reviewDate: {
    fontSize: moderateScale(12),
    color: "#828A9A",
    fontFamily: fontFamily.medium,
    marginBottom: moderateScale(4),
  },
  editButton: {
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    backgroundColor: "#3A86FF",
    borderRadius: moderateScale(4),
  },
  editButtonText: {
    color: "#FFF",
    fontSize: moderateScale(10),
    fontFamily: fontFamily.medium,
  },
  reviewComment: {
    fontSize: moderateScale(14),
    color: "#596379",
    fontFamily: fontFamily.regular,
    lineHeight: moderateScale(20),
  },
  reviewSeparator: {
    height: moderateScale(12),
  },
  noReviewsContainer: {
    padding: moderateScale(40),
    alignItems: "center",
    justifyContent: "center",
  },
  noReviewsText: {
    fontSize: moderateScale(16),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    marginBottom: moderateScale(8),
  },
  noReviewsSubText: {
    fontSize: moderateScale(14),
    color: "#828A9A",
    fontFamily: fontFamily.medium,
    textAlign: "center",
    marginBottom: moderateScale(16),
  },
  // Review Modal Styles
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    padding: moderateScale(16),
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    width: "100%",
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: moderateScale(18),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    marginBottom: moderateScale(8),
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    color: "#596379",
    marginBottom: moderateScale(8),
    marginTop: moderateScale(16),
  },
  ratingContainer: {
    alignItems: "center",
    marginVertical: moderateScale(16),
  },
  commentInputContainer: {
    maxHeight: moderateScale(120),
    marginBottom: moderateScale(20),
  },
  commentInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: moderateScale(8),
    padding: moderateScale(12),
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    minHeight: moderateScale(100),
    textAlignVertical: "top",
    color: "black",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: moderateScale(8),
  },
  modalButton: {
    flex: 1,
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  cancelButtonText: {
    color: "#374151",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
  },
  submitButton: {
    backgroundColor: "#3A86FF",
  },
  disabledButton: {
    backgroundColor: "#9CA3AF",
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
  },
  deleteButton: {
    backgroundColor: "#EF4444",
    flex: 0.8,
  },
  deleteButtonText: {
    color: "#FFF",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
  },
  addReviewButton: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(10),
    backgroundColor: "#3A86FF",
    borderRadius: moderateScale(8),
    marginLeft: moderateScale(16),
  },
  addReviewButtonText: {
    color: "#FFF",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
  },
});
