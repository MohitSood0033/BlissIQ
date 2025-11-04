import * as React from "react"
import Svg, {
  SvgProps,
  Circle,
  Path,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg"

const Rocket = (props: SvgProps) => (
  <Svg
    width={163}
    height={163}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Circle cx={81.5} cy={81.5} r={81.5} fill="#F2F8FD" />
    <Path
      d="M61.323 132.823c8.401-8.844 8.18-22.773-.443-31.174-8.622-8.18-22.109-8.18-30.732 0C21.305 110.05 10.25 152.5 10.25 152.5s42.45-11.055 51.073-19.677Z"
      fill="url(#a)"
    />
    <Path
      d="m92.055 110.492-3.538 3.538c-1.769 1.768-4.422 1.768-6.19 0L48.72 80.423c-1.769-1.768-1.769-4.421 0-6.19l3.538-3.538 39.797 39.797Z"
      fill="url(#b)"
    />
    <Path
      d="M151.75 11c0 25.426-10.17 49.967-28.079 67.876l-31.616 31.616-39.797-39.797L83.653 39.08C101.783 21.17 126.324 11 151.75 11Z"
      fill="url(#c)"
    />
    <Path
      d="M61.102 117.125c3.758-4.864 2.653-11.718-2.211-15.476a11.28 11.28 0 0 0-13.266 0C41.203 106.07 34.57 128.18 34.57 128.18s22.33-6.633 26.532-11.055Z"
      fill="url(#d)"
    />
    <Path
      d="M81 41.953h-3.537c-19.014 0-37.144 7.517-50.63 21.004-1.548 1.548-1.548 3.98 0 5.306.884.885 2.432 1.327 3.758.885 7.075-1.99 14.813-1.548 21.667 1.326l28.743-28.52Z"
      fill="url(#e)"
    />
    <Path
      d="M120.797 81.75v3.537c0 19.015-7.517 37.144-21.003 50.631-1.548 1.548-3.98 1.548-5.307 0-.884-.884-1.326-2.432-.884-3.759 1.99-7.075 1.548-14.813-1.327-21.667l28.521-28.742Z"
      fill="url(#f)"
    />
    <Path
      d="M151.751 11c0 8.844-1.327 17.688-3.759 26.31-11.718-1.769-20.783-10.833-22.552-22.551C134.063 12.327 142.907 11 151.751 11Z"
      fill="url(#g)"
    />
    <Path
      d="M114.164 61.852c7.326 0 13.266-5.94 13.266-13.266s-5.94-13.266-13.266-13.266-13.266 5.94-13.266 13.266 5.94 13.266 13.266 13.266Z"
      fill="url(#h)"
    />
    <Path
      d="M114.164 64.063c-8.623 0-15.477-6.854-15.477-15.477 0-8.623 6.854-15.477 15.477-15.477 8.623 0 15.477 6.854 15.477 15.477 0 8.623-6.854 15.477-15.477 15.477Zm0-26.532c-6.191 0-11.055 4.864-11.055 11.055 0 6.19 4.864 11.055 11.055 11.055s11.055-4.864 11.055-11.055c0-6.19-4.864-11.055-11.055-11.055Z"
      fill="url(#i)"
    />
    <Path
      d="M61.102 106.07c-1.106 0-2.211-.442-3.096-1.326-1.769-1.769-1.769-4.422 0-6.19L88.96 67.6c1.77-1.769 4.422-1.769 6.191 0 1.769 1.769 1.769 4.422 0 6.19l-30.953 30.954c-.885.884-1.99 1.326-3.095 1.326Z"
      fill="url(#j)"
    />
    <Defs>
      <LinearGradient
        id="a"
        x1={10.25}
        y1={123.893}
        x2={67.734}
        y2={123.893}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#E9A254" />
        <Stop offset={1} stopColor="#F4BB79" />
      </LinearGradient>
      <LinearGradient
        id="b"
        x1={47.456}
        y1={93.05}
        x2={92.165}
        y2={93.05}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#474F72" />
        <Stop offset={1} stopColor="#878C9F" />
      </LinearGradient>
      <LinearGradient
        id="c"
        x1={102.059}
        y1={110.382}
        x2={102.059}
        y2={11}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#D4D8E1" />
        <Stop offset={1} stopColor="#F3F4F5" />
      </LinearGradient>
      <LinearGradient
        id="d"
        x1={34.57}
        y1={113.809}
        x2={64.418}
        y2={113.809}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#FBCC88" />
        <Stop offset={1} stopColor="#FFE5C3" />
      </LinearGradient>
      <LinearGradient
        id="e"
        x1={25.762}
        y1={56.324}
        x2={81.001}
        y2={56.324}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#4FAAFD" />
        <Stop offset={1} stopColor="#8CC8FF" />
      </LinearGradient>
      <LinearGradient
        id="f"
        x1={106.426}
        y1={136.988}
        x2={106.426}
        y2={81.75}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#4FAAFD" />
        <Stop offset={1} stopColor="#8CC8FF" />
      </LinearGradient>
      <LinearGradient
        id="g"
        x1={138.618}
        y1={37.266}
        x2={138.618}
        y2={11}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#4FAAFD" />
        <Stop offset={1} stopColor="#8CC8FF" />
      </LinearGradient>
      <LinearGradient
        id="h"
        x1={100.898}
        y1={48.586}
        x2={127.43}
        y2={48.586}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#9DD5DF" />
        <Stop offset={1} stopColor="#C3E1F5" />
      </LinearGradient>
      <LinearGradient
        id="i"
        x1={114.164}
        y1={64.063}
        x2={114.164}
        y2={33.109}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#949AAF" />
        <Stop offset={1} stopColor="#C6CCDA" />
      </LinearGradient>
      <LinearGradient
        id="j"
        x1={76.578}
        y1={106.07}
        x2={76.578}
        y2={66.273}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#4FAAFD" />
        <Stop offset={1} stopColor="#8CC8FF" />
      </LinearGradient>
    </Defs>
  </Svg>
)

export default Rocket
