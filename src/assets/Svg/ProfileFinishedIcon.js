import * as React from "react"
import Svg, {
  SvgProps,
  G,
  Rect,
  Path,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg"
/* SVGR has dropped some elements not supported by react-native-svg: filter */

const ProfileFinishedIcon = (props: SvgProps) => (
  <Svg
    width={36}
    height={36}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G filter="url(#a)">
      <Rect width={36} height={36} rx={16} fill="url(#b)" />
      <Path
        d="M21.491 9.667h-6.983c-3.034 0-4.842 1.808-4.842 4.841v6.975c0 3.042 1.808 4.85 4.842 4.85h6.975c3.033 0 4.841-1.808 4.841-4.841v-6.984c.009-3.033-1.8-4.841-4.833-4.841Zm.492 6.416-4.725 4.725a.624.624 0 0 1-.884 0l-2.358-2.358a.629.629 0 0 1 0-.883.629.629 0 0 1 .883 0l1.917 1.916 4.283-4.283a.629.629 0 0 1 .884 0 .629.629 0 0 1 0 .883Z"
        fill="#fff"
      />
    </G>
    <Defs>
      <LinearGradient
        id="b"
        x1={18}
        y1={0}
        x2={18}
        y2={36}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#936EFE" />
        <Stop offset={0} stopColor="#B49AFF" />
        <Stop offset={1} stopColor="#8B62FF" />
      </LinearGradient>
    </Defs>
  </Svg>
)

export default ProfileFinishedIcon
