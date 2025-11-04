import * as React from "react"
import Svg, {
  SvgProps,
  G,
  Circle,
  Path,
  Defs,
  ClipPath,
  Rect,
} from "react-native-svg"

const GreenTick = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G clipPath="url(#a)">
      <Circle cx={12} cy={12} r={12} fill="#51B209" />
      <Path
        d="m6.727 12.753 3.012 3.013 7.532-7.532"
        stroke="#fff"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
    <Defs>
      <ClipPath id="a">
        <Rect width={24} height={24} rx={12} fill="#fff" />
      </ClipPath>
    </Defs>
  </Svg>
)

export default GreenTick
