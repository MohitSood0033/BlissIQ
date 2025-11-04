import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const CurveLine = (props: SvgProps) => (
  <Svg
    width={42}
    height={32}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M1 0v4.055c0 6.628 5.373 12 12 12h16c6.627 0 12 5.373 12 12V32"
      stroke="#7DC665"
      strokeWidth={2}
    />
  </Svg>
)

export default CurveLine
