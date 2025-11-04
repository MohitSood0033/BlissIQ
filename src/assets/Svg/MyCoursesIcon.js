import React from "react";
import Svg, { Path } from "react-native-svg";

const MyCoursesIcon = (props) => {
  return (
    <Svg
      width="24"
      height="25"
      viewBox="0 0 24 25"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M4.6001 19.625C4.6001 18.9951 4.85032 18.391 5.29572 17.9456C5.74112 17.5002 6.34521 17.25 6.9751 17.25H19.8001M4.6001 19.625C4.6001 20.2549 4.85032 20.859 5.29572 21.3044C5.74112 21.7498 6.34521 22 6.9751 22H19.8001V3H6.9751C6.34521 3 5.74112 3.25022 5.29572 3.69562C4.85032 4.14102 4.6001 4.74511 4.6001 5.375V19.625Z"
        stroke="#F2994A"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default MyCoursesIcon;
