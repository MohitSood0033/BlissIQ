import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Pressable } from "react-native";
import { BarChart } from "react-native-svg-charts";
import { G, Rect, Text as SVGText, LinearGradient, Stop, Defs, Path } from "react-native-svg";
import { moderateScale } from "@utils/scaling";
import Star from "../../assets/Svg/Star"; // Import your Star SVG component

const data = [
  { date: "Aug 11", value: 1200 },
  { date: "Aug 12", value: 2043 },
  { date: "Aug 13", value: 1800 },
  { date: "Aug 14", value: 1500 },
  { date: "Aug 15", value: 700 },
  { date: "Aug 16", value: 1100 },
];

const { width } = Dimensions.get("window");
const chartWidth = width - 74; // accounting for padding

export default function CoinsChart() {
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const maxValue = Math.max(...data.map((item) => item.value));

  const CustomBars = ({ x, y, bandwidth, data }: any) => {
    const barWidth = chartWidth / data.length - 20;

    return data.map((item: any, index: number) => {
      const barHeight = y(0) - y(item.value);
      const isSelected = selectedBar === index;

      return (
        <G key={index}>
          {/* Cylindrical Bar with Gradient */}
          <G>
            <Defs>
              <LinearGradient id={`gradient-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#3A86FF" stopOpacity={1} />
                <Stop offset="100%" stopColor="#2563EB" stopOpacity={1} />
              </LinearGradient>
            </Defs>

            {/* Main bar body with rounded top and bottom */}
            <Rect
              x={x(index) + (bandwidth - barWidth) / 2}
              y={y(item.value)}
              rx={8}
              ry={8}
              width={barWidth}
              height={barHeight}
              fill={`url(#gradient-${index})`}
            />
          </G>

          {/* Touchable overlay for better interaction */}
          <Rect
            x={x(index) + (bandwidth - barWidth) / 2}
            y={y(item.value)}
            rx={8}
            ry={8}
            width={barWidth}
            height={barHeight}
            fill="transparent"
            onPress={() => setSelectedBar(index === selectedBar ? null : index)}
          />

          {/* Tooltip when selected - positioned at top of bar */}
          {isSelected && (
            <G>
              {/* Tooltip box */}
              <Rect
                x={x(index) + bandwidth / 2 - 45}
                y={y(item.value) - 50}
                width={80}
                height={40}
                rx={8}
                ry={8}
                fill="#1E3A8A"
              />

              {/* Star icon */}
              <G x={x(index) + bandwidth / 2 - 35} y={y(item.value) - 40}>
                <Star width={20} height={20} fill="white" />
              </G>

              {/* Value text */}
              <SVGText
                x={x(index) + bandwidth / 2 - 15}
                y={y(item.value) - 25}
                fill="white"
                fontSize="14"
                fontWeight="bold"
              >
                {" " + item.value}
              </SVGText>

              {/* Arrow pointing to bar */}
              <G x={x(index) + bandwidth / 2 - 7.5} y={y(item.value) - 10}>
                <Path
                  d="M8.08031 8.16313C7.68266 8.60902 6.98531 8.60902 6.58766 8.16313L0.819352 1.69502C0.244544 1.05048 0.702061 0.029446 1.56568 0.0294462L7.33398 0.0294469L13.1023 0.029446C13.9659 0.0294459 14.4234 1.05048 13.8486 1.69503L8.08031 8.16313Z"
                  fill="#303C58"
                />
              </G>
            </G>
          )}
        </G>
      );
    });
  };

  return (
    <View style={styles.container}>
      <BarChart
        style={{ height: moderateScale(100), marginTop: 10, width: chartWidth }}
        data={data}
        yAccessor={({ item }) => item.value}
        svg={{ fill: "transparent" }}
        contentInset={{ top: 50, bottom: 10 }}
        spacingInner={0.4}
        spacingOuter={0.4}
        gridMin={0}
      >
        <CustomBars />
      </BarChart>

      {/* X-axis Labels */}
      <View style={styles.labelsRow}>
        {data.map((item, index) => (
          <Text key={index} style={[styles.label, selectedBar === index && styles.activeLabel]}>
            {item.date}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  labelsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: "#374151",
  },
  activeLabel: {
    fontWeight: "700",
    color: "#111827",
  },
  // Styles for the points container (if needed elsewhere)
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  pointsText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
});
