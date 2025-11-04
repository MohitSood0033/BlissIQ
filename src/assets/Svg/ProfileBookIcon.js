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

const ProfileBookIcon = (props: SvgProps) => (
  <Svg
    width={36}
    height={36}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G filter="url(#a)">
      <Rect width={36} height={36} rx={14.546} fill="url(#b)" />
      <Path
        d="M26.333 12.042v9.908c0 .808-.658 1.55-1.466 1.65l-.259.033c-1.366.184-3.291.75-4.841 1.4-.542.225-1.142-.183-1.142-.775V12.667a.85.85 0 0 1 .45-.742c1.525-.825 3.833-1.558 5.4-1.692h.05c1 0 1.808.809 1.808 1.809ZM16.925 11.925c-1.525-.825-3.834-1.558-5.4-1.692h-.059c-1 0-1.808.809-1.808 1.809v9.908c0 .808.659 1.55 1.467 1.65l.258.033c1.367.184 3.292.75 4.842 1.4.541.225 1.141-.183 1.141-.775V12.667a.833.833 0 0 0-.441-.742Zm-4.759 2.525h1.875a.624.624 0 1 1 0 1.25h-1.875a.624.624 0 1 1 0-1.25Zm2.5 3.75h-2.5a.624.624 0 1 1 0-1.25h2.5a.624.624 0 1 1 0 1.25Z"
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
        <Stop stopColor="#FFBC4D" />
        <Stop offset={0} stopColor="#FFCE59" />
        <Stop offset={1} stopColor="#FAB035" />
      </LinearGradient>
    </Defs>
  </Svg>
)

export default ProfileBookIcon
