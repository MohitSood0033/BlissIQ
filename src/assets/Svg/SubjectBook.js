import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const SubjectBook = (props: SvgProps) => (
  <Svg
    width={18}
    height={18}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M16.5 12.555V3.502c0-.9-.735-1.567-1.627-1.492h-.045c-1.575.135-3.968.937-5.303 1.777l-.127.083a.83.83 0 0 1-.796 0l-.187-.113C7.08 2.925 4.695 2.13 3.12 2.002c-.893-.075-1.62.6-1.62 1.493v9.06c0 .72.585 1.395 1.305 1.485l.217.03c1.628.217 4.14 1.042 5.58 1.83l.03.015a.81.81 0 0 0 .72 0c1.44-.795 3.96-1.628 5.595-1.845l.248-.03c.72-.09 1.305-.765 1.305-1.485ZM9 4.117v11.25M5.813 6.367H4.125M6.375 8.617h-2.25"
      stroke="#596379"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default SubjectBook
