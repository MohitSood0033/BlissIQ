import React from "react";
import Svg, { Path } from "react-native-svg";

const TrophyIcon = ({ width = 24, height = 24, color = "black" }) => {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15 3V2H9V3H5V7C5 8.5913 5.63214 10.1174 6.75736 11.2426C7.88258 12.3679 9.4087 13 11 13V17H8V19H16V17H13V13C14.5913 13 16.1174 12.3679 17.2426 11.2426C18.3679 10.1174 19 8.5913 19 7V3H15ZM17 7C17 8.06087 16.5786 9.07828 15.8284 9.82843C15.0783 10.5786 14.0609 11 13 11V5H17V7ZM7 7V5H11V11C9.93913 11 8.92172 10.5786 8.17157 9.82843C7.42143 9.07828 7 8.06087 7 7ZM4 3H1V7H4V5H3V4H4V3ZM20 3H23V7H20V5H21V4H20V3Z"
        fill={color}
      />
    </Svg>
  );
};

export default TrophyIcon;
