import DownArrowIcon from "@assets/Svg/DownArrowIcon";
import UpArrowIcon from "@assets/Svg/UpArrowIcon";
import React, { useState } from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";

interface Topic {
  id: string;
  title: string;
  duration: string;
}

interface Section {
  id: string;
  title: string;
  topics: Topic[];
}

interface CourseCurriculumCardProps {
  curriculum?: Section[]; // Array of sections
}

const CourseCurriculumCard: React.FC<CourseCurriculumCardProps> = ({ curriculum }) => {
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id], // Toggle the state
    }));
  };

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 12 }}>Course Curriculum</Text>

      <FlatList
        data={curriculum?.topics} // Correctly accessing topics from API
        keyExtractor={(item) => item.id.toString()} // Ensure id is a string
        renderItem={({ item }) => {
          const isExpanded = expandedSections[item.id];

          return (
            <View
              style={{ marginBottom: 8, backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
            >
              {console.log("itemmmmm===>", item)}
              <TouchableOpacity
                onPress={() => toggleSection(item.id)}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: "600" }}>{item.name}</Text>
                {isExpanded ? (
                  <UpArrowIcon width={20} height={20} />
                ) : (
                  <DownArrowIcon width={20} height={20} />
                )}
              </TouchableOpacity>

              <Text style={{ fontSize: 12, color: "#6B7280", marginTop: 4 }}>
                {item.content ? item.content.length : 0} Topics
              </Text>

              {isExpanded && item.content && item.content.length > 0 && (
                <View style={{ marginTop: 10 }}>
                  {item.content.map((contentItem, index) => (
                    <View
                      key={index}
                      style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}
                    >
                      <Text style={{ fontSize: 14 }}>{contentItem.name}</Text>
                      <Text style={{ fontSize: 12, color: "#6B7280", marginLeft: 8 }}>
                        {contentItem.duration || "N/A"}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        }}
      />
    </View>
  );
};

export default CourseCurriculumCard;
