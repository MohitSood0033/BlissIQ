import React from "react";
import Svg, { G, Path, Defs, LinearGradient, Stop } from "react-native-svg";

const SvgIcon = (props) => {
  return (
    <Svg width={31} height={39} viewBox="0 0 31 39" fill="none" {...props}>
      <G id="Layer1000">
        <Path
          d="M3.14293 25.4065C5.46562 26.3447 7.78831 27.283 10.111 28.2212C10.2439 30.5081 11.5122 32.054 14.2676 31.4156C16.8412 30.447 18.43 27.9064 20.0228 25.3196C19.9698 28.3611 19.286 30.9705 17.8677 33.0088C12.2901 41.0248 -0.975391 40.495 3.14293 25.4065Z"
          fill="url(#paint0_linear)"
        />
        <Path
          d="M9.9502 23.8881C8.16331 23.5362 6.46371 22.8293 4.92798 21.7238C9.44344 9.7979 17.7766 -2.13997 26.8595 0.326414C31.9224 2.51962 31.8564 8.40043 29.2602 12.0345C27.7148 14.675 25.7326 16.9529 23.4977 18.9039C23.4293 18.8243 22.6874 17.7339 22.7683 17.7802C25.3823 13.8736 25.1196 10.8685 23.3 9.54891C22.341 8.85341 20.8809 8.52569 19.3208 9.41873C15.9093 11.3224 13.1218 16.687 9.9502 23.8881Z"
          fill="url(#paint1_linear)"
        />
        <Defs>
          <LinearGradient
            id="paint0_linear"
            x1="-40.973"
            y1="-206.429"
            x2="-30.7306"
            y2="-214.147"
            gradientUnits="userSpaceOnUse"
          >
            <Stop stopColor="#04E4E4" />
            <Stop offset={1} stopColor="#05D3D3" />
          </LinearGradient>
          <LinearGradient
            id="paint1_linear"
            x1="4.92798"
            y1={0}
            x2="30.9999"
            y2={0}
            gradientUnits="userSpaceOnUse"
          >
            <Stop stopColor="#27C0C0" />
            <Stop offset={1} stopColor="#08E1EA" />
          </LinearGradient>
        </Defs>
      </G>
    </Svg>
  );
};

export default SvgIcon;
