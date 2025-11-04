import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import Star from "@assets/Svg/Star";
import { moderateScale } from "@utils/scaling";

const WeeklyAttendance = ({ data }) => {
  if (!data || !Array.isArray(data)) return null; // prevent crash
  const [selected, setSelected] = useState(null);
  const maxPoints = Math.max(...data.map((d) => d.totalCoins)) || 1;

  return (
    <View style={styles.container}>
      {selected !== null && (
        <View
          style={[
            styles.tooltip,
            {
              left: `${(selected / (data.length - 1)) * 90 + 10}%`, // better centering
              transform: [{ translateX: -25 }],
              bottom: Math.min(120 + (data[selected].totalCoins / maxPoints) * 50, 160), // dynamic height cap
            },
          ]}
        >
          <Star width={20} height={20} />
          <Text style={styles.tooltipText}>{data[selected].totalCoins}</Text>
        </View>
      )}

      <View style={styles.barRow}>
        {data.map((item, index) => {
          const barHeight = Math.max((item.totalCoins / maxPoints) * 80, 10);
          const isActive = selected === index;
          return (
            <TouchableOpacity key={index} onPress={() => setSelected(index)} activeOpacity={0.8}>
              <View style={styles.barContainer}>
                <Animated.View
                  style={[styles.bar, { height: barHeight }, isActive && styles.activeBar]}
                />
                <Text style={styles.dateLabel}>
                  {new Date(item.date).toLocaleString("en-US", {
                    month: "short",
                  })}
                </Text>
                <Text style={styles.dayLabel}>{new Date(item.date).getDate()}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    padding: 20,
    // borderRadius: 20,
    // shadowColor: "#000",
    // shadowOpacity: 0.1,
    // shadowRadius: 5,
    // elevation: 4,
    alignItems: "center",
  },
  tooltip: {
    position: "absolute",
    backgroundColor: "#1F2633",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    zIndex: 10,
    minHeight: 28, // ensures enough height
    overflow: "visible", // 👈 important fix
  },

  tooltipText: {
    color: "#fff",
    marginLeft: 5,
    fontWeight: "600",
  },
  barRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    alignItems: "flex-end", // ensures bars start from same baseline
    marginTop: 50,
  },

  barContainer: {
    alignItems: "center",
  },
  bar: {
    width: moderateScale(35),
    borderRadius: 10,
    backgroundColor: "#E0E6F3",
  },
  activeBar: {
    backgroundColor: "#548CFF",
  },
  dateLabel: {
    fontSize: 12,
    color: "#707070",
    marginTop: 5,
  },
  dayLabel: {
    fontSize: 14,
    color: "#111",
    fontWeight: "600",
  },
});

export default WeeklyAttendance;
