import React, { useEffect, useRef } from 'react';
import {
  Modal,
  StyleSheet,
  View,
  Animated,
  Easing,
  TouchableWithoutFeedback,
  DimensionValue,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors } from '../theme/colors';

interface GlassSheetModalProps {
  visible: boolean;
  onClose: () => void;
  mode?: 'sheet' | 'dialog';
  accentColor?: string;
  maxHeight?: DimensionValue;
  children: React.ReactNode;
}

export const GlassSheetModal: React.FC<GlassSheetModalProps> = ({
  visible,
  onClose,
  mode = 'sheet',
  accentColor = Colors.accentGold,
  maxHeight = '92%',
  children,
}) => {
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(mode === 'sheet' ? 80 : 24)).current;
  const scale = useRef(new Animated.Value(mode === 'sheet' ? 0.98 : 0.9)).current;

  useEffect(() => {
    if (visible) {
      backdropOpacity.setValue(0);
      translateY.setValue(mode === 'sheet' ? 80 : 24);
      scale.setValue(mode === 'sheet' ? 0.98 : 0.9);

      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          tension: 68,
          friction: 9,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          tension: 74,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, mode, backdropOpacity, translateY, scale]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={[styles.root, mode === 'dialog' ? styles.rootDialog : styles.rootSheet]}>
        {/* Backdrop con Blur + Fade */}
        <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: backdropOpacity }]}>
          <BlurView intensity={26} tint="dark" style={StyleSheet.absoluteFillObject} />
          <View style={styles.darkTint} />
          <TouchableWithoutFeedback onPress={onClose}>
            <View style={StyleSheet.absoluteFillObject} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* Contenedor Glass-Clay Animado */}
        <Animated.View
          style={[
            mode === 'sheet' ? styles.sheetWrapper : styles.dialogWrapper,
            {
              maxHeight,
              opacity: backdropOpacity,
              transform: [{ translateY }, { scale }],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(24, 42, 86, 0.94)', 'rgba(11, 17, 32, 0.97)', 'rgba(6, 9, 17, 0.99)']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={[
              mode === 'sheet' ? styles.sheetCard : styles.dialogCard,
              {
                borderTopColor: `${accentColor}AA`,
                borderLeftColor: 'rgba(255, 255, 255, 0.18)',
                borderRightColor: 'rgba(0, 0, 0, 0.5)',
                borderBottomColor: 'rgba(0, 0, 0, 0.7)',
              },
            ]}
          >
            {/* Reflejo superior brillante */}
            <LinearGradient
              colors={['transparent', `${accentColor}CC`, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.topGlowLine}
              pointerEvents="none"
            />

            {mode === 'sheet' && (
              <View style={styles.dragPillWrapper}>
                <View style={styles.dragPill} />
              </View>
            )}

            {children}
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  rootSheet: {
    justifyContent: 'flex-end',
  },
  rootDialog: {
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  darkTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4, 7, 15, 0.72)',
  },
  sheetWrapper: {
    width: '100%',
  },
  dialogWrapper: {
    width: '100%',
  },
  sheetCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1.6,
    borderLeftWidth: 1.2,
    borderRightWidth: 1.2,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 16,
  },
  dialogCard: {
    borderRadius: 26,
    borderTopWidth: 1.6,
    borderLeftWidth: 1.2,
    borderRightWidth: 1.2,
    borderBottomWidth: 2,
    padding: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 16,
  },
  topGlowLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 2,
  },
  dragPillWrapper: {
    alignItems: 'center',
    marginBottom: 10,
  },
  dragPill: {
    width: 44,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
});
