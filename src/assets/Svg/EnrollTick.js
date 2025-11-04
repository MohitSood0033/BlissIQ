import * as React from "react"
import Svg, { SvgProps, Circle, Path } from "react-native-svg"

const EnrollTick = (props: SvgProps) => (
  <Svg
    width={86}
    height={86}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Circle
      cx={43}
      cy={43}
      r={39.273}
      fill="#51B209"
      stroke="#78D632"
      strokeWidth={6.545}
    />
    <Path
      d="m26 43.413 10.373 11.284L60.23 31"
      stroke="#fff"
      strokeWidth={7.899}
      strokeLinecap="round"
    />
  </Svg>
)

export default EnrollTick
