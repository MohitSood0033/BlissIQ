import * as React from "react"
import Svg, {
  SvgProps,
  G,
  Path,
  ForeignObject,
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
} from "react-native-svg"
/* SVGR has dropped some elements not supported by react-native-svg: div, filter */

const LeaderBoardDown = (props: SvgProps) => (
  <Svg
    width={99}
    height={142}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G opacity={0.2}>
      <Path
        fill="#8769FF"
        d="M0 112.546 49.333 83.63l49.334 28.916-49.334 28.916z"
      />
      <Path
        fill="#A088FF"
        d="m0 73.8 49.333-28.916 49.334 28.915-49.334 28.916z"
      />
      <G filter="url(#a)">
        <Path
          fill="#B29FFF"
          d="m8.97 73.839 40.497-23.736 40.497 23.736-40.497 23.736z"
        />
      </G>
      <Path
        fill="#B9A8FF"
        d="m49.342 102.675 49.266-28.876v38.792l-49.266 28.876z"
      />
      <Path fill="#8769FF" d="M27.494 61.788v-6.481l5.529-3.24v6.48z" />
      <Path fill="#A088FF" d="M23.79 59.617v-6.482l5.528-3.24v6.481z" />
      <G filter="url(#b)">
        <Path fill="#B29FFF" d="M24.297 58.735v-5.32l4.539-2.66v5.32z" />
      </G>
      <Path fill="#B9A8FF" d="M29.314 56.373V49.9l3.71 2.174v6.472z" />
      <Path
        fill="#9479FF"
        d="m23.795 59.611 5.521-3.236 3.709 2.174-5.521 3.236z"
      />
      <ForeignObject
        x={10.343}
        y={45.224}
        width={24.95}
        height={19.972}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={6.461}
        transform="matrix(.85785 -.50281 .86273 .50567 16.805 54.345)"
        fill="url(#d)"
        fillOpacity={0.69}
        d="M0 0h5.29v8.681H0z"
      />
      <ForeignObject
        x={14.873}
        y={39.897}
        width={20.422}
        height={22.639}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={6.461}
        transform="matrix(0 -1.00562 .86273 .50567 21.334 51.679)"
        fill="url(#f)"
        fillOpacity={0.69}
        d="M0 0h5.29v8.694H0z"
      />
      <Path
        fill="#9479FF"
        d="m.076 73.839 49.266 28.876v38.792L.076 112.631z"
      />
      <ForeignObject
        x={5.74}
        y={-2.129}
        width={46.955}
        height={102.933}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={3.231}
        transform="matrix(.86273 .50567 0 1 8.97 1.102)"
        fill="url(#h)"
        fillOpacity={0.69}
        d="M0 0h46.937v72.737H0z"
      />
      <Path fill="#8769FF" d="M64.2 77.097v-6.482l5.528-3.24v6.481z" />
      <Path fill="#A088FF" d="M60.494 74.926v-6.481l5.529-3.241v6.481z" />
      <G filter="url(#i)">
        <Path fill="#B29FFF" d="M61.002 74.044v-5.32l4.539-2.661v5.32z" />
      </G>
      <Path fill="#B9A8FF" d="M66.02 71.682v-6.473l3.708 2.174v6.472z" />
      <Path
        fill="#9479FF"
        d="m60.5 74.92 5.521-3.236 3.709 2.174-5.521 3.236z"
      />
      <ForeignObject
        x={47.048}
        y={60.533}
        width={24.95}
        height={19.972}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={6.461}
        transform="matrix(.85785 -.50281 .86273 .50567 53.51 69.654)"
        fill="url(#k)"
        fillOpacity={0.69}
        d="M0 0h5.29v8.681H0z"
      />
      <ForeignObject
        x={51.578}
        y={55.206}
        width={20.422}
        height={22.639}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={6.461}
        transform="matrix(0 -1.00562 .86273 .50567 58.04 66.988)"
        fill="url(#m)"
        fillOpacity={0.69}
        d="M0 0h5.29v8.694H0z"
      />
      <Path fill="#8769FF" d="m83.154 45.497-8.757-5.133V30.099l8.757 5.132z" />
      <Path fill="#A088FF" d="m77.29 48.935-8.758-5.132V33.537l8.757 5.133z" />
      <G filter="url(#n)">
        <Path
          fill="#B29FFF"
          d="m76.496 47.532-7.188-4.213v-8.426l7.188 4.213z"
        />
      </G>
      <Path
        fill="#B9A8FF"
        d="m77.281 38.672-8.745-5.126 5.874-3.442 8.745 5.125z"
      />
      <Path fill="#9479FF" d="M77.29 48.92V38.67l5.873-3.443v10.25z" />
      <ForeignObject
        x={58.173}
        y={32.646}
        width={24.784}
        height={28.301}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={6.461}
        transform="matrix(0 -1.00562 .86273 -.50567 64.635 54.485)"
        fill="url(#p)"
        fillOpacity={0.69}
        d="M0 0h8.379v13.749H0z"
      />
      <ForeignObject
        x={50.97}
        y={28.432}
        width={31.989}
        height={24.098}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={6.461}
        transform="matrix(-.85785 -.50281 .86273 -.50567 64.62 46.069)"
        fill="url(#r)"
        fillOpacity={0.69}
        d="M0 0h8.379v13.769H0z"
      />
      <ForeignObject
        x={46.236}
        y={-2.249}
        width={46.955}
        height={103.054}
      ></ForeignObject>
      <Path
        data-figma-bg-blur-radius={3.231}
        transform="matrix(.86273 -.50567 0 1 49.467 24.716)"
        fill="url(#t)"
        fillOpacity={0.69}
        d="M0 0h46.937v72.858H0z"
      />
    </G>
    <Defs>
      <LinearGradient
        id="d"
        x1={2.645}
        y1={0}
        x2={2.645}
        y2={8.681}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <LinearGradient
        id="f"
        x1={2.645}
        y1={0}
        x2={2.645}
        y2={8.694}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <LinearGradient
        id="h"
        x1={23.468}
        y1={0}
        x2={23.468}
        y2={72.737}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <LinearGradient
        id="k"
        x1={2.645}
        y1={0}
        x2={2.645}
        y2={8.681}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <LinearGradient
        id="m"
        x1={2.645}
        y1={0}
        x2={2.645}
        y2={8.694}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <LinearGradient
        id="p"
        x1={4.189}
        y1={0}
        x2={4.189}
        y2={13.749}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <LinearGradient
        id="r"
        x1={4.189}
        y1={0}
        x2={4.189}
        y2={13.769}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <LinearGradient
        id="t"
        x1={23.468}
        y1={0}
        x2={23.468}
        y2={72.858}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#8E72FF" stopOpacity={0} />
        <Stop offset={1} stopColor="#714EFF" />
      </LinearGradient>
      <ClipPath id="c" transform="translate(-10.343 -45.224)">
        <Path
          transform="matrix(.85785 -.50281 .86273 .50567 16.805 54.345)"
          d="M0 0h5.29v8.681H0z"
        />
      </ClipPath>
      <ClipPath id="e" transform="translate(-14.873 -39.897)">
        <Path
          transform="matrix(0 -1.00562 .86273 .50567 21.334 51.679)"
          d="M0 0h5.29v8.694H0z"
        />
      </ClipPath>
      <ClipPath id="g" transform="translate(-5.74 2.13)">
        <Path
          transform="matrix(.86273 .50567 0 1 8.97 1.102)"
          d="M0 0h46.937v72.737H0z"
        />
      </ClipPath>
      <ClipPath id="j" transform="translate(-47.048 -60.533)">
        <Path
          transform="matrix(.85785 -.50281 .86273 .50567 53.51 69.654)"
          d="M0 0h5.29v8.681H0z"
        />
      </ClipPath>
      <ClipPath id="l" transform="translate(-51.578 -55.206)">
        <Path
          transform="matrix(0 -1.00562 .86273 .50567 58.04 66.988)"
          d="M0 0h5.29v8.694H0z"
        />
      </ClipPath>
      <ClipPath id="o" transform="translate(-58.173 -32.646)">
        <Path
          transform="matrix(0 -1.00562 .86273 -.50567 64.635 54.485)"
          d="M0 0h8.379v13.749H0z"
        />
      </ClipPath>
      <ClipPath id="q" transform="translate(-50.97 -28.432)">
        <Path
          transform="matrix(-.85785 -.50281 .86273 -.50567 64.62 46.069)"
          d="M0 0h8.379v13.769H0z"
        />
      </ClipPath>
      <ClipPath id="s" transform="translate(-46.236 2.249)">
        <Path
          transform="matrix(.86273 -.50567 0 1 49.467 24.716)"
          d="M0 0h46.937v72.858H0z"
        />
      </ClipPath>
    </Defs>
  </Svg>
)

export default LeaderBoardDown
