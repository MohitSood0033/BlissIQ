import React from "react";
import Svg, { G, Path } from "react-native-svg";

const DoneIcon = ({ width = 25, height = 24, color = "white" }) => {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 25 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <G id="icon/universal/done">
        <Path
          id="Vector 89"
          d="M9.5 10L12.5 13L20 5.5"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          id="Ellipse 8"
          d="M22 12C22 17.2467 17.7467 21.5 12.5 21.5C7.25329 21.5 3 17.2467 3 12C3 6.75329 7.25329 2.5 12.5 2.5"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );
};

export default DoneIcon;
