import Crown from "@assets/Svg/Crown";
import LeaderBoardDown from "@assets/Svg/LeaderBoardDown";
import Star from "@assets/Svg/Star";
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import FirstPlace from "@assets/Svg/FirstPlace";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import SecondPlace from "@assets/Svg/SecondPlace";
import ThirdPlace from "@assets/Svg/ThirdPlace";

interface PodiumProps {
  leaderBoard: {
    first_name: string | null;
    last_name: string | null;
    student_id: number;
    total_points: string;
    class?: string; // Add class to the interface
  }[];
  studentImages: { [studentId: string]: string };
}

const stylesByRank: any = {
  1: { size: 100, borderWidth: 4, color: "#FED523" },
  2: { size: 80, borderWidth: 3, color: "#8F6CFF" },
  3: { size: 80, borderWidth: 3, color: "#8F6CFF" },
};

const Podium: React.FC<PodiumProps> = ({ leaderBoard, studentImages }) => {
  const leaderboardData = Array.isArray(leaderBoard) ? leaderBoard : leaderBoard?.leaderBoard || [];
  if (leaderboardData.length === 0) {
    return <Text style={{ textAlign: "center", marginTop: 20 }}>No data available</Text>;
  }

  const sortedLeaderBoard = [...leaderboardData]
    .sort((a, b) => Number(b.total_points) - Number(a.total_points))
    .slice(0, 3);

  const podiumOrder = [sortedLeaderBoard[1], sortedLeaderBoard[0], sortedLeaderBoard[2]].filter(
    Boolean,
  );
  const renderPlaceIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <FirstPlace />;
      case 2:
        return <SecondPlace />;
      case 3:
        return <ThirdPlace />;
      default:
        return null;
    }
  };
  return (
    <View style={styles.podiumContainer}>
      {podiumOrder.map(
        ({ first_name, last_name, total_points, student_id, class: studentClass }, index) => {
          const rank = index === 0 ? 2 : index === 1 ? 1 : 3;
          const style = stylesByRank[rank] || stylesByRank[3];

          return (
            <View key={student_id} style={[styles.container, rank === 1 && styles.centerPodium]}>
              {rank === 1 && <Crown style={styles.crown} />}
              <View
                style={[
                  styles.imageContainer,
                  {
                    width: style.size,
                    height: style.size,
                    borderWidth: style.borderWidth,
                    borderColor: style.color,
                  },
                ]}
              >
                {studentImages[student_id] ? (
                  <Image source={{ uri: studentImages[student_id] }} style={styles.image} />
                ) : (
                  <View style={styles.placeholderImage}>
                    <Text style={styles.placeholderText}>
                      {first_name?.[0]}
                      {last_name?.[0]}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.name}>{first_name || "Unknown"}</Text>
              <Text style={styles.name}>{last_name || ""}</Text>
              <View style={{ marginTop: moderateScale(10), alignItems: "center" }}>
                <Text
                  style={{
                    color: "#828A9A",
                    fontSize: moderateScale(12),
                    fontWeight: "500",
                    fontFamily: fontFamily.medium,
                    lineHeight: moderateScale(16),
                    letterSpacing: moderateScale(0.024),
                  }}
                >
                  {studentClass ? `${studentClass}th` : ""}
                </Text>
                <Text
                  style={{
                    color: "#828A9A",
                    fontSize: moderateScale(12),
                    fontWeight: "500",
                    fontFamily: fontFamily.medium,
                    lineHeight: moderateScale(16),
                    letterSpacing: moderateScale(0.024),
                  }}
                >
                  {studentClass ? "standard" : ""}
                </Text>
              </View>
              <View style={styles.pointsContainer}>
                <Text style={styles.pointsText}>{total_points}</Text>
              </View>
              {/* <Text style={[styles.rank, { backgroundColor: style.color }]}>{rank}</Text> */}
              <View style={{ top: moderateScale(30) }}>{renderPlaceIcon(rank)}</View>
              <View
                style={{
                  position: "absolute",
                  bottom: moderateScale(-20), // Move it up by adjusting this value
                  alignSelf: "center",
                }}
              >
                <LeaderBoardDown />
              </View>
            </View>
          );
        },
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  podiumContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingVertical: moderateScale(16),
    marginVertical: moderateScale(20),
  },
  container: {
    alignItems: "center",
    width: moderateScale(120),
  },
  centerPodium: {
    marginBottom: moderateScale(20),
  },
  crown: {
    width: moderateScale(30),
    height: moderateScale(30),
    position: "absolute",
    top: moderateScale(-25),
  },
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: moderateScale(999),
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: moderateScale(999),
  },
  name: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    marginTop: moderateScale(2),
    textAlign: "center",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(5),
    bottom: moderateScale(20),
  },
  pointsText: {
    fontSize: moderateScale(18),
    color: "#3A86FF",
    top: moderateScale(40),
    fontFamily: fontFamily.bold,
    lineHeight: moderateScale(26),
  },
});

export default Podium;
