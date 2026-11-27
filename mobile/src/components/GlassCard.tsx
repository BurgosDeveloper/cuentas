import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors } from '../theme/colors';
import { ShimmerSweep } from './AnimatedWidgets';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  borderColor?: string;
  isGoldHighlighted?: boolean;
  variant?: 'glass' | 'clay' | 'gold-clay';
  shimmer?: boolean;
  useBlur?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  borderColor,
  isGoldHighlighted = false,
  variant,
  shimmer = false,
  useBlur = false,
}) => {
  const effectiveVariant = variant || (isGoldHighlighted ? 'gold-clay' : 'glass');
  const isGold = effectiveVariant === 'gold-clay' || isGoldHighlighted;

  const gradColors = (() => {
    switch (effectiveVariant) {
      case 'gold-clay':
        return [
          'rgba(255, 215, 0, 0.14)',
          'rgba(27, 61, 129, 0.24)',
          'rgba(7, 10, 18, 0.88)',
        ] as const;
      case 'clay':
        return [
          'rgba(44, 92, 184, 0.28)',
          'rgba(17, 27, 51, 0.84)',
          'rgba(6, 9, 17, 0.92)',
        ] as const;
      case 'glass':
      default:
        return [
          'rgba(27, 61, 129, 0.24)',
          'rgba(12, 18, 34, 0.78)',
          'rgba(6, 9, 17, 0.88)',
        ] as const;
    }
  })();

  const topColor = isGold ? Colors.clayGoldTop : borderColor || Colors.clayTopLight;
  const leftColor = isGold ? 'rgba(255, 215, 0, 0.35)' : borderColor || Colors.clayLeftLight;
  const bottomColor = isGold ? 'rgba(130, 100, 0, 0.45)' : Colors.clayBottomShadow;
  const rightColor = isGold ? 'rgba(90, 70, 0, 0.35)' : Colors.clayRightShadow;

  return (
    <LinearGradient
      colors={gradColors}
      start={{ x: 0.08, y: 0 }}
      end={{ x: 0.92, y: 1 }}
      style={[
        styles.card,
        {
          borderTopColor: topColor,
          borderLeftColor: leftColor,
          borderBottomColor: bottomColor,
          borderRightColor: rightColor,
          shadowColor: isGold ? Colors.accentGold : '#000',
          shadowOpacity: isGold ? 0.22 : 0.48,
        },
        style,
      ]}
    >
      {useBlur && (
        <BlurView
          intensity={22}
          tint="dark"
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
      )}

      {/* Reflejo especular 3D Clay en el borde superior */}
      <LinearGradient
        colors={
          isGold
            ? ['transparent', 'rgba(255, 236, 130, 0.65)', 'transparent']
            : ['transparent', 'rgba(255, 255, 255, 0.28)', 'transparent']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.topSpecular}
        pointerEvents="none"
      />

      {/* Destello metálico periódico en tarjetas destacadas */}
      {(shimmer || isGold) && (
        <ShimmerSweep
          tintColor={isGold ? 'rgba(255, 215, 0, 0.12)' : 'rgba(255, 255, 255, 0.10)'}
        />
      )}

      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.2,
    borderBottomWidth: 1.8,
    borderRightWidth: 1.2,
    padding: 18,
    marginVertical: 8,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 16,
    elevation: 9,
  },
  topSpecular: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1.5,
  },
});
