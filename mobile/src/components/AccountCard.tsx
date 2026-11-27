import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Colors } from '../theme/colors';
import { ScalePressable, CountUpNumber } from './AnimatedWidgets';

interface AccountCardProps {
  name: string;
  currency: 'USD' | 'VES' | 'COP';
  balance: number;
  color?: string;
  icon?: string;
  onTransferPress?: () => void;
  onAdjustPress?: () => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  name,
  currency,
  balance,
  color = Colors.primary,
  icon = 'wallet-outline',
  onTransferPress,
  onAdjustPress,
}) => {
  const getCurrencySymbol = () => {
    switch (currency) {
      case 'USD':
        return '$';
      case 'VES':
        return 'Bs';
      case 'COP':
        return 'COP $';
    }
  };

  const handlePress = () => {
    Haptics.selectionAsync().catch(() => {});
    if (onAdjustPress) onAdjustPress();
    else if (onTransferPress) onTransferPress();
  };

  return (
    <ScalePressable
      style={styles.cardOuter}
      onPress={handlePress}
      scaleTo={0.95}
      haptic
    >
      <LinearGradient
        colors={['rgba(22, 34, 66, 0.85)', 'rgba(7, 10, 18, 0.95)']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.card}
      >
        {/* Resplandor Radial de Esquina según color de cuenta */}
        <View style={styles.cornerGlow} pointerEvents="none">
          <Svg width={110} height={110}>
            <Defs>
              <RadialGradient id="accCornerGlow" cx="80%" cy="20%" r="65%">
                <Stop offset="0%" stopColor={color} stopOpacity="0.32" />
                <Stop offset="100%" stopColor={color} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="88" cy="22" r="70" fill="url(#accCornerGlow)" />
          </Svg>
        </View>

        {/* Línea especular superior */}
        <LinearGradient
          colors={['transparent', `${color}AA`, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.topSheen}
          pointerEvents="none"
        />

        <View style={styles.topRow}>
          <View
            style={[
              styles.iconWrapper,
              {
                backgroundColor: `${color}2A`,
                borderTopColor: `${color}88`,
                borderBottomColor: 'rgba(0,0,0,0.5)',
              },
            ]}
          >
            <Ionicons name={(icon as any) || 'wallet-outline'} size={16} color={color} />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {onTransferPress && (
            <TouchableOpacity
              style={styles.transferBtn}
              onPress={handlePress}
              activeOpacity={0.7}
            >
              <Ionicons name="options-outline" size={14} color={Colors.accentGold} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.balanceWrapper}>
          <Text style={styles.symbol}>{getCurrencySymbol()} </Text>
          <CountUpNumber
            value={balance}
            decimals={2}
            locale
            style={styles.balance}
            numberOfLines={1}
            adjustsFontSizeToFit
          />
        </View>

        <View style={styles.footerRow}>
          <View style={[styles.currPill, { borderColor: `${color}66` }]}>
            <Text style={[styles.currPillText, { color }]}>{currency}</Text>
          </View>
          <Text style={styles.tapHint}>Ajustar</Text>
        </View>
      </LinearGradient>
    </ScalePressable>
  );
};

const styles = StyleSheet.create({
  cardOuter: {
    width: '48.2%',
    marginVertical: 5,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    borderRadius: 20,
    borderTopWidth: 1.4,
    borderTopColor: Colors.clayTopLight,
    borderLeftWidth: 1.2,
    borderLeftColor: Colors.clayLeftLight,
    borderBottomWidth: 1.8,
    borderBottomColor: Colors.clayBottomShadow,
    borderRightWidth: 1.2,
    borderRightColor: Colors.clayRightShadow,
    padding: 13,
    overflow: 'hidden',
  },
  cornerGlow: {
    position: 'absolute',
    top: -10,
    right: -10,
  },
  topSheen: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1.5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderTopWidth: 1,
    borderBottomWidth: 1.2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    flex: 1,
  },
  transferBtn: {
    padding: 3,
  },
  balanceWrapper: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 7,
  },
  symbol: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.accentGold,
  },
  balance: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  currPillText: {
    fontSize: 9,
    fontWeight: '800',
  },
  tapHint: {
    fontSize: 9.5,
    color: Colors.textMuted,
    fontWeight: '700',
  },
});
