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

const ProfileProgressIcon = (props: SvgProps) => (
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
        d="M21.491 9.667h-6.983c-3.034 0-4.842 1.808-4.842 4.841v6.975c0 3.042 1.808 4.85 4.842 4.85h6.975c3.033 0 4.841-1.808 4.841-4.841v-6.984c.009-3.033-1.8-4.841-4.833-4.841Zm.892 6.633-1.925 2.483a1.423 1.423 0 0 1-.975.55 1.446 1.446 0 0 1-1.084-.3l-1.525-1.2a.183.183 0 0 0-.158-.041c-.033 0-.092.016-.142.083l-1.983 2.575a.627.627 0 0 1-.492.242.613.613 0 0 1-.383-.134.624.624 0 0 1-.117-.875l1.984-2.575c.241-.308.583-.508.975-.558.383-.05.775.058 1.083.3l1.525 1.2c.058.05.117.05.158.042.034 0 .092-.017.142-.084l1.925-2.483a.616.616 0 0 1 .875-.108.637.637 0 0 1 .117.883Z"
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
        <Stop stopColor="#FE784A" />
        <Stop offset={0} stopColor="#FFA688" />
        <Stop offset={1} stopColor="#FD6D3B" />
      </LinearGradient>
    </Defs>
  </Svg>
)

export default ProfileProgressIcon
