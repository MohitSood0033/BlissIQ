import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const ResumeHomeIcon = (props: SvgProps) => (
  <Svg
    width={20}
    height={20}
    fill={props.fill}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M10 0C4.48 0 0 4.48 0 10s4.48 10 10 10 10-4.48 10-10S15.52 0 10 0Zm4.03 10.53-3 3c-.15.15-.34.22-.53.22s-.38-.07-.53-.22a.754.754 0 0 1 0-1.06l1.72-1.72H6.5c-.41 0-.75-.34-.75-.75s.34-.75.75-.75h5.19L9.97 7.53a.754.754 0 0 1 0-1.06c.29-.29.77-.29 1.06 0l3 3c.29.29.29.77 0 1.06Z"
      fill="#303C58"
    />
  </Svg>
)

export default ResumeHomeIcon
