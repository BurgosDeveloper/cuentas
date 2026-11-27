import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';
import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { GlassCard } from '../../components/GlassCard';
import { MoodBadge } from '../../components/MoodBadge';
import { CuadreSummaryCard } from '../../components/CuadreSummaryCard';
import { AccountCard } from '../../components/AccountCard';
import { FinancialChart } from '../../components/FinancialChart';
import {
  PortfolioDistributionChart,
  CashflowAnatomyChart,
} from '../../components/AnalyticsCharts';
import {
  MotionView,
  PulseIndicator,
  ScalePressable,
  ClayButton,
} from '../../components/AnimatedWidgets';
import { TransactionItem } from '../../components/TransactionItem';
import { NewTransactionModal } from '../Cuadre/NewTransactionModal';
import { TransferModal } from '../Accounts/TransferModal';
import { CreatorCodeModal } from '../../components/CreatorCodeModal';
import { AdjustBalanceModal } from '../Accounts/AdjustBalanceModal';
import { AuditModal } from '../../components/AuditModal';
import { useFinancial } from '../../context/FinancialContext';
import { useAuth } from '../../context/AuthContext';

export const DashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const {
    stats,
    accounts,
    transactions,
    isLoading,
    refreshAll,
    toggleSettled,
    deleteTransaction,
    isOffline,
  } = useFinancial();
  const { lock } = useAuth();

  const [newTxVisible, setNewTxVisible] = useState(false);
  const [transferVisible, setTransferVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<any | null>(null);
  const [deletingTx, setDeletingTx] = useState<any | null>(null);
  const [adjustingAcc, setAdjustingAcc] = useState<any | null>(null);
  const [auditVisible, setAuditVisible] = useState(false);

  const recentTransactions = transactions.slice(0, 6);

  return (
    <View style={styles.container}>
      <AmbientBackdrop variant="dashboard" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refreshAll}
            tintColor={Colors.accentGold}
          />
        }
      >
        {/* Top Header */}
        <MotionView staggerIndex={0} from={{ opacity: 0, translateY: -12 }}>
          <View style={styles.topHeader}>
            <View style={styles.brandRow}>
              <View style={styles.logoMedallion}>
                <Image
                  source={require('../../../assets/logos/logix_diminuto_logo.png')}
                  style={styles.brandLogo}
                  resizeMode="contain"
                />
              </View>
              <View>
                <Text style={styles.brandTitle}>CUENTAS</Text>
                <View style={styles.statusRow}>
                  <PulseIndicator
                    color={isOffline ? Colors.warning : Colors.success}
                    size={7}
                  />
                  <Text style={styles.statusText}>
                    {isOffline ? 'Modo Offline (Lectura)' : '100% Realtime • Protegido'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.headerActions}>
              <ScalePressable
                style={styles.iconBtn}
                onPress={() => setAuditVisible(true)}
                scaleTo={0.9}
                haptic
              >
                <Ionicons name="shield-checkmark-outline" size={20} color={Colors.accentGold} />
              </ScalePressable>
              <ScalePressable style={styles.iconBtn} onPress={lock} scaleTo={0.9} haptic>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.accentGold} />
              </ScalePressable>
            </View>
          </View>
        </MotionView>

        {/* Estado de Ánimo Financiero */}
        {stats?.mood && (
          <MotionView staggerIndex={1}>
            <MoodBadge
              status={stats.mood.status}
              emoji={stats.mood.emoji}
              icon={stats.mood.icon}
              color={stats.mood.color}
              label={stats.mood.label}
              message={stats.mood.message}
            />
          </MotionView>
        )}

        {/* Resumen del Cuadre */}
        <MotionView staggerIndex={2}>
          <CuadreSummaryCard
            pendingIncomes={stats?.cuadre?.pendingIncomes || 0}
            pendingExpenses={stats?.cuadre?.pendingExpenses || 0}
            cuadreNet={stats?.cuadre?.cuadreNet || 0}
            pendingCount={stats?.cuadre?.pendingCount || 0}
          />
        </MotionView>

        {/* Barra de Acciones Rápidas Claymorphic 3D */}
        <MotionView staggerIndex={3}>
          <View style={styles.quickActionsRow}>
            <ClayButton
              title="Nuevo"
              icon="add-circle"
              variant="gold"
              shimmer
              compact
              onPress={() => {
                setEditingTx(null);
                setNewTxVisible(true);
              }}
              style={{ flex: 1.2 }}
            />
            <ClayButton
              title="Traspasar"
              icon="swap-horizontal"
              variant="navy"
              compact
              onPress={() => setTransferVisible(true)}
              style={{ flex: 1 }}
            />
            <ClayButton
              title="Auditoría"
              icon="shield-checkmark"
              variant="glass"
              compact
              onPress={() => setAuditVisible(true)}
              style={{ flex: 1 }}
            />
          </View>
        </MotionView>

        {/* Billeteras y Cuentas Principales */}
        <MotionView staggerIndex={4}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Billeteras & Cuentas</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Cuentas')}>
              <Text style={styles.seeAllText}>Ver todas</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.accountsGrid}>
            {accounts.map((acc) => (
              <AccountCard
                key={acc.id}
                name={acc.name}
                currency={acc.currency}
                balance={acc.balance}
                color={acc.color}
                icon={acc.icon}
                onAdjustPress={() => setAdjustingAcc(acc)}
                onTransferPress={() => setAdjustingAcc(acc)}
              />
            ))}
          </View>
        </MotionView>

        {/* Gráfica de Productividad Financiera 3-en-1 */}
        <MotionView staggerIndex={5}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="bar-chart" size={16} color={Colors.accentGold} />
              <Text style={styles.sectionTitle}>Productividad Financiera (7 Días)</Text>
            </View>
            <Text style={styles.sectionBadge}>Interactivo</Text>
          </View>
          <GlassCard useBlur>
            <FinancialChart
              data={stats?.chartDaily || []}
              transactions={transactions}
              cuadreStats={stats?.cuadre}
              settledStats={stats?.settled}
            />
          </GlassCard>
        </MotionView>

        {/* Gráficas Analíticas: Distribución Patrimonial & Anatomía */}
        <MotionView staggerIndex={6}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="pie-chart" size={16} color={Colors.accentGold} />
              <Text style={styles.sectionTitle}>Inteligencia & Distribución Financiera</Text>
            </View>
          </View>
          <GlassCard>
            <PortfolioDistributionChart accounts={accounts} />
          </GlassCard>
          <GlassCard>
            <CashflowAnatomyChart transactions={transactions} />
          </GlassCard>
        </MotionView>

        {/* Movimientos Recientes */}
        <MotionView staggerIndex={7}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Últimos Movimientos</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Cuadre')}>
              <Text style={styles.seeAllText}>Ver Cuadre</Text>
            </TouchableOpacity>
          </View>

          {recentTransactions.length === 0 ? (
            <GlassCard>
              <Text style={styles.emptyText}>No hay movimientos registrados aún.</Text>
            </GlassCard>
          ) : (
            recentTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                onToggleSettled={toggleSettled}
                onEdit={(item) => setEditingTx(item)}
                onDelete={(item) => setDeletingTx(item)}
              />
            ))
          )}
        </MotionView>
      </ScrollView>

      <NewTransactionModal
        visible={newTxVisible || !!editingTx}
        editingTransaction={editingTx}
        onClose={() => {
          setNewTxVisible(false);
          setEditingTx(null);
        }}
      />

      <TransferModal
        visible={transferVisible}
        onClose={() => setTransferVisible(false)}
      />

      <CreatorCodeModal
        visible={!!deletingTx}
        title="Eliminar Movimiento"
        subtitle={
          deletingTx
            ? `Se eliminará "${deletingTx.title}" ($${deletingTx.amountOriginal.toFixed(
                2
              )} ${deletingTx.currency}) y quedará respaldado en la Bitácora de Auditoría BD.`
            : ''
        }
        actionLabel="Confirmar Eliminación"
        isDestructive
        onClose={() => setDeletingTx(null)}
        onConfirm={async (masterCode, reason) => {
          if (deletingTx) {
            await deleteTransaction(deletingTx.id, masterCode, reason);
          }
        }}
      />

      <AdjustBalanceModal
        visible={!!adjustingAcc}
        account={adjustingAcc}
        onClose={() => setAdjustingAcc(null)}
      />

      <AuditModal visible={auditVisible} onClose={() => setAuditVisible(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 110,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoMedallion: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: 'rgba(27, 61, 129, 0.32)',
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.4,
    borderBottomColor: Colors.clayBottomShadow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogo: {
    width: 30,
    height: 30,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.accentGold,
    letterSpacing: 2.2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(27, 61, 129, 0.34)',
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayTopLight,
    borderBottomWidth: 1.4,
    borderBottomColor: Colors.clayBottomShadow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  sectionBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.accentGold,
    backgroundColor: 'rgba(255, 215, 0, 0.14)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  seeAllText: {
    fontSize: 12,
    color: Colors.accentGold,
    fontWeight: '700',
  },
  accountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    padding: 10,
  },
});
