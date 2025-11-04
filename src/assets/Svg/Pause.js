import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const Pause = (props: SvgProps) => (
  <Svg
    width={24}
    height={25}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M7.285 20.117a2.292 2.292 0 0 0 2.286-2.286V6.403a2.292 2.292 0 0 0-2.286-2.286A2.292 2.292 0 0 0 5 6.403V17.83a2.292 2.292 0 0 0 2.285 2.286Zm6.858-13.714V17.83a2.292 2.292 0 0 0 2.285 2.286 2.292 2.292 0 0 0 2.286-2.286V6.403a2.292 2.292 0 0 0-2.286-2.286 2.292 2.292 0 0 0-2.285 2.286Z"
      fill="#3A86FF"
    />
  </Svg>
)

export default Pause;
