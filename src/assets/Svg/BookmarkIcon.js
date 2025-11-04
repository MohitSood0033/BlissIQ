import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const BookMarkIcon = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill={props?.fill}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M19 19.057a1 1 0 0 1-1.581.814l-4.838-3.456a1 1 0 0 0-1.162 0L6.58 19.871A1 1 0 0 1 5 19.056V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v14.057Z"
      stroke={props?.stroke}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default BookMarkIcon
