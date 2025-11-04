import React, { useEffect, useRef } from "react";
import Svg, { Path } from "react-native-svg";
import { Animated } from "react-native";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const VolumeHighAnimated = ({ animating }) => {
  const wave1 = useRef(new Animated.Value(1)).current;
  const wave2 = useRef(new Animated.Value(1)).current;
  const wave3 = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let anims = [];

    const animateWave = (wave, delay) => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(wave, { toValue: 0.2, duration: 500, useNativeDriver: true }),
          Animated.timing(wave, { toValue: 1, duration: 500, useNativeDriver: true }),
        ]),
      );
      setTimeout(() => animation.start(), delay);
      return animation;
    };

    if (animating) {
      anims.push(animateWave(wave1, 0));
      anims.push(animateWave(wave2, 250));
      anims.push(animateWave(wave3, 500));
    }

    return () => {
      wave1.stopAnimation();
      wave2.stopAnimation();
      wave3.stopAnimation();
    };
  }, [animating]);

  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      {/* Filled speaker body */}
      <Path
        d="M2 10v4c0 2 1 3 3 3h1.43c.37 0 .74.11 1.06.3l2.92 1.83c2.52 1.58 4.59.43 4.59-2.54V7.41c0-2.98-2.07-4.12-4.59-2.54L7.49 6.7c-.32.19-.69.3-1.06.3H5c-2 0-3 1-3 3Z"
        fill="#E9EBED"
        stroke="#E9EBED"
        strokeWidth={1.5}
      />
      {/* Animated sound waves */}
      <AnimatedPath
        d="M16.5 10a3.5 3.5 0 0 1 0 4"
        stroke="#E9EBED"
        strokeWidth={1.5}
        strokeLinecap="round"
        style={{ opacity: wave1 }}
      />
      <AnimatedPath
        d="M18 8a6.66 6.66 0 0 1 0 8"
        stroke="#E9EBED"
        strokeWidth={1.5}
        strokeLinecap="round"
        style={{ opacity: wave2 }}
      />
      <AnimatedPath
        d="M19.83 5.5a10.83 10.83 0 0 1 0 13"
        stroke="#E9EBED"
        strokeWidth={1.5}
        strokeLinecap="round"
        style={{ opacity: wave3 }}
      />
    </Svg>
  );
};

export default VolumeHighAnimated;
