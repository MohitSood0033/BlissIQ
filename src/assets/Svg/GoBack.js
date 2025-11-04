import React from "react";
import Svg, { Path } from "react-native-svg";

const GoBack = (props) => {
  return (
    <Svg
    width={26}
    height={26}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M15.708 7.456 9.75 13.415l5.958 5.958"
      stroke="#596379"
      strokeWidth={1.625}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
  );
};

export default GoBack;
