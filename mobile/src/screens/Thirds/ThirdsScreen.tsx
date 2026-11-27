import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { GlassCard } from '../../components/GlassCard';
import { GlassSheetModal } from '../../components/GlassSheetModal';
import { ThirdsBalanceChart } from '../../components/AnalyticsCharts';
import {
  MotionView,
  ClayButton,
  ScalePressable,
  CountUpNumber,
} from '../../components/AnimatedWidgets';
import { NewThirdModal } from './NewThirdModal';
import { CreatorCodeModal } from '../../components/CreatorCodeModal';
import { useFinancial } from '../../context/FinancialContext';
import { apiRequest } from '../../api/client';

export const ThirdsScreen: React.FC = () => {
  const { thirds, isLoading, refreshAll, deleteThird } = useFinancial();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingThird, setEditingThird] = useState<any | null>(null);
  const [deletingThird, setDeletingThird] = useState<any | null>(null);

  const [statementThird, setStatementThird] = useState<any | null>(null);
  const [statementData, setStatementData] = useState<any | null>(null);
  const [statementLoading, setStatementLoading] = useState(false);

  const handleOpenStatement = async (third: any) => {
    setStatementThird(third);
    setStatementLoading(true);
    setStatementData(null);
    try {
      const res = await apiRequest<any>(`/api/thirds/${third.id}/statement`, {
        cacheKey: `third_stmt_${third.id}`,
      });
      setStatementData(res.data);
    } catch {
      // Silencioso
    } finally {
      setStatementLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AmbientBackdrop variant="thirds" />

      <ScrollView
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
        <MotionView staggerIndex={0} from={{ opacity: 0, translateY: -12 }}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>TERCEROS & DEUDAS</Text>
            <Text style={styles.headerSubtitle}>
              Cuentas por Cobrar y Pagar • Toca un tercero para ver su Estado de Cuenta
            </Text>
          </View>
        </MotionView>

        {thirds.length > 0 && (
          <MotionView staggerIndex={1}>
            <GlassCard useBlur>
              <ThirdsBalanceChart thirds={thirds} />
            </GlassCard>
          </MotionView>
        )}

        {/* Botón 3D Claymorphic: Nuevo Tercero */}
        <MotionView staggerIndex={2} style={{ marginVertical: 10 }}>
          <ClayButton
            title="+ Agregar Tercero / Contacto"
            icon="person-add"
            variant="gold"
            shimmer
            onPress={() => {
              setEditingThird(null);
              setModalVisible(true);
            }}
          />
        </MotionView>

        {/* Listado de Terceros */}
        <MotionView staggerIndex={3}>
          {thirds.length === 0 ? (
            <GlassCard>
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={44} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No tienes terceros registrados</Text>
                <Text style={styles.emptyDesc}>
                  Agrega a las personas a quienes les debes dinero o que te deben dinero para llevar su balance automático.
                </Text>
              </View>
            </GlassCard>
          ) : (
            thirds.map((item) => {
              const hasReceivables = item.totalTheyOweUs > 0;
              const hasPayables = item.totalWeOweThem > 0;
              const isPositiveNet = item.netBalance > 0;
              const netColor =
                item.netBalance > 0
                  ? Colors.success
                  : item.netBalance < 0
                  ? Colors.danger
                  : Colors.textSecondary;

              return (
                <ScalePressable
                  key={item.id}
                  scaleTo={0.97}
                  haptic
                  onPress={() => handleOpenStatement(item)}
                >
                  <GlassCard isGoldHighlighted={isPositiveNet} style={styles.card}>
                    <View style={styles.topRow}>
                      <LinearGradient
                        colors={
                          isPositiveNet
                            ? ['rgba(255, 215, 0, 0.32)', 'rgba(178, 149, 0, 0.16)']
                            : ['rgba(124, 77, 255, 0.30)', 'rgba(27, 61, 129, 0.25)']
                        }
                        style={styles.avatar}
                      >
                        <Text style={styles.avatarText}>
                          {item.name.slice(0, 2).toUpperCase()}
                        </Text>
                      </LinearGradient>

                      <View style={styles.info}>
                        <Text style={styles.name}>{item.name}</Text>
                        {item.phone ? (
                          <Text style={styles.phoneText}>{item.phone}</Text>
                        ) : null}
                        {item.notes ? (
                          <Text style={styles.notes} numberOfLines={1}>
                            {item.notes}
                          </Text>
                        ) : null}
                      </View>

                      <View style={[styles.netBox, { borderColor: `${netColor}44` }]}>
                        <Text style={styles.netLabel}>Balance Neto</Text>
                        <CountUpNumber
                          value={Math.abs(item.netBalance)}
                          prefix={item.netBalance >= 0 ? '+$' : '-$'}
                          decimals={2}
                          locale={false}
                          style={[styles.netValue, { color: netColor }]}
                        />
                      </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.bottomRow}>
                      <View style={styles.debtItem}>
                        <Text style={styles.debtLabel}>Me debe:</Text>
                        <Text
                          style={[
                            styles.debtValue,
                            { color: hasReceivables ? Colors.success : Colors.textMuted },
                          ]}
                        >
                          +${item.totalTheyOweUs.toFixed(2)}
                        </Text>
                      </View>

                      <View style={styles.debtItem}>
                        <Text style={styles.debtLabel}>Le debo:</Text>
                        <Text
                          style={[
                            styles.debtValue,
                            { color: hasPayables ? Colors.danger : Colors.textMuted },
                          ]}
                        >
                          -${item.totalWeOweThem.toFixed(2)}
                        </Text>
                      </View>

                      <View style={styles.cardActions}>
                        <ScalePressable
                          style={styles.iconBtn}
                          onPress={() => {
                            setEditingThird(item);
                            setModalVisible(true);
                          }}
                          scaleTo={0.88}
                          haptic
                        >
                          <Ionicons name="create-outline" size={16} color={Colors.accentGold} />
                        </ScalePressable>
                        <ScalePressable
                          style={[styles.iconBtn, styles.deleteIconBtn]}
                          onPress={() => setDeletingThird(item)}
                          scaleTo={0.88}
                          haptic
                        >
                          <Ionicons name="trash-outline" size={16} color={Colors.danger} />
                        </ScalePressable>
                      </View>
                    </View>
                  </GlassCard>
                </ScalePressable>
              );
            })
          )}
        </MotionView>
      </ScrollView>

      {/* Modal Estado de Cuenta del Tercero en GlassSheetModal */}
      <GlassSheetModal
        visible={!!statementThird}
        onClose={() => setStatementThird(null)}
        mode="sheet"
        maxHeight="85%"
      >
        <View style={styles.statementHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.statementTitle}>
              Estado de Cuenta: {statementThird?.name}
            </Text>
            <Text style={styles.statementSub}>
              Balance Neto:{' '}
              {statementThird?.netBalance >= 0
                ? `+$${statementThird?.netBalance?.toFixed(2)} (A tu favor)`
                : `-$${Math.abs(statementThird?.netBalance || 0).toFixed(2)} (Por pagar)`}
            </Text>
          </View>
          <TouchableOpacity onPress={() => setStatementThird(null)}>
            <Ionicons name="close" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {statementLoading ? (
          <View style={{ padding: 30, alignItems: 'center' }}>
            <ActivityIndicator color={Colors.accentGold} />
          </View>
        ) : (
          <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Movimientos Directos</Text>
            {!statementData?.transactions?.length ? (
              <Text style={styles.emptySmall}>Sin movimientos directos.</Text>
            ) : (
              statementData.transactions.map((tx: any) => (
                <View key={tx.id} style={styles.stmtItem}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.stmtItemTitle,
                        tx.isSettled && { textDecorationLine: 'line-through', opacity: 0.6 },
                      ]}
                    >
                      {tx.title}
                    </Text>
                    <Text style={styles.stmtItemMeta}>
                      {tx.isSettled ? 'Saldado [x]' : 'Pendiente [ ]'} •{' '}
                      {tx.account?.name || ''}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.stmtItemAmount,
                      { color: tx.type === 'INCOME' ? Colors.success : Colors.danger },
                    ]}
                  >
                    {tx.type === 'INCOME' ? '+' : '-'}${tx.amountUSD.toFixed(2)} USD
                  </Text>
                </View>
              ))
            )}

            <Text style={[styles.sectionTitle, { marginTop: 14 }]}>
              Repartos / Splits Asignados
            </Text>
            {!statementData?.splits?.length ? (
              <Text style={styles.emptySmall}>Sin repartos asignados.</Text>
            ) : (
              statementData.splits.map((sp: any) => (
                <View key={sp.id} style={styles.stmtItem}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.stmtItemTitle,
                        sp.transaction?.isSettled && {
                          textDecorationLine: 'line-through',
                          opacity: 0.6,
                        },
                      ]}
                    >
                      {sp.transaction?.title || 'Split'}
                    </Text>
                    <Text style={styles.stmtItemMeta}>
                      {sp.transaction?.isSettled ? 'Saldado [x]' : 'Pendiente [ ]'}
                      {sp.note ? ` • ${sp.note}` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.stmtItemAmount, { color: Colors.accentGold }]}>
                    ${sp.amount.toFixed(2)}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        )}
      </GlassSheetModal>

      <NewThirdModal
        visible={modalVisible}
        editingThird={editingThird}
        onClose={() => {
          setModalVisible(false);
          setEditingThird(null);
        }}
      />

      <CreatorCodeModal
        visible={!!deletingThird}
        title="Eliminar Tercero"
        subtitle={
          deletingThird
            ? `¿Confirmas eliminar a "${deletingThird.name}"? Esta acción quedará registrada en la Bitácora de Auditoría BD.`
            : ''
        }
        actionLabel="Eliminar Tercero"
        isDestructive
        onClose={() => setDeletingThird(null)}
        onConfirm={async (masterCode, reason) => {
          if (deletingThird) {
            await deleteThird(deletingThird.id, masterCode, reason);
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 110,
  },
  header: {
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.accentGold,
    letterSpacing: 2,
  },
  headerSubtitle: {
    fontSize: 11.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyDesc: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    marginVertical: 6,
    padding: 15,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.4,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.accentGold,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  phoneText: {
    fontSize: 11,
    color: Colors.accentGold,
    marginTop: 1,
  },
  notes: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  netBox: {
    alignItems: 'flex-end',
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  netLabel: {
    fontSize: 9.5,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  netValue: {
    fontSize: 15.5,
    fontWeight: '900',
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderGlass,
    marginVertical: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  debtItem: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  debtLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  debtValue: {
    fontSize: 12,
    fontWeight: '800',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 215, 0, 0.3)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteIconBtn: {
    backgroundColor: 'rgba(255, 82, 82, 0.12)',
    borderTopColor: 'rgba(255, 82, 82, 0.35)',
  },
  statementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statementTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.accentGold,
  },
  statementSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  emptySmall: {
    fontSize: 12,
    color: Colors.textMuted,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  stmtItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    padding: 11,
    borderRadius: 12,
    marginVertical: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.5)',
  },
  stmtItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  stmtItemMeta: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  stmtItemAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
});
