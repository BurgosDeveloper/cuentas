import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../theme/colors';
import { ScalePressable, ShakeView, PulseIndicator } from './AnimatedWidgets';

interface PinPadProps {
  onPinComplete: (pin: string) => void;
  onBiometricPress?: () => void;
  hasBiometrics?: boolean;
  pinLength?: number;
  shakeTrigger?: number;
}

const PinDot: React.FC<{ isFilled: boolean }> = ({ isFilled }) => {
  const scale = useRef(new Animated.Value(isFilled ? 1.15 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isFilled ? 1.18 : 1,
      friction: 5,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [isFilled, scale]);

  return (
    <Animated.View
      style={[
        styles.dot,
        isFilled ? styles.dotFilled : styles.dotEmpty,
        { transform: [{ scale }] },
      ]}
    />
  );
};

export const PinPad: React.FC<PinPadProps> = ({
  onPinComplete,
  onBiometricPress,
  hasBiometrics = true,
  pinLength = 6,
  shakeTrigger = 0,
}) => {
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (shakeTrigger > 0) {
      setPin('');
    }
  }, [shakeTrigger]);

  const handleKeyPress = (num: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (pin.length < pinLength) {
      const nextPin = pin + num;
      setPin(nextPin);
      if (nextPin.length === pinLength) {
        onPinComplete(nextPin);
      }
    }
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };

  const handleBiometrics = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (onBiometricPress) {
      onBiometricPress();
    }
  };

  const renderDots = () => {
    const dots = [];
    for (let i = 0; i < pinLength; i++) {
      dots.push(<PinDot key={i} isFilled={i < pin.length} />);
    }
    return (
      <ShakeView shakeTrigger={shakeTrigger}>
        <View style={styles.dotsRow}>{dots}</View>
      </ShakeView>
    );
  };

  const renderKey = (num: string) => (
    <ScalePressable
      key={num}
      onPress={() => handleKeyPress(num)}
      scaleTo={0.89}
      translateYOnPress={2}
      style={styles.keyShadow}
    >
      <LinearGradient
        colors={['rgba(44, 92, 184, 0.36)', 'rgba(13, 19, 34, 0.90)']}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={styles.keyButton}
      >
        <View style={styles.keySpecular} pointerEvents="none" />
        <Text style={styles.keyText}>{num}</Text>
      </LinearGradient>
    </ScalePressable>
  );

  return (
    <View style={styles.container}>
      {renderDots()}

      <View style={styles.grid}>
        <View style={styles.row}>
          {renderKey('1')}
          {renderKey('2')}
          {renderKey('3')}
        </View>
        <View style={styles.row}>
          {renderKey('4')}
          {renderKey('5')}
          {renderKey('6')}
        </View>
        <View style={styles.row}>
          {renderKey('7')}
          {renderKey('8')}
          {renderKey('9')}
        </View>
        <View style={styles.row}>
          {hasBiometrics ? (
            <ScalePressable
              onPress={handleBiometrics}
              scaleTo={0.9}
              style={styles.keyButtonAction}
            >
              <View style={styles.bioHaloWrap}>
                <PulseIndicator color={Colors.accentGold} size={26} />
                <LinearGradient
                  colors={['rgba(255, 215, 0, 0.24)', 'rgba(15, 23, 46, 0.88)']}
                  style={styles.bioClayCircle}
                >
                  <Ionicons name="finger-print" size={28} color={Colors.accentGold} />
                </LinearGradient>
              </View>
            </ScalePressable>
          ) : (
            <View style={styles.keyButtonAction} />
          )}

          {renderKey('0')}

          <ScalePressable
            onPress={handleDelete}
            scaleTo={0.88}
            style={styles.keyButtonAction}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.08)', 'rgba(10, 15, 28, 0.72)']}
              style={styles.delClayCircle}
            >
              <Ionicons name="backspace-outline" size={25} color={Colors.textSecondary} />
            </LinearGradient>
          </ScalePressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 15,
    marginVertical: 22,
    alignItems: 'center',
  },
  dot: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
  },
  dotEmpty: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  dotFilled: {
    backgroundColor: Colors.accentGold,
    borderWidth: 1.2,
    borderColor: '#FFF4B8',
    shadowColor: Colors.accentGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 6,
  },
  grid: {
    width: '82%',
    maxWidth: 320,
    marginTop: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 9,
  },
  keyShadow: {
    width: 74,
    height: 74,
    borderRadius: 37,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 7,
  },
  keyButton: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.28)',
    borderLeftWidth: 1.2,
    borderLeftColor: 'rgba(255, 255, 255, 0.16)',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0, 0, 0, 0.65)',
    borderRightWidth: 1.2,
    borderRightColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  keySpecular: {
    position: 'absolute',
    top: 2,
    width: 34,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
  },
  keyText: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  keyButtonAction: {
    width: 74,
    height: 74,
    borderRadius: 37,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bioHaloWrap: {
    width: 68,
    height: 68,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bioClayCircle: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderTopWidth: 1.4,
    borderTopColor: Colors.clayGoldTop,
    borderLeftWidth: 1.1,
    borderLeftColor: 'rgba(255, 215, 0, 0.35)',
    borderBottomWidth: 1.8,
    borderBottomColor: 'rgba(0, 0, 0, 0.6)',
    borderRightWidth: 1.1,
    borderRightColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  delClayCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(255, 255, 255, 0.16)',
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
