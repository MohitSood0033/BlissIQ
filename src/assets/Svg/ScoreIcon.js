import React from "react";
import Svg, { Path } from "react-native-svg";

const ScoreIcon = (props) => (
  <Svg
    width={20}
    height={21}
    viewBox="0 0 20 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M19 19.5H8C4.70017 19.5 3.05025 19.5 2.02513 18.4749C1 17.4497 1 15.7998 1 12.5V1.5"
      stroke="#F2994A"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <Path
      d="M4 10.5H4.00898M6.9982 10.5H7.00718M9.99641 10.5H10.0054M12.9946 10.5H13.0036M15.9928 10.5H16.0018M18.991 10.5H19"
      stroke="#F2994A"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M4 5.5C4.67348 4.37847 5.58712 3.5 6.99282 3.5C12.9359 3.5 9.59545 15.5 15.9819 15.5C17.3976 15.5 18.3057 14.6157 19 13.5"
      stroke="#F2994A"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </Svg>
);

export default ScoreIcon;
