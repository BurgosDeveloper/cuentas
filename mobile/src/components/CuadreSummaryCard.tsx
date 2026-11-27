import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { Colors } from '../theme/colors';
import { AnimatedProgressBar, CountUpNumber } from './AnimatedWidgets';

interface CuadreSummaryProps {
  pendingIncomes: number;
  pendingExpenses: number;
  cuadreNet: number;
  dateStr?: string;
  pendingCount?: number;
}

export const CuadreSummaryCard: React.FC<CuadreSummaryProps> = ({
  pendingIncomes,
  pendingExpenses,
  cuadreNet,
  dateStr = new Date().toLocaleDateString('es-ES'),
  pendingCount = 0,
}) => {
  const isPositive = cuadreNet >= 0;
  const totalVolume = pendingIncomes + pendingExpenses;
  const incomeRatio = totalVolume > 0 ? Math.round((pendingIncomes / totalVolume) * 100) : 50;

  return (
    <GlassCard isGoldHighlighted={isPositive && cuadreNet > 0} shimmer useBlur>
      <View style={styles.topRow}>
        <View style={styles.titleWrapper}>
          <Ionicons name="calculator-outline" size={18} color={Colors.accentGold} />
          <Text style={styles.titleText}>Cuadre al {dateStr}</Text>
        </View>
        <View style={styles.badge}>
          <Ionicons name="time-outline" size={11} color={Colors.accentGold} />
          <Text style={styles.badgeText}>{pendingCount} pendientes</Text>
        </View>
      </View>

      <View style={styles.mainBalanceWrapper}>
        <Text style={styles.balanceLabel}>Cuadre Neto a Liquidar</Text>
        <CountUpNumber
          value={Math.abs(cuadreNet)}
          prefix={isPositive ? '+$' : '-$'}
          decimals={2}
          locale={false}
          style={[
            styles.balanceAmount,
            { color: isPositive ? Colors.success : Colors.danger },
          ]}
        />
      </View>

      {/* Pozo Claymorphic de Cobertura de Liquidez */}
      <View style={styles.coverageWell}>
        <View style={styles.coverageLabelsRow}>
          <Text style={styles.coverageLabel}>
            Cobertura de Liquidez:{' '}
            <Text style={{ color: Colors.textPrimary, fontWeight: '900' }}>{incomeRatio}%</Text>
          </Text>
          <Text
            style={[
              styles.coverageStatus,
              { color: isPositive ? Colors.success : Colors.danger },
            ]}
          >
            {isPositive ? 'Superávit Operativo' : 'Requiere Cobertura'}
          </Text>
        </View>
        <AnimatedProgressBar
          progress={incomeRatio}
          color={isPositive ? Colors.success : Colors.danger}
          height={7}
          trackColor="rgba(255, 82, 82, 0.25)"
        />
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricWell}>
          <View style={styles.metricHeader}>
            <Ionicons name="arrow-down-circle" size={15} color={Colors.success} />
            <Text style={styles.metricLabel}>Ingresos Pendientes</Text>
          </View>
          <CountUpNumber
            value={pendingIncomes}
            prefix="+$"
            decimals={2}
            locale={false}
            style={[styles.metricValue, { color: Colors.success }]}
          />
        </View>

        <View style={styles.metricWell}>
          <View style={styles.metricHeader}>
            <Ionicons name="arrow-up-circle" size={15} color={Colors.danger} />
            <Text style={styles.metricLabel}>Egresos Pendientes</Text>
          </View>
          <CountUpNumber
            value={pendingExpenses}
            prefix="-$"
            decimals={2}
            locale={false}
            style={[styles.metricValue, { color: Colors.danger }]}
          />
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  titleText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 236, 130, 0.45)',
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0, 0, 0, 0.45)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.accentGold,
  },
  mainBalanceWrapper: {
    alignItems: 'center',
    marginVertical: 4,
  },
  balanceLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  balanceAmount: {
    fontSize: 35,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  coverageWell: {
    marginTop: 10,
    marginBottom: 12,
    gap: 6,
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    borderRadius: 14,
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  coverageLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coverageLabel: {
    fontSize: 10.5,
    color: Colors.textSecondary,
  },
  coverageStatus: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricWell: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.55)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 10.5,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 16.5,
    fontWeight: '900',
  },
});
