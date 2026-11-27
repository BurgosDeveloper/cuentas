import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../theme/colors';
import { BouncyCheck, ScalePressable } from './AnimatedWidgets';

interface Split {
  id: string;
  amount: number;
  thirdPartyId?: string;
  thirdParty?: { name: string };
  note?: string;
}

interface TransactionItemProps {
  transaction: {
    id: string;
    title: string;
    type: 'INCOME' | 'EXPENSE';
    amountOriginal: number;
    currency: 'USD' | 'VES' | 'COP';
    exchangeRate: number;
    amountUSD: number;
    isSettled: boolean;
    date: string;
    note?: string | null;
    accountId?: string;
    thirdPartyId?: string | null;
    projectId?: string | null;
    account?: { name: string; color?: string };
    thirdParty?: { name: string };
    project?: { name: string };
    splits?: Split[];
  };
  onToggleSettled: (id: string, currentSettled: boolean) => void;
  onPress?: () => void;
  onEdit?: (transaction: any) => void;
  onDelete?: (transaction: any) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onToggleSettled,
  onPress,
  onEdit,
  onDelete,
}) => {
  const isIncome = transaction.type === 'INCOME';
  const isSettled = transaction.isSettled;
  const accentColor = isIncome ? Colors.success : Colors.danger;

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggleSettled(transaction.id, !isSettled);
  };

  const splitSummary =
    transaction.splits && transaction.splits.length > 0
      ? '-> ' +
        transaction.splits
          .map((s) => `${s.thirdParty?.name || 'Tercero'} $${s.amount}`)
          .join(' - ')
      : null;

  const formattedDate = (() => {
    try {
      const d = new Date(transaction.date);
      return d.toLocaleDateString('es-VE', { day: '2-digit', month: 'short' });
    } catch {
      return '';
    }
  })();

  return (
    <LinearGradient
      colors={
        isSettled
          ? ['rgba(12, 17, 30, 0.55)', 'rgba(6, 9, 17, 0.72)']
          : ['rgba(27, 61, 129, 0.20)', 'rgba(10, 15, 28, 0.88)']
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, isSettled && styles.cardSettled]}
    >
      {/* Píldora luminosa izquierda (Clay Accent Pill) */}
      <LinearGradient
        colors={isIncome ? ['#69F0AE', '#00E676'] : ['#FF8A80', '#FF5252']}
        style={[styles.leftAccentPill, { shadowColor: accentColor }]}
      />

      {/* Specular Highlight Superior */}
      <View style={styles.topSheen} pointerEvents="none" />

      <TouchableOpacity
        style={styles.checkboxTouch}
        onPress={handleToggle}
        activeOpacity={0.7}
      >
        <BouncyCheck checked={isSettled} size={23} activeColor={Colors.accentGold} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.contentTouch}
        onPress={() => (onEdit ? onEdit(transaction) : onPress?.())}
        activeOpacity={0.8}
      >
        <View style={styles.topRow}>
          <Text
            style={[styles.title, isSettled && styles.titleSettled]}
            numberOfLines={1}
          >
            {transaction.title}
          </Text>

          <Text
            style={[
              styles.amountText,
              { color: accentColor },
              isSettled && styles.amountSettled,
            ]}
          >
            {isIncome ? '+' : '-'}${transaction.amountOriginal.toFixed(2)}
            {transaction.currency !== 'USD' && (
              <Text style={styles.currencyCode}> {transaction.currency}</Text>
            )}
          </Text>
        </View>

        {splitSummary ? (
          <Text style={styles.splitText} numberOfLines={1}>
            {splitSummary}
          </Text>
        ) : transaction.thirdParty ? (
          <Text style={styles.splitText} numberOfLines={1}>
            {`-> ${transaction.thirdParty.name}`}
          </Text>
        ) : null}

        {transaction.note ? (
          <Text style={styles.noteText} numberOfLines={1}>
            {transaction.note}
          </Text>
        ) : null}

        <View style={styles.bottomRow}>
          <View style={styles.tagsContainer}>
            {transaction.account && (
              <View style={styles.tagBadge}>
                <Ionicons name="wallet-outline" size={10} color={Colors.textSecondary} />
                <Text style={styles.tagText}>{transaction.account.name}</Text>
              </View>
            )}
            {transaction.project && (
              <View style={[styles.tagBadge, styles.projectBadge]}>
                <Ionicons name="briefcase-outline" size={10} color={Colors.accentGold} />
                <Text style={[styles.tagText, { color: Colors.accentGold }]}>
                  {transaction.project.name}
                </Text>
              </View>
            )}
            {formattedDate ? <Text style={styles.dateBadge}>{formattedDate}</Text> : null}
          </View>

          {transaction.currency !== 'USD' && (
            <Text style={styles.equivUsd}>≈ ${transaction.amountUSD.toFixed(2)} USD</Text>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.actionsColumn}>
        {onEdit && (
          <ScalePressable
            style={styles.actionButton}
            onPress={() => onEdit(transaction)}
            scaleTo={0.86}
            haptic
          >
            <Ionicons name="create-outline" size={15} color={Colors.accentGold} />
          </ScalePressable>
        )}
        {onDelete && (
          <ScalePressable
            style={[styles.actionButton, styles.deleteBtn]}
            onPress={() => onDelete(transaction)}
            scaleTo={0.86}
            haptic
          >
            <Ionicons name="trash-outline" size={15} color={Colors.danger} />
          </ScalePressable>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayTopLight,
    borderLeftWidth: 1,
    borderLeftColor: Colors.clayLeftLight,
    borderBottomWidth: 1.6,
    borderBottomColor: Colors.clayBottomShadow,
    borderRightWidth: 1,
    borderRightColor: Colors.clayRightShadow,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 10,
    marginVertical: 5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    elevation: 5,
  },
  cardSettled: {
    opacity: 0.68,
  },
  leftAccentPill: {
    width: 4.5,
    height: '78%',
    borderRadius: 3,
    marginRight: 6,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 5,
  },
  topSheen: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  checkboxTouch: {
    padding: 5,
    marginRight: 5,
  },
  contentTouch: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  titleSettled: {
    textDecorationLine: 'line-through',
    color: Colors.textSecondary,
  },
  amountText: {
    fontSize: 15.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  amountSettled: {
    opacity: 0.75,
  },
  currencyCode: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  splitText: {
    fontSize: 12,
    color: Colors.accentGold,
    marginTop: 2,
    fontWeight: '600',
  },
  noteText: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    fontStyle: 'italic',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 7,
  },
  projectBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.12)',
    borderTopColor: 'rgba(255, 215, 0, 0.35)',
  },
  tagText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  dateBadge: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  equivUsd: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  actionsColumn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
    gap: 5,
  },
  actionButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 215, 0, 0.3)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtn: {
    backgroundColor: 'rgba(255, 82, 82, 0.12)',
    borderTopColor: 'rgba(255, 82, 82, 0.32)',
  },
});
