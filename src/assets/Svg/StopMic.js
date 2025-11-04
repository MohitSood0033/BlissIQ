import * as React from "react"
import Svg, { SvgProps, Path, Rect } from "react-native-svg"

const StopMic = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M0 12C0 5.373 5.373 0 12 0c6.628 0 12 5.373 12 12 0 6.628-5.372 12-12 12C5.373 24 0 18.627 0 12Z"
      fill="#3A86FF"
    />
    <Rect x={9} y={9} width={6} height={6} rx={1.5} fill="#fff" />
  </Svg>
)

export default StopMic