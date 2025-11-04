import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const FilledProfile = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10a9.973 9.973 0 0 1-3.077 7.216A9.969 9.969 0 0 1 12 22a9.969 9.969 0 0 1-6.923-2.784A9.973 9.973 0 0 1 2 12Zm15.659 6.482a3.025 3.025 0 0 0-2.868-2.063H9.209a3.025 3.025 0 0 0-2.868 2.063A8.57 8.57 0 0 0 12 20.605c2.167 0 4.146-.8 5.659-2.123ZM12 4.791a4.419 4.419 0 1 0 0 8.837 4.419 4.419 0 0 0 0-8.837Z"
      fill="#3A86FF"
    />
  </Svg>
)

export default FilledProfile;
