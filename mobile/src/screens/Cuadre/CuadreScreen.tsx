import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Animated,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { GlassCard } from '../../components/GlassCard';
import { CuadreSummaryCard } from '../../components/CuadreSummaryCard';
import { CashflowAnatomyChart } from '../../components/AnalyticsCharts';
import { MotionView, ScalePressable } from '../../components/AnimatedWidgets';
import { TransactionItem } from '../../components/TransactionItem';
import { NewTransactionModal } from './NewTransactionModal';
import { CreatorCodeModal } from '../../components/CreatorCodeModal';
import { AuditModal } from '../../components/AuditModal';
import { useFinancial } from '../../context/FinancialContext';

export const CuadreScreen: React.FC = () => {
  const { transactions, stats, isLoading, refreshAll, toggleSettled, deleteTransaction } =
    useFinancial();
  const [filter, setFilter] = useState<'pending' | 'settled' | 'all'>('pending');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<any | null>(null);
  const [deletingTx, setDeletingTx] = useState<any | null>(null);
  const [auditModalVisible, setAuditModalVisible] = useState(false);

  const fabPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(fabPulse, {
          toValue: 1,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(fabPulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [fabPulse]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filter === 'pending' && t.isSettled) return false;
      if (filter === 'settled' && !t.isSettled) return false;
      if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
      if (q) {
        const matchTitle = t.title?.toLowerCase().includes(q);
        const matchThird = t.thirdParty?.name?.toLowerCase().includes(q);
        const matchAcc = t.account?.name?.toLowerCase().includes(q);
        const matchNote = t.note?.toLowerCase().includes(q);
        return matchTitle || matchThird || matchAcc || matchNote;
      }
      return true;
    });
  }, [transactions, filter, typeFilter, searchQuery]);

  const handleOpenNew = () => {
    setEditingTx(null);
    setModalVisible(true);
  };

  const handleOpenEdit = (tx: any) => {
    setEditingTx(tx);
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <AmbientBackdrop variant="cuadre" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refreshAll}
            tintColor={Colors.accentGold}
          />
        }
      >
        {/* Cabecera del Cuadre */}
        <MotionView staggerIndex={0} from={{ opacity: 0, translateY: -12 }}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.headerTitle}>CUADRE DIARIO</Text>
              <Text style={styles.headerSubtitle}>Control de Flujo, Edición & Auditoría</Text>
            </View>
            <View style={styles.headerButtons}>
              <ScalePressable
                style={styles.analyticsToggleBtn}
                onPress={() => setShowAnalytics((v) => !v)}
                scaleTo={0.9}
                haptic
              >
                <Ionicons
                  name={showAnalytics ? 'pie-chart' : 'pie-chart-outline'}
                  size={17}
                  color={Colors.accentGold}
                />
              </ScalePressable>
              <ScalePressable
                style={styles.auditBtn}
                onPress={() => setAuditModalVisible(true)}
                scaleTo={0.92}
                haptic
              >
                <Ionicons name="shield-checkmark" size={16} color={Colors.accentGold} />
                <Text style={styles.auditBtnText}>Bitácora</Text>
              </ScalePressable>
            </View>
          </View>
        </MotionView>

        {/* Resumen Superior */}
        <MotionView staggerIndex={1}>
          <CuadreSummaryCard
            pendingIncomes={stats?.cuadre?.pendingIncomes || 0}
            pendingExpenses={stats?.cuadre?.pendingExpenses || 0}
            cuadreNet={stats?.cuadre?.cuadreNet || 0}
            pendingCount={stats?.cuadre?.pendingCount || 0}
          />
        </MotionView>

        {/* Gráfica de Anatomía de Movimientos */}
        {showAnalytics && transactions.length > 0 && (
          <MotionView staggerIndex={2}>
            <GlassCard useBlur>
              <CashflowAnatomyChart
                transactions={
                  filteredTransactions.length > 0 ? filteredTransactions : transactions
                }
              />
            </GlassCard>
          </MotionView>
        )}

        {/* Buscador Rápido y Filtros */}
        <MotionView staggerIndex={3}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={17} color={Colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por concepto, tercero, banco..."
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={17} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.segmentContainer}>
            <TouchableOpacity
              style={[styles.segmentBtn, filter === 'pending' && styles.segmentBtnActive]}
              onPress={() => setFilter('pending')}
            >
              <Ionicons
                name="time-outline"
                size={14}
                color={filter === 'pending' ? Colors.bgDark : Colors.textSecondary}
              />
              <Text
                style={[
                  styles.segmentText,
                  filter === 'pending' && styles.segmentTextActive,
                ]}
              >
                Pendientes ({stats?.cuadre?.pendingCount || 0})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segmentBtn, filter === 'settled' && styles.segmentBtnActive]}
              onPress={() => setFilter('settled')}
            >
              <Ionicons
                name="checkmark-done"
                size={14}
                color={filter === 'settled' ? Colors.bgDark : Colors.textSecondary}
              />
              <Text
                style={[
                  styles.segmentText,
                  filter === 'settled' && styles.segmentTextActive,
                ]}
              >
                Saldados ({stats?.settled?.settledCount || 0})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segmentBtn, filter === 'all' && styles.segmentBtnActive]}
              onPress={() => setFilter('all')}
            >
              <Text
                style={[
                  styles.segmentText,
                  filter === 'all' && styles.segmentTextActive,
                ]}
              >
                Todos ({transactions.length})
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.typeFilterRow}>
            {(['ALL', 'INCOME', 'EXPENSE'] as const).map((t) => {
              const active = typeFilter === t;
              const label =
                t === 'ALL'
                  ? 'Todos los Tipos'
                  : t === 'INCOME'
                  ? 'Solo Ingresos (+)'
                  : 'Solo Egresos (-)';
              const activeColor =
                t === 'INCOME'
                  ? Colors.success
                  : t === 'EXPENSE'
                  ? Colors.danger
                  : Colors.accentGold;
              return (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.typeChip,
                    active && {
                      backgroundColor: `${activeColor}22`,
                      borderColor: activeColor,
                    },
                  ]}
                  onPress={() => setTypeFilter(t)}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      active && { color: activeColor, fontWeight: '800' },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </MotionView>

        {/* Listado de Transacciones */}
        <MotionView staggerIndex={4}>
          <View style={styles.listContainer}>
            {filteredTransactions.length === 0 ? (
              <GlassCard>
                <View style={styles.emptyContainer}>
                  <Ionicons name="document-text-outline" size={38} color={Colors.textMuted} />
                  <Text style={styles.emptyTitle}>No hay movimientos en esta vista</Text>
                  <Text style={styles.emptySubtitle}>
                    Presiona el botón dorado (+) para agregar ingresos o egresos al cuadre.
                  </Text>
                </View>
              </GlassCard>
            ) : (
              filteredTransactions.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  onToggleSettled={toggleSettled}
                  onEdit={handleOpenEdit}
                  onDelete={(item) => setDeletingTx(item)}
                />
              ))
            )}
          </View>
        </MotionView>
      </ScrollView>

      {/* Botón Flotante 3D Claymorphic Dorado con Halo Pulsante */}
      <View style={styles.fabAnchor}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fabHalo,
            {
              opacity: fabPulse.interpolate({
                inputRange: [0, 0.7, 1],
                outputRange: [0.55, 0.15, 0],
              }),
              transform: [
                {
                  scale: fabPulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.48],
                  }),
                },
              ],
            },
          ]}
        />
        <ScalePressable onPress={handleOpenNew} scaleTo={0.88} haptic style={styles.fabShadow}>
          <LinearGradient
            colors={['#FFEA85', '#FFD700', '#C9A200']}
            start={{ x: 0.15, y: 0 }}
            end={{ x: 0.85, y: 1 }}
            style={styles.fabClay}
          >
            <View style={styles.fabSpecular} />
            <Ionicons name="add" size={30} color={Colors.bgDark} />
          </LinearGradient>
        </ScalePressable>
      </View>

      <NewTransactionModal
        visible={modalVisible}
        editingTransaction={editingTx}
        onClose={() => {
          setModalVisible(false);
          setEditingTx(null);
        }}
      />

      <CreatorCodeModal
        visible={!!deletingTx}
        title="Eliminar Movimiento"
        subtitle={
          deletingTx
            ? `Se eliminará "${deletingTx.title}" ($${deletingTx.amountOriginal.toFixed(
                2
              )} ${deletingTx.currency}), se revertirá el saldo en la cuenta y quedará guardado en la Papelera de Auditoría BD.`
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

      <AuditModal
        visible={auditModalVisible}
        onClose={() => setAuditModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 125,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.accentGold,
    letterSpacing: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  analyticsToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(27, 61, 129, 0.34)',
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayTopLight,
    borderBottomWidth: 1.4,
    borderBottomColor: Colors.clayBottomShadow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  auditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 13,
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.4,
    borderBottomColor: 'rgba(0, 0, 0, 0.5)',
  },
  auditBtnText: {
    color: Colors.accentGold,
    fontSize: 12,
    fontWeight: '800',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.72)',
    borderRadius: 14,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(0, 0, 0, 0.6)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 12,
    height: 44,
    marginTop: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 13,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(4, 7, 15, 0.68)',
    borderRadius: 14,
    padding: 4,
    marginTop: 10,
    marginBottom: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    borderRadius: 10,
  },
  segmentBtnActive: {
    backgroundColor: Colors.accentGold,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    color: Colors.bgDark,
    fontWeight: '900',
  },
  typeFilterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  typeChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    alignItems: 'center',
  },
  typeChipText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  listContainer: {
    marginTop: 2,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySubtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  fabAnchor: {
    position: 'absolute',
    bottom: 94,
    right: 20,
    width: 62,
    height: 62,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabHalo: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.accentGold,
  },
  fabShadow: {
    width: 60,
    height: 60,
    borderRadius: 30,
    shadowColor: Colors.accentGold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 12,
    elevation: 12,
  },
  fabClay: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderTopWidth: 1.8,
    borderTopColor: 'rgba(255, 255, 255, 0.78)',
    borderLeftWidth: 1.2,
    borderLeftColor: 'rgba(255, 255, 255, 0.5)',
    borderBottomWidth: 2.2,
    borderBottomColor: 'rgba(110, 84, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fabSpecular: {
    position: 'absolute',
    top: 2,
    width: 28,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
});
