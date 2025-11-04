import * as React from "react"
import Svg, { SvgProps, Rect, Path } from "react-native-svg"

const Cross = (props: SvgProps) => (
  <Svg
    width={32}
    height={32}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Rect width={32} height={32} rx={16} fill="#E9EBED" />
    <Path
      d="M21 11 11 21m10 0L11 11"
      stroke="#828A9A"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
)

export default Cross
