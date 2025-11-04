import React from "react";
import Svg, { Path } from "react-native-svg";

const LowerGraph = (props) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none" {...props}>
    <Path
      d="M19 19H8C4.70017 19 3.05025 19 2.02513 17.9749C1 16.9497 1 15.2998 1 12V1"
      stroke="#4B5563"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Path
      d="M4 10H4.00898M6.9982 10H7.00718M9.99641 10H10.0054M12.9946 10H13.0036M15.9928 10H16.0018M18.991 10H19"
      stroke="#4B5563"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M4 5C4.67348 3.87847 5.58712 3 6.99282 3C12.9359 3 9.59545 15 15.9819 15C17.3976 15 18.3057 14.1157 19 13"
      stroke="#4B5563"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </Svg>
);

export default LowerGraph;
