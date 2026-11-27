import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { GlassCard } from '../../components/GlassCard';
import { GlassSheetModal } from '../../components/GlassSheetModal';
import { PortfolioDistributionChart } from '../../components/AnalyticsCharts';
import {
  MotionView,
  ClayButton,
  ScalePressable,
  CountUpNumber,
} from '../../components/AnimatedWidgets';
import { TransferModal } from './TransferModal';
import { AdjustBalanceModal } from './AdjustBalanceModal';
import { AuditModal } from '../../components/AuditModal';
import { CreatorCodeModal } from '../../components/CreatorCodeModal';
import { useFinancial } from '../../context/FinancialContext';

export const AccountsScreen: React.FC = () => {
  const {
    accounts,
    transfers,
    stats,
    isLoading,
    refreshAll,
    createAccount,
    deleteAccount,
    deleteTransfer,
  } = useFinancial();
  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [selectedAccountForAdjust, setSelectedAccountForAdjust] = useState<any | null>(null);
  const [auditModalVisible, setAuditModalVisible] = useState(false);
  const [newAccModalVisible, setNewAccModalVisible] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccCurrency, setNewAccCurrency] = useState<'USD' | 'VES' | 'COP'>('USD');
  const [newAccBalance, setNewAccBalance] = useState('');

  const [deletingTransfer, setDeletingTransfer] = useState<any | null>(null);
  const [deletingAcc, setDeletingAcc] = useState<any | null>(null);

  const handleCreateAccount = async () => {
    if (!newAccName.trim()) {
      Alert.alert('Validación', 'El nombre de la cuenta o banco es obligatorio.');
      return;
    }
    const bal = parseFloat(newAccBalance.replace(/,/g, '.')) || 0;
    try {
      await createAccount({
        name: newAccName.trim(),
        currency: newAccCurrency,
        initialBalance: bal,
        color:
          newAccCurrency === 'USD'
            ? '#00E676'
            : newAccCurrency === 'VES'
            ? '#448AFF'
            : '#FFD700',
        icon: 'wallet-outline',
      });
      setNewAccName('');
      setNewAccBalance('');
      setNewAccModalVisible(false);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo crear la cuenta');
    }
  };

  return (
    <View style={styles.container}>
      <AmbientBackdrop variant="vault" />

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
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.headerTitle}>BILLETERAS & BANCOS</Text>
              <Text style={styles.headerSubtitle}>Saldos Reales, Traspasos y Arqueo</Text>
            </View>
            <ScalePressable
              style={styles.auditBtn}
              onPress={() => setAuditModalVisible(true)}
              scaleTo={0.92}
              haptic
            >
              <Ionicons name="shield-checkmark" size={16} color={Colors.accentGold} />
              <Text style={styles.auditBtnText}>Auditoría</Text>
            </ScalePressable>
          </View>
        </MotionView>

        {/* Resumen por Monedas con Glass-Clay & CountUp */}
        <MotionView staggerIndex={1}>
          <GlassCard isGoldHighlighted useBlur shimmer>
            <Text style={styles.summaryLabel}>Total Consolidado en Custodia</Text>
            <View style={styles.currencySummaryRow}>
              <View style={styles.currencySummaryWell}>
                <CountUpNumber
                  value={stats?.wallets?.totalUSD || 0}
                  prefix="$"
                  decimals={2}
                  locale
                  style={[styles.currencyAmount, { color: Colors.usd }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                />
                <Text style={styles.currencyTag}>USD Dólares</Text>
              </View>

              <View style={styles.currencySummaryWell}>
                <CountUpNumber
                  value={stats?.wallets?.totalVES || 0}
                  prefix="Bs "
                  decimals={2}
                  locale
                  style={[styles.currencyAmount, { color: Colors.ves }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                />
                <Text style={styles.currencyTag}>VES Bolívares</Text>
              </View>

              <View style={styles.currencySummaryWell}>
                <CountUpNumber
                  value={stats?.wallets?.totalCOP || 0}
                  prefix="$"
                  decimals={0}
                  locale
                  style={[styles.currencyAmount, { color: Colors.cop }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                />
                <Text style={styles.currencyTag}>COP Pesos</Text>
              </View>
            </View>
          </GlassCard>

          <GlassCard>
            <PortfolioDistributionChart accounts={accounts} />
          </GlassCard>
        </MotionView>

        {/* Botón 3D Claymorphic: Traspaso */}
        <MotionView staggerIndex={2} style={{ marginVertical: 10 }}>
          <ClayButton
            title="Realizar Traspaso / Cambio de Divisa"
            icon="swap-horizontal"
            variant="gold"
            shimmer
            onPress={() => setTransferModalVisible(true)}
          />
        </MotionView>

        {/* Lista Detallada de Cuentas */}
        <MotionView staggerIndex={3}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Cuentas Activas ({accounts.length})</Text>
            <ScalePressable
              style={styles.addAccBtn}
              onPress={() => setNewAccModalVisible(true)}
              scaleTo={0.94}
              haptic
            >
              <Ionicons name="add-circle-outline" size={15} color={Colors.accentGold} />
              <Text style={styles.addAccBtnText}>Nueva Cuenta</Text>
            </ScalePressable>
          </View>

          {accounts.map((acc) => {
            const accColor = acc.color || Colors.primary;
            return (
              <GlassCard key={acc.id} style={styles.accountCard}>
                <View style={styles.accountCardRow}>
                  <LinearGradient
                    colors={[`${accColor}40`, `${accColor}15`]}
                    style={[
                      styles.accIconBox,
                      {
                        borderTopColor: `${accColor}AA`,
                        borderBottomColor: 'rgba(0,0,0,0.5)',
                      },
                    ]}
                  >
                    <Ionicons
                      name={(acc.icon as any) || 'wallet-outline'}
                      size={23}
                      color={accColor}
                    />
                  </LinearGradient>

                  <View style={styles.accInfo}>
                    <Text style={styles.accName}>{acc.name}</Text>
                    <View style={styles.accBadgeRow}>
                      <View style={[styles.currBadge, { borderColor: `${accColor}55` }]}>
                        <Text style={[styles.currBadgeText, { color: accColor }]}>
                          {acc.currency}
                        </Text>
                      </View>
                      <Text style={styles.accCurrency}>Cuenta Activa</Text>
                    </View>
                  </View>

                  <View style={styles.accBalanceWrapper}>
                    <CountUpNumber
                      value={acc.balance}
                      prefix={
                        acc.currency === 'USD'
                          ? '$ '
                          : acc.currency === 'VES'
                          ? 'Bs '
                          : 'COP $ '
                      }
                      decimals={2}
                      locale
                      style={styles.accBalance}
                    />
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  {accounts.length > 1 && (
                    <ScalePressable
                      style={styles.deleteAccBtn}
                      onPress={() => setDeletingAcc(acc)}
                      scaleTo={0.9}
                      haptic
                    >
                      <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                    </ScalePressable>
                  )}
                  <ScalePressable
                    style={styles.adjustBalanceBtn}
                    onPress={() => setSelectedAccountForAdjust(acc)}
                    scaleTo={0.95}
                    haptic
                  >
                    <Ionicons name="key-outline" size={14} color={Colors.accentGold} />
                    <Text style={styles.adjustBalanceText}>
                      Modificar Saldo Base / Poner en 0.00
                    </Text>
                  </ScalePressable>
                </View>
              </GlassCard>
            );
          })}
        </MotionView>

        {/* Historial de Traspasos entre Bancos */}
        <MotionView staggerIndex={4}>
          <View style={[styles.sectionHeader, { marginTop: 22 }]}>
            <Text style={styles.sectionTitle}>Historial de Traspasos entre Cuentas</Text>
            <Text style={styles.sectionHint}>{transfers.length} registros</Text>
          </View>

          {transfers.length === 0 ? (
            <GlassCard>
              <Text style={styles.emptyTransferText}>
                No se han registrado traspasos entre cuentas aún.
              </Text>
            </GlassCard>
          ) : (
            transfers.map((trf) => (
              <GlassCard key={trf.id} style={styles.transferHistoryCard}>
                <View style={styles.transferHistoryTop}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.transferFlowRow}>
                      <Text style={styles.transferAccName}>
                        {trf.fromAccount?.name || 'Origen'}
                      </Text>
                      <Ionicons name="arrow-forward" size={14} color={Colors.accentGold} />
                      <Text style={styles.transferAccName}>
                        {trf.toAccount?.name || 'Destino'}
                      </Text>
                    </View>
                    <Text style={styles.transferAmountsText}>
                      Sale: -{trf.amountFrom.toFixed(2)} {trf.fromAccount?.currency || ''} ➔ Entra: +
                      {trf.amountTo.toFixed(2)} {trf.toAccount?.currency || ''}
                      {trf.exchangeRate && trf.exchangeRate !== 1
                        ? ` (Tasa: ${trf.exchangeRate})`
                        : ''}
                    </Text>
                    {trf.note ? <Text style={styles.transferNote}>{trf.note}</Text> : null}
                    <Text style={styles.transferDate}>
                      {new Date(trf.date).toLocaleString('es-VE', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>

                  <ScalePressable
                    style={styles.revertTransferBtn}
                    onPress={() => setDeletingTransfer(trf)}
                    scaleTo={0.92}
                    haptic
                  >
                    <Ionicons name="arrow-undo-outline" size={15} color={Colors.danger} />
                    <Text style={styles.revertTransferText}>Revertir</Text>
                  </ScalePressable>
                </View>
              </GlassCard>
            ))
          )}
        </MotionView>
      </ScrollView>

      <TransferModal
        visible={transferModalVisible}
        onClose={() => setTransferModalVisible(false)}
      />

      <AdjustBalanceModal
        visible={!!selectedAccountForAdjust}
        account={selectedAccountForAdjust}
        onClose={() => setSelectedAccountForAdjust(null)}
      />

      <AuditModal
        visible={auditModalVisible}
        onClose={() => setAuditModalVisible(false)}
      />

      <CreatorCodeModal
        visible={!!deletingTransfer}
        title="Revertir Traspaso Bancario"
        subtitle={
          deletingTransfer
            ? `Se devolverán +${deletingTransfer.amountFrom.toFixed(2)} a "${
                deletingTransfer.fromAccount?.name
              }" y se descontarán -${deletingTransfer.amountTo.toFixed(2)} de "${
                deletingTransfer.toAccount?.name
              }". Quedará registrado en Auditoría BD.`
            : ''
        }
        actionLabel="Revertir Traspaso"
        isDestructive
        onClose={() => setDeletingTransfer(null)}
        onConfirm={async (masterCode, reason) => {
          if (deletingTransfer) {
            await deleteTransfer(deletingTransfer.id, masterCode, reason);
          }
        }}
      />

      <CreatorCodeModal
        visible={!!deletingAcc}
        title="Eliminar Cuenta / Billetera"
        subtitle={
          deletingAcc
            ? `¿Confirmas eliminar la cuenta "${deletingAcc.name}"? Quedará registrado en la Bitácora de Auditoría BD.`
            : ''
        }
        actionLabel="Eliminar Cuenta"
        isDestructive
        onClose={() => setDeletingAcc(null)}
        onConfirm={async (masterCode, reason) => {
          if (deletingAcc) {
            await deleteAccount(deletingAcc.id, masterCode, reason);
          }
        }}
      />

      {/* Modal Crear Nueva Cuenta en GlassSheetModal */}
      <GlassSheetModal
        visible={newAccModalVisible}
        onClose={() => setNewAccModalVisible(false)}
        mode="sheet"
      >
        <View style={styles.newAccHeader}>
          <Text style={styles.newAccTitle}>Nueva Cuenta / Banco</Text>
          <TouchableOpacity onPress={() => setNewAccModalVisible(false)}>
            <Ionicons name="close" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.inputLabel}>Nombre del Banco o Billetera</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Zelle, Binance USDT, Banesco BS..."
          placeholderTextColor={Colors.textMuted}
          value={newAccName}
          onChangeText={setNewAccName}
        />

        <Text style={styles.inputLabel}>Moneda de la Cuenta</Text>
        <View style={styles.currSelectorRow}>
          {(['USD', 'VES', 'COP'] as const).map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.currOption, newAccCurrency === c && styles.currOptionActive]}
              onPress={() => setNewAccCurrency(c)}
            >
              <Text
                style={[
                  styles.currOptionText,
                  newAccCurrency === c && { color: Colors.bgDark, fontWeight: '900' },
                ]}
              >
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.inputLabel}>Saldo Inicial ({newAccCurrency})</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor={Colors.textMuted}
          keyboardType="decimal-pad"
          value={newAccBalance}
          onChangeText={(v) => setNewAccBalance(v.replace(/,/g, '.'))}
        />

        <ClayButton
          title="Crear Cuenta"
          iconRight="checkmark-circle"
          variant="gold"
          shimmer
          onPress={handleCreateAccount}
          style={{ marginTop: 16, marginBottom: 6 }}
        />
      </GlassSheetModal>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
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
  summaryLabel: {
    fontSize: 11.5,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: '700',
  },
  currencySummaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  currencySummaryWell: {
    alignItems: 'center',
    flex: 1,
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  currencyAmount: {
    fontSize: 16,
    fontWeight: '900',
  },
  currencyTag: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 3,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  sectionHint: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  addAccBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.45)',
  },
  addAccBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.accentGold,
  },
  accountCard: {
    marginVertical: 6,
    padding: 16,
  },
  accountCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accIconBox: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderTopWidth: 1.2,
    borderBottomWidth: 1.4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  accInfo: {
    flex: 1,
  },
  accName: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  accBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  currBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  currBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  accCurrency: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  accBalanceWrapper: {
    alignItems: 'flex-end',
  },
  accBalance: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  deleteAccBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 82, 82, 0.14)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 82, 82, 0.35)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.45)',
  },
  adjustBalanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 215, 0, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    borderTopWidth: 1,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.5)',
  },
  adjustBalanceText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.accentGold,
  },
  emptyTransferText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    padding: 8,
  },
  transferHistoryCard: {
    marginVertical: 5,
    padding: 13,
  },
  transferHistoryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  transferFlowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  transferAccName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  transferAmountsText: {
    fontSize: 12,
    color: Colors.accentGold,
    fontWeight: '700',
    marginTop: 3,
  },
  transferNote: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  transferDate: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  revertTransferBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 82, 82, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 82, 82, 0.35)',
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.45)',
  },
  revertTransferText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.danger,
  },
  newAccHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  newAccTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.accentGold,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: 'rgba(4, 7, 15, 0.72)',
    borderRadius: 14,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(0, 0, 0, 0.6)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
    color: Colors.textPrimary,
    paddingHorizontal: 12,
    height: 48,
    fontSize: 14,
  },
  currSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  currOption: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    backgroundColor: 'rgba(4, 7, 15, 0.5)',
    alignItems: 'center',
  },
  currOptionActive: {
    backgroundColor: Colors.accentGold,
    borderColor: Colors.accentGold,
  },
  currOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
});
