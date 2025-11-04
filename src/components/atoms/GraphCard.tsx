import UserMultiple from "@assets/Svg/UserMultiple";
import React from "react";
import { View, Text } from "react-native";
import ProgressBar from "react-native-progress/Bar";

interface GraphCardProps {
  first_name?: string;
  last_name?: string;
  students?: number;
  progress?: number;
  topics?: number;
}
const GraphCard: React.FC<GraphCardProps> = ({
  first_name,
  last_name,
  students,
  progress,
  topics,
}) => {
  return (
    <View style={{ marginTop: 24 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 14, fontWeight: "bold" }}>
          {first_name} {last_name}
        </Text>
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <UserMultiple width={24} height={24} />
          <Text style={{ fontSize: 14, fontWeight: "bold" }}>{students}</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <ProgressBar
          progress={progress}
          style={{ alignSelf: "stretch" }}
          width={null}
          height={2}
          color="#F2994A"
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
        <Text style={{ fontSize: 12, fontWeight: "600" }}>{Math.round(progress)}% COMPLETED</Text>
        <Text style={{ fontSize: 12, fontWeight: "600", color: "#555" }}>{10} TOPICS</Text>
      </View>
    </View>
  );
};

const styles = {
  author: { fontSize: 14, fontWeight: "bold" },
  progressContainer: { marginTop: 24 },
  progressText: { fontSize: 12, fontWeight: "600" },
  topics: { fontSize: 12, fontWeight: "600", color: "#555" },
};

export default GraphCard;
