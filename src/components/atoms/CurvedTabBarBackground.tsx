import React from "react";
import { View, Dimensions } from "react-native";
import Svg, { Path } from "react-native-svg";

const { width } = Dimensions.get("window");

const CustomTabBarBackground = () => {
  const tabBarHeight = 20;
  const curveRadius = 40;
  const curveDepth = 30;

  const centerX = width / 2;
  const left = centerX - curveRadius;
  const right = centerX + curveRadius;

  const totalHeight = tabBarHeight + curveDepth;
  const path = `
    M0,${curveDepth} 
    H${left}
    C${left + 10},${curveDepth} ${left + 10},0 ${centerX},0
    C${right - 10},0 ${right - 10},${curveDepth} ${right},${curveDepth}
    H${width}
    V${totalHeight}
    H0
    Z
  `;

  return (
    <View
      style={{
        position: "absolute",
        bottom: 45,
        width,
        height: totalHeight,
        zIndex: 0,
      }}
    >
      <Svg width={width} height={totalHeight}>
        <Path
          d={path}
          fill="#FFFFFF"
          stroke="rgba(113, 128, 137, 0.1)" // ✅ soft gray stroke
          strokeWidth={2} // ✅ thin line
        />
      </Svg>
    </View>
  );
};

export default CustomTabBarBackground;
