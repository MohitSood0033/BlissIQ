import React from "react";
import Svg, { G, Rect, Path } from "react-native-svg";

const TickIcon = ({ width = 16, height = 16, fill }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 16 16" fill="none">
      <G id="tick">
        <Rect width="16" height="16" rx="8" fill={fill} />
        <Path
          d="M4.6665 8.1269L7.11095 10.5713L11.9998 5.33325"
          stroke="white"
          strokeWidth="1.04762"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );
};

export default TickIcon;
