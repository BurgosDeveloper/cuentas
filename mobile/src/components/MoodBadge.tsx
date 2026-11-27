import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';
import { ShimmerSweep } from './AnimatedWidgets';

interface MoodBadgeProps {
  status?: 'CRITICAL' | 'NEUTRAL' | 'GOOD' | 'PROSPEROUS';
  emoji?: string;
  icon?: string;
  color?: string;
  label?: string;
  message?: string;
}

export const MoodBadge: React.FC<MoodBadgeProps> = ({
  emoji = '🙂',
  icon = 'happy-outline',
  color = Colors.success,
  label = 'Flujo Positivo',
  message,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.09,
          duration: 1300,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <LinearGradient
      colors={[`${color}2A`, 'rgba(13, 19, 34, 0.88)', 'rgba(6, 9, 17, 0.94)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        {
          borderTopColor: `${color}88`,
          borderLeftColor: `${color}55`,
          borderBottomColor: 'rgba(0, 0, 0, 0.6)',
          borderRightColor: 'rgba(0, 0, 0, 0.4)',
          shadowColor: color,
        },
      ]}
    >
      {/* Brillo superior claymorphic */}
      <LinearGradient
        colors={['transparent', `${color}99`, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.topSheen}
        pointerEvents="none"
      />
      <ShimmerSweep tintColor={`${color}1F`} pauseMs={3400} />

      <View style={styles.headerRow}>
        <Animated.View
          style={[
            styles.iconContainer,
            {
              backgroundColor: `${color}2E`,
              borderTopColor: `${color}99`,
              borderBottomColor: 'rgba(0, 0, 0, 0.5)',
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <Ionicons name={(icon as any) || 'happy-outline'} size={19} color={color} />
        </Animated.View>
        <View style={{ flex: 1 }}>
          <View style={styles.titleLine}>
            <Text style={styles.emojiText}>{emoji}</Text>
            <Text style={[styles.labelText, { color }]}>{label}</Text>
          </View>
          {message && <Text style={styles.messageText}>{message}</Text>}
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderTopWidth: 1.4,
    borderLeftWidth: 1.2,
    borderBottomWidth: 1.8,
    borderRightWidth: 1.2,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginVertical: 6,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 7,
  },
  topSheen: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1.5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderTopWidth: 1.2,
    borderBottomWidth: 1.4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiText: {
    fontSize: 16,
    marginRight: 6,
  },
  labelText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  messageText: {
    fontSize: 11.5,
    color: Colors.textSecondary,
    marginTop: 3,
    lineHeight: 15.5,
  },
});
