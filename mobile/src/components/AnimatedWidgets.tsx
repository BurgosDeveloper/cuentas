import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  TouchableWithoutFeedback,
  View,
  Text,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '../theme/colors';

interface FadeInSlideProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}

export const FadeInSlide: React.FC<FadeInSlideProps> = ({
  children,
  delay = 0,
  duration = 420,
  distance = 18,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;
  const scale = useRef(new Animated.Value(0.975)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        delay,
        friction: 8,
        tension: 68,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, duration, distance, opacity, translateY, scale]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

export interface MotionFrom {
  opacity?: number;
  translateY?: number;
  translateX?: number;
  scale?: number;
}

interface MotionViewProps {
  children: React.ReactNode;
  from?: MotionFrom;
  delay?: number;
  staggerIndex?: number;
  staggerMs?: number;
  duration?: number;
  springConfig?: { tension?: number; friction?: number };
  style?: StyleProp<ViewStyle>;
}

export const MotionView: React.FC<MotionViewProps> = ({
  children,
  from = { opacity: 0, translateY: 20, scale: 0.97 },
  delay = 0,
  staggerIndex = 0,
  staggerMs = 55,
  duration = 400,
  springConfig = { tension: 72, friction: 8 },
  style,
}) => {
  const totalDelay = delay + staggerIndex * staggerMs;
  const opacity = useRef(new Animated.Value(from.opacity ?? 0)).current;
  const translateY = useRef(new Animated.Value(from.translateY ?? 0)).current;
  const translateX = useRef(new Animated.Value(from.translateX ?? 0)).current;
  const scale = useRef(new Animated.Value(from.scale ?? 1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay: totalDelay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay: totalDelay,
        tension: springConfig.tension ?? 72,
        friction: springConfig.friction ?? 8,
        useNativeDriver: true,
      }),
      Animated.spring(translateX, {
        toValue: 0,
        delay: totalDelay,
        tension: springConfig.tension ?? 72,
        friction: springConfig.friction ?? 8,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        delay: totalDelay,
        tension: springConfig.tension ?? 72,
        friction: springConfig.friction ?? 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    opacity,
    translateY,
    translateX,
    scale,
    totalDelay,
    duration,
    springConfig.tension,
    springConfig.friction,
  ]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }, { translateX }, { scale }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

interface ScalePressableProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  translateYOnPress?: number;
  disabled?: boolean;
  haptic?: boolean;
}

export const ScalePressable: React.FC<ScalePressableProps> = ({
  children,
  onPress,
  style,
  scaleTo = 0.96,
  translateYOnPress = 1.5,
  disabled = false,
  haptic = false,
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (disabled) return;
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    Animated.parallel([
      Animated.spring(scale, {
        toValue: scaleTo,
        useNativeDriver: true,
        speed: 32,
        bounciness: 5,
      }),
      Animated.spring(translateY, {
        toValue: translateYOnPress,
        useNativeDriver: true,
        speed: 32,
        bounciness: 5,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 22,
        bounciness: 9,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        speed: 22,
        bounciness: 9,
      }),
    ]).start();
  };

  return (
    <TouchableWithoutFeedback
      onPress={disabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[style, { transform: [{ scale }, { translateY }] }]}>
        {children}
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

interface PulseIndicatorProps {
  color: string;
  size?: number;
}

export const PulseIndicator: React.FC<PulseIndicatorProps> = ({ color, size = 8 }) => {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.5],
  });

  const haloOpacity = pulse.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.65, 0.2, 0],
  });

  return (
    <View
      style={{
        width: size * 2.4,
        height: size * 2.4,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: haloOpacity,
          transform: [{ scale: haloScale }],
        }}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

interface AnimatedProgressBarProps {
  progress: number; // 0 to 100
  color: string;
  height?: number;
  trackColor?: string;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  progress,
  color,
  height = 8,
  trackColor = 'rgba(255, 255, 255, 0.08)',
}) => {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const clamped = Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0));

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: clamped,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [clamped, widthAnim]);

  const widthInterpolated = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={[
        styles.track,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: trackColor,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            width: widthInterpolated,
            height,
            borderRadius: height / 2,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
};

interface CountUpNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  locale?: boolean;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
}

export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  locale = true,
  style,
  numberOfLines,
  adjustsFontSizeToFit,
}) => {
  const safeVal = Number.isFinite(value) ? value : 0;
  const animRef = useRef(new Animated.Value(safeVal)).current;
  const prevValRef = useRef(safeVal);
  const [displayNum, setDisplayNum] = useState(safeVal);

  useEffect(() => {
    const startVal = prevValRef.current;
    prevValRef.current = safeVal;
    animRef.setValue(startVal);

    const listenerId = animRef.addListener(({ value: v }) => {
      setDisplayNum(v);
    });

    Animated.timing(animRef, {
      toValue: safeVal,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(() => {
      setDisplayNum(safeVal);
    });

    return () => {
      animRef.removeListener(listenerId);
    };
  }, [safeVal, animRef]);

  const formatted = locale
    ? displayNum.toLocaleString('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : displayNum.toFixed(decimals);

  return (
    <Text
      style={style}
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit={adjustsFontSizeToFit}
    >
      {prefix}
      {formatted}
      {suffix}
    </Text>
  );
};

interface ShimmerSweepProps {
  tintColor?: string;
  duration?: number;
  pauseMs?: number;
}

export const ShimmerSweep: React.FC<ShimmerSweepProps> = ({
  tintColor = 'rgba(255, 255, 255, 0.14)',
  duration = 1600,
  pauseMs = 2600,
}) => {
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(pauseMs),
        Animated.timing(sweep, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(sweep, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [sweep, duration, pauseMs]);

  const translateX = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-180, 420],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.shimmerContainer,
        {
          transform: [{ translateX }, { rotate: '22deg' }],
        },
      ]}
    >
      <LinearGradient
        colors={['transparent', tintColor, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.shimmerBand}
      />
    </Animated.View>
  );
};

interface FloatingOrbiterProps {
  children?: React.ReactNode;
  size?: number;
  primaryColor?: string;
  secondaryColor?: string;
}

export const FloatingOrbiter: React.FC<FloatingOrbiterProps> = ({
  children,
  size = 112,
  primaryColor = Colors.accentGold,
  secondaryColor = Colors.auroraCyan,
}) => {
  const spinOuter = useRef(new Animated.Value(0)).current;
  const spinInner = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const l1 = Animated.loop(
      Animated.timing(spinOuter, {
        toValue: 1,
        duration: 12000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const l2 = Animated.loop(
      Animated.timing(spinInner, {
        toValue: 1,
        duration: 8500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const l3 = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    l1.start();
    l2.start();
    l3.start();

    return () => {
      l1.stop();
      l2.stop();
      l3.stop();
    };
  }, [spinOuter, spinInner, pulse]);

  const outerRotate = spinOuter.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const innerRotate = spinInner.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });
  const centerScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.06],
  });

  const c = size / 2;

  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      {/* Aura Radial Central */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFillObject, { transform: [{ scale: centerScale }] }]}
      >
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id="orbiterAura" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={primaryColor} stopOpacity="0.34" />
              <Stop offset="55%" stopColor={Colors.auroraBlue} stopOpacity="0.16" />
              <Stop offset="100%" stopColor={Colors.bgDark} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={c} cy={c} r={c} fill="url(#orbiterAura)" />
        </Svg>
      </Animated.View>

      {/* Anillo Orbital Exterior */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFillObject, { transform: [{ rotate: outerRotate }] }]}
      >
        <Svg width={size} height={size}>
          <Circle
            cx={c}
            cy={c}
            r={c - 5}
            stroke={primaryColor}
            strokeWidth={1.3}
            strokeOpacity={0.55}
            strokeDasharray="10,7"
            fill="none"
          />
          <Circle cx={c} cy={5} r={3.8} fill={primaryColor} />
          <Circle cx={c} cy={size - 5} r={2.5} fill={secondaryColor} />
        </Svg>
      </Animated.View>

      {/* Anillo Orbital Interior */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFillObject, { transform: [{ rotate: innerRotate }] }]}
      >
        <Svg width={size} height={size}>
          <Circle
            cx={c}
            cy={c}
            r={c - 15}
            stroke={secondaryColor}
            strokeWidth={1}
            strokeOpacity={0.45}
            strokeDasharray="4,6"
            fill="none"
          />
          <Circle cx={size - 15} cy={c} r={3} fill={secondaryColor} />
        </Svg>
      </Animated.View>

      {/* Centro */}
      <View style={styles.orbiterCenter}>{children}</View>
    </View>
  );
};

interface ClayButtonProps {
  title: string;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  variant?: 'gold' | 'navy' | 'danger' | 'glass';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  shimmer?: boolean;
  compact?: boolean;
}

export const ClayButton: React.FC<ClayButtonProps> = ({
  title,
  onPress,
  icon,
  iconRight,
  variant = 'gold',
  loading = false,
  disabled = false,
  style,
  textStyle,
  shimmer = false,
  compact = false,
}) => {
  const palette = (() => {
    switch (variant) {
      case 'navy':
        return {
          grad: ['#2E5FC9', '#1B3D81', '#0E224A'] as const,
          topRim: 'rgba(130, 177, 255, 0.5)',
          bottomRim: 'rgba(5, 11, 26, 0.8)',
          textColor: '#FFFFFF',
          shadow: '#1B3D81',
        };
      case 'danger':
        return {
          grad: ['#FF7676', '#FF5252', '#C62828'] as const,
          topRim: 'rgba(255, 200, 200, 0.55)',
          bottomRim: 'rgba(90, 10, 10, 0.85)',
          textColor: '#FFFFFF',
          shadow: '#FF5252',
        };
      case 'glass':
        return {
          grad: ['rgba(44, 92, 184, 0.36)', 'rgba(15, 23, 46, 0.90)'] as const,
          topRim: 'rgba(255, 215, 0, 0.42)',
          bottomRim: 'rgba(0, 0, 0, 0.65)',
          textColor: Colors.accentGold,
          shadow: '#000000',
        };
      case 'gold':
      default:
        return {
          grad: ['#FFEA85', '#FFD700', '#C9A200'] as const,
          topRim: 'rgba(255, 255, 255, 0.72)',
          bottomRim: 'rgba(110, 84, 0, 0.85)',
          textColor: Colors.bgDark,
          shadow: Colors.accentGold,
        };
    }
  })();

  return (
    <ScalePressable
      onPress={onPress}
      disabled={disabled || loading}
      scaleTo={0.95}
      haptic
      style={[
        styles.clayShadow,
        { shadowColor: palette.shadow, opacity: disabled ? 0.6 : 1 },
        style,
      ]}
    >
      <LinearGradient
        colors={palette.grad}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={[
          styles.clayInner,
          compact && styles.clayInnerCompact,
          {
            borderTopColor: palette.topRim,
            borderLeftColor: palette.topRim,
            borderBottomColor: palette.bottomRim,
            borderRightColor: palette.bottomRim,
          },
        ]}
      >
        <View style={styles.claySpecular} pointerEvents="none" />
        {shimmer && (
          <ShimmerSweep
            tintColor={
              variant === 'gold'
                ? 'rgba(255, 255, 255, 0.42)'
                : 'rgba(255, 215, 0, 0.18)'
            }
          />
        )}
        {loading ? (
          <ActivityIndicator color={palette.textColor} size="small" />
        ) : (
          <View style={styles.clayContentRow}>
            {icon && <Ionicons name={icon} size={compact ? 16 : 18} color={palette.textColor} />}
            <Text
              style={[
                styles.clayText,
                compact && styles.clayTextCompact,
                { color: palette.textColor },
                textStyle,
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {iconRight && (
              <Ionicons name={iconRight} size={compact ? 16 : 18} color={palette.textColor} />
            )}
          </View>
        )}
      </LinearGradient>
    </ScalePressable>
  );
};

interface BouncyCheckProps {
  checked: boolean;
  size?: number;
  activeColor?: string;
  inactiveColor?: string;
}

export const BouncyCheck: React.FC<BouncyCheckProps> = ({
  checked,
  size = 24,
  activeColor = Colors.accentGold,
  inactiveColor = Colors.textSecondary,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    scaleAnim.setValue(0.72);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [checked, scaleAnim]);

  return (
    <Animated.View
      style={[
        styles.bouncyBox,
        {
          width: size,
          height: size,
          borderRadius: Math.max(7, size * 0.3),
          borderColor: checked ? activeColor : inactiveColor,
          backgroundColor: checked ? activeColor : 'rgba(255,255,255,0.03)',
          transform: [{ scale: scaleAnim }],
        },
        checked && {
          shadowColor: activeColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.55,
          shadowRadius: 6,
          elevation: 4,
        },
      ]}
    >
      {checked && <Ionicons name="checkmark" size={size * 0.68} color={Colors.bgDark} />}
    </Animated.View>
  );
};

interface ShakeViewProps {
  shakeTrigger: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const ShakeView: React.FC<ShakeViewProps> = ({ shakeTrigger, children, style }) => {
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!shakeTrigger) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    Animated.sequence([
      Animated.timing(translateX, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: 10, duration: 55, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: -7, duration: 50, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: 7, duration: 50, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: -3, duration: 45, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();
  }, [shakeTrigger, translateX]);

  return (
    <Animated.View style={[style, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  fill: {
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 5,
  },
  shimmerContainer: {
    position: 'absolute',
    top: -40,
    bottom: -40,
    width: 75,
  },
  shimmerBand: {
    flex: 1,
  },
  orbiterCenter: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  clayShadow: {
    borderRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.38,
    shadowRadius: 12,
    elevation: 8,
  },
  clayInner: {
    borderRadius: 16,
    height: 50,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderTopWidth: 1.5,
    borderLeftWidth: 1.2,
    borderBottomWidth: 2,
    borderRightWidth: 1.2,
  },
  clayInnerCompact: {
    height: 42,
    paddingHorizontal: 12,
    borderRadius: 13,
  },
  claySpecular: {
    position: 'absolute',
    top: 1,
    left: 14,
    right: 14,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.38)',
  },
  clayContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  clayText: {
    fontSize: 14.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  clayTextCompact: {
    fontSize: 12.5,
  },
  bouncyBox: {
    borderWidth: 1.6,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
