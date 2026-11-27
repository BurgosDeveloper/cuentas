import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Easing, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  Circle,
  Path,
  Line,
} from 'react-native-svg';
import { Colors } from '../theme/colors';

export type BackdropVariant = 'auth' | 'dashboard' | 'cuadre' | 'vault' | 'thirds' | 'projects';

interface AmbientBackdropProps {
  variant?: BackdropVariant;
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const VARIANT_PALETTES: Record<
  BackdropVariant,
  { orb1: string; orb2: string; orb3: string; mesh: string }
> = {
  auth: {
    orb1: Colors.auroraGold,
    orb2: Colors.auroraBlue,
    orb3: Colors.auroraCyan,
    mesh: Colors.accentGold,
  },
  dashboard: {
    orb1: Colors.auroraBlue,
    orb2: Colors.auroraGold,
    orb3: Colors.auroraEmerald,
    mesh: Colors.accentGold,
  },
  cuadre: {
    orb1: Colors.auroraEmerald,
    orb2: Colors.auroraBlue,
    orb3: Colors.auroraGold,
    mesh: Colors.auroraEmerald,
  },
  vault: {
    orb1: Colors.auroraCyan,
    orb2: Colors.auroraGold,
    orb3: Colors.auroraBlue,
    mesh: Colors.auroraCyan,
  },
  thirds: {
    orb1: Colors.auroraViolet,
    orb2: Colors.auroraGold,
    orb3: Colors.auroraBlue,
    mesh: Colors.auroraViolet,
  },
  projects: {
    orb1: Colors.auroraGold,
    orb2: Colors.auroraEmerald,
    orb3: Colors.auroraViolet,
    mesh: Colors.accentGold,
  },
};

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ variant = 'dashboard' }) => {
  const palette = VARIANT_PALETTES[variant];

  const orb1Anim = useRef(new Animated.Value(0)).current;
  const orb2Anim = useRef(new Animated.Value(0)).current;
  const orb3Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createLoop = (anim: Animated.Value, duration: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );

    const l1 = createLoop(orb1Anim, 7200);
    const l2 = createLoop(orb2Anim, 9400);
    const l3 = createLoop(orb3Anim, 11200);

    l1.start();
    l2.start();
    l3.start();

    return () => {
      l1.stop();
      l2.stop();
      l3.stop();
    };
  }, [orb1Anim, orb2Anim, orb3Anim]);

  const orb1Transform = {
    transform: [
      {
        translateX: orb1Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [-22, 26],
        }),
      },
      {
        translateY: orb1Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [-16, 24],
        }),
      },
      {
        scale: orb1Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.95, 1.12],
        }),
      },
    ],
  };

  const orb2Transform = {
    transform: [
      {
        translateX: orb2Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [24, -28],
        }),
      },
      {
        translateY: orb2Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [18, -20],
        }),
      },
      {
        scale: orb2Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1.08, 0.92],
        }),
      },
    ],
  };

  const orb3Transform = {
    transform: [
      {
        translateX: orb3Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [-15, 20],
        }),
      },
      {
        translateY: orb3Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, -24],
        }),
      },
      {
        scale: orb3Anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.92, 1.1],
        }),
      },
    ],
  };

  return (
    <View style={styles.root} pointerEvents="none">
      {/* Base Profunda Obsidian */}
      <LinearGradient
        colors={['#04070F', '#091124', '#050812']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Orbe Aurora 1 (Superior Izquierdo) */}
      <Animated.View style={[styles.orbTopLeft, orb1Transform]}>
        <Svg width={290} height={290}>
          <Defs>
            <RadialGradient id="orbGrad1" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={palette.orb1} stopOpacity="0.30" />
              <Stop offset="45%" stopColor={palette.orb1} stopOpacity="0.11" />
              <Stop offset="100%" stopColor={palette.orb1} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="145" cy="145" r="145" fill="url(#orbGrad1)" />
        </Svg>
      </Animated.View>

      {/* Orbe Aurora 2 (Medio Derecho) */}
      <Animated.View style={[styles.orbMidRight, orb2Transform]}>
        <Svg width={310} height={310}>
          <Defs>
            <RadialGradient id="orbGrad2" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={palette.orb2} stopOpacity="0.26" />
              <Stop offset="50%" stopColor={palette.orb2} stopOpacity="0.09" />
              <Stop offset="100%" stopColor={palette.orb2} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="155" cy="155" r="155" fill="url(#orbGrad2)" />
        </Svg>
      </Animated.View>

      {/* Orbe Aurora 3 (Inferior Centro/Izquierda) */}
      <Animated.View style={[styles.orbBottomLeft, orb3Transform]}>
        <Svg width={270} height={270}>
          <Defs>
            <RadialGradient id="orbGrad3" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={palette.orb3} stopOpacity="0.22" />
              <Stop offset="50%" stopColor={palette.orb3} stopOpacity="0.08" />
              <Stop offset="100%" stopColor={palette.orb3} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="135" cy="135" r="135" fill="url(#orbGrad3)" />
        </Svg>
      </Animated.View>

      {/* Malla Geométrica / Arcos Orbitales Vectoriales */}
      <Svg
        width={SCREEN_W}
        height={SCREEN_H}
        style={styles.meshSvg}
        opacity={0.09}
      >
        <Circle
          cx={SCREEN_W * 0.86}
          cy={SCREEN_H * 0.14}
          r={130}
          stroke={palette.mesh}
          strokeWidth={1}
          strokeDasharray="6,8"
          fill="none"
        />
        <Circle
          cx={SCREEN_W * 0.86}
          cy={SCREEN_H * 0.14}
          r={190}
          stroke="#FFFFFF"
          strokeWidth={0.7}
          fill="none"
        />
        <Circle
          cx={SCREEN_W * 0.12}
          cy={SCREEN_H * 0.78}
          r={155}
          stroke={palette.orb2}
          strokeWidth={0.9}
          strokeDasharray="4,10"
          fill="none"
        />
        <Path
          d={`M 0 ${SCREEN_H * 0.36} Q ${SCREEN_W * 0.5} ${SCREEN_H * 0.27}, ${SCREEN_W} ${SCREEN_H * 0.42}`}
          stroke={palette.mesh}
          strokeWidth={0.8}
          fill="none"
        />
        <Line
          x1={0}
          y1={SCREEN_H * 0.62}
          x2={SCREEN_W}
          y2={SCREEN_H * 0.56}
          stroke="#FFFFFF"
          strokeWidth={0.5}
          strokeDasharray="3,12"
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  orbTopLeft: {
    position: 'absolute',
    top: -80,
    left: -70,
  },
  orbMidRight: {
    position: 'absolute',
    top: SCREEN_H * 0.25,
    right: -110,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: -60,
    left: -50,
  },
  meshSvg: {
    ...StyleSheet.absoluteFillObject,
  },
});
