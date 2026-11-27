import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../theme/colors';
import { GlassSheetModal } from '../../components/GlassSheetModal';
import { ClayButton, ScalePressable } from '../../components/AnimatedWidgets';
import { useFinancial } from '../../context/FinancialContext';
import { TransferFundsSchema } from '@cuentas/shared';

interface TransferModalProps {
  visible: boolean;
  onClose: () => void;
}

const normalizeNumberStr = (val: string) => val.replace(/,/g, '.');

export const TransferModal: React.FC<TransferModalProps> = ({ visible, onClose }) => {
  const { accounts, transferFunds } = useFinancial();

  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [amountFrom, setAmountFrom] = useState('');
  const [exchangeRate, setExchangeRate] = useState('1.0');
  const [conversionMode, setConversionMode] = useState<'MULTIPLY' | 'DIVIDE' | 'SAME'>('SAME');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && accounts.length > 0) {
      const initialFrom = accounts[0]?.id || '';
      const initialTo = accounts[1]?.id || accounts[0]?.id || '';
      setFromAccountId((prev) =>
        prev && accounts.some((a) => a.id === prev) ? prev : initialFrom
      );
      setToAccountId((prev) =>
        prev && accounts.some((a) => a.id === prev) ? prev : initialTo
      );
      setAmountFrom('');
      setNote('');
      setLoading(false);
    }
  }, [visible, accounts]);

  const fromAcc = accounts.find((a) => a.id === fromAccountId);
  const toAcc = accounts.find((a) => a.id === toAccountId);

  useEffect(() => {
    if (!fromAcc || !toAcc) return;
    if (fromAcc.currency === toAcc.currency) {
      setConversionMode('SAME');
      setExchangeRate('1');
    } else if (fromAcc.currency === 'USD' && toAcc.currency !== 'USD') {
      setConversionMode('MULTIPLY');
    } else if (fromAcc.currency !== 'USD' && toAcc.currency === 'USD') {
      setConversionMode('DIVIDE');
    } else {
      setConversionMode('MULTIPLY');
    }
  }, [fromAcc?.currency, toAcc?.currency]);

  const parsedAmount = parseFloat(normalizeNumberStr(amountFrom)) || 0;
  const parsedRate = parseFloat(normalizeNumberStr(exchangeRate)) || 1.0;

  const calculatedToNumber = (() => {
    if (parsedAmount <= 0) return 0;
    if (conversionMode === 'SAME' || fromAcc?.currency === toAcc?.currency) {
      return parsedAmount;
    }
    if (conversionMode === 'DIVIDE') {
      return parsedRate > 0 ? parsedAmount / parsedRate : 0;
    }
    return parsedAmount * parsedRate;
  })();

  const getSym = (curr?: string) => (curr === 'USD' ? '$' : curr === 'VES' ? 'Bs' : 'COP $');

  const handleSwapAccounts = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const temp = fromAccountId;
    setFromAccountId(toAccountId);
    setToAccountId(temp);
  };

  const handleUseFullBalance = () => {
    if (!fromAcc || fromAcc.balance <= 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAmountFrom(String(fromAcc.balance));
  };

  const handleTransfer = async () => {
    if (!fromAcc || !toAcc) {
      Alert.alert('Validación', 'Selecciona la cuenta de origen y destino.');
      return;
    }
    if (fromAccountId === toAccountId) {
      Alert.alert('Validación', 'La cuenta de origen y destino no pueden ser iguales.');
      return;
    }
    if (parsedAmount <= 0) {
      Alert.alert('Validación', 'El monto a transferir debe ser mayor a 0.');
      return;
    }
    if (parsedAmount > fromAcc.balance) {
      Alert.alert(
        'Saldo Insuficiente',
        `La cuenta "${fromAcc.name}" tiene disponible ${getSym(fromAcc.currency)} ${fromAcc.balance.toFixed(
          2
        )} y estás intentando transferir ${getSym(fromAcc.currency)} ${parsedAmount.toFixed(2)}.`
      );
      return;
    }
    if (fromAcc.currency !== toAcc.currency && parsedRate <= 0) {
      Alert.alert('Validación', 'Ingresa una tasa de cambio válida mayor a 0.');
      return;
    }

    const payload = {
      fromAccountId,
      toAccountId,
      amountFrom: Number(parsedAmount.toFixed(2)),
      amountTo: Number(calculatedToNumber.toFixed(2)),
      exchangeRate: fromAcc.currency === toAcc.currency ? 1.0 : parsedRate,
      conversionMode,
      note: note.trim() || undefined,
    };

    const validation = TransferFundsSchema.safeParse(payload);
    if (!validation.success) {
      Alert.alert('Error', validation.error.errors[0]?.message || 'Datos inválidos');
      return;
    }

    setLoading(true);
    try {
      await transferFunds(payload);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setAmountFrom('');
      setNote('');
      onClose();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo realizar el traspaso');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassSheetModal visible={visible} onClose={onClose} mode="sheet" maxHeight="92%">
      <View style={styles.modalHeader}>
        <View>
          <Text style={styles.modalTitle}>Traspaso / Cambio de Divisa</Text>
          <Text style={styles.modalSubtitle}>
            Transferencia inmediata con auditoría automática
          </Text>
        </View>
        <TouchableOpacity onPress={onClose} disabled={loading}>
          <Ionicons name="close" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 540 }}>
        {/* Cuenta Origen */}
        <Text style={styles.label}>1. Cuenta de Origen (Sale dinero)</Text>
        <View style={styles.accountsRow}>
          {accounts.map((acc) => {
            const isSelected = fromAccountId === acc.id;
            return (
              <ScalePressable
                key={acc.id}
                style={[styles.accPill, isSelected && styles.accPillActive]}
                onPress={() => setFromAccountId(acc.id)}
                scaleTo={0.95}
                haptic
              >
                <Text style={[styles.accPillName, isSelected && { color: Colors.accentGold }]}>
                  {acc.name}
                </Text>
                <Text style={styles.accPillBalance}>
                  {getSym(acc.currency)} {acc.balance.toFixed(2)}
                </Text>
              </ScalePressable>
            );
          })}
        </View>

        {/* Botón Invertir Origen <-> Destino */}
        <View style={styles.swapRow}>
          <View style={styles.swapLine} />
          <ScalePressable style={styles.swapBtn} onPress={handleSwapAccounts} scaleTo={0.92} haptic>
            <Ionicons name="swap-vertical" size={16} color={Colors.accentGold} />
            <Text style={styles.swapBtnText}>Invertir Origen / Destino</Text>
          </ScalePressable>
          <View style={styles.swapLine} />
        </View>

        {/* Cuenta Destino */}
        <Text style={styles.label}>2. Cuenta de Destino (Entra dinero)</Text>
        <View style={styles.accountsRow}>
          {accounts.map((acc) => {
            const isSelected = toAccountId === acc.id;
            return (
              <ScalePressable
                key={acc.id}
                style={[styles.accPill, isSelected && styles.accPillActive]}
                onPress={() => setToAccountId(acc.id)}
                scaleTo={0.95}
                haptic
              >
                <Text style={[styles.accPillName, isSelected && { color: Colors.accentGold }]}>
                  {acc.name}
                </Text>
                <Text style={styles.accPillBalance}>
                  {getSym(acc.currency)} {acc.balance.toFixed(2)}
                </Text>
              </ScalePressable>
            );
          })}
        </View>

        {/* Monto de Origen */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Monto que sale ({fromAcc?.currency || 'USD'})</Text>
            {fromAcc && fromAcc.balance > 0 && (
              <ScalePressable
                style={styles.maxBtn}
                onPress={handleUseFullBalance}
                scaleTo={0.92}
                haptic
              >
                <Text style={styles.maxBtnText}>
                  Usar 100% ({getSym(fromAcc.currency)} {fromAcc.balance.toFixed(2)})
                </Text>
              </ScalePressable>
            )}
          </View>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor={Colors.textMuted}
            keyboardType="decimal-pad"
            value={amountFrom}
            onChangeText={(v) => setAmountFrom(normalizeNumberStr(v))}
          />
        </View>

        {/* Tasa y Modo de Conversión si son monedas distintas */}
        {fromAcc && toAcc && fromAcc.currency !== toAcc.currency ? (
          <View style={styles.conversionCard}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>
                Tasa ({fromAcc.currency} ➔ {toAcc.currency})
              </Text>
              <View style={styles.modeSwitchRow}>
                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    conversionMode === 'MULTIPLY' && styles.modeBtnActive,
                  ]}
                  onPress={() => setConversionMode('MULTIPLY')}
                >
                  <Text
                    style={[
                      styles.modeBtnText,
                      conversionMode === 'MULTIPLY' && styles.modeBtnTextActive,
                    ]}
                  >
                    × Multiplicar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    conversionMode === 'DIVIDE' && styles.modeBtnActive,
                  ]}
                  onPress={() => setConversionMode('DIVIDE')}
                >
                  <Text
                    style={[
                      styles.modeBtnText,
                      conversionMode === 'DIVIDE' && styles.modeBtnTextActive,
                    ]}
                  >
                    ÷ Dividir
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Ej. 50 (Bs/$) o 4200 (COP/$)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="decimal-pad"
              value={exchangeRate}
              onChangeText={(v) => setExchangeRate(normalizeNumberStr(v))}
            />

            <Text style={styles.formulaHint}>
              Fórmula: {parsedAmount.toFixed(2)} {fromAcc.currency}{' '}
              {conversionMode === 'DIVIDE' ? '÷' : '×'} {parsedRate} ={' '}
              {calculatedToNumber.toFixed(2)} {toAcc.currency}
            </Text>
          </View>
        ) : (
          <View style={styles.sameCurrencyBadge}>
            <Ionicons name="checkmark-circle-outline" size={16} color={Colors.success} />
            <Text style={styles.sameCurrencyText}>
              Misma moneda ({fromAcc?.currency || 'USD'}) • Traspaso directo 1 a 1
            </Text>
          </View>
        )}

        {/* Resumen de Cálculo Resultante */}
        <View style={styles.calcBox}>
          <Text style={styles.calcLabel}>
            Monto que se acreditará en {toAcc?.name || 'Destino'}:
          </Text>
          <Text style={styles.calcValue}>
            +{getSym(toAcc?.currency)} {calculatedToNumber.toFixed(2)} {toAcc?.currency}
          </Text>
          {fromAcc && parsedAmount > 0 && (
            <Text
              style={[
                styles.remainingText,
                fromAcc.balance - parsedAmount < 0 && { color: Colors.danger },
              ]}
            >
              Saldo restante en {fromAcc.name}: {getSym(fromAcc.currency)}{' '}
              {(fromAcc.balance - parsedAmount).toFixed(2)}
            </Text>
          )}
        </View>

        {/* Nota */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nota / Referencia de Transferencia (Opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="ej. Cambio de divisas, retiro efectivo..."
            placeholderTextColor={Colors.textMuted}
            value={note}
            onChangeText={setNote}
          />
        </View>

        <ClayButton
          title="Ejecutar Traspaso Ahora"
          iconRight="swap-horizontal"
          variant="gold"
          shimmer
          loading={loading}
          onPress={handleTransfer}
          style={{ marginTop: 8, marginBottom: 14 }}
        />
      </ScrollView>
    </GlassSheetModal>
  );
};

const styles = StyleSheet.create({
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.accentGold,
  },
  modalSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  accountsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  accPill: {
    width: '48.5%',
    marginBottom: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
    borderBottomWidth: 1.4,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
  },
  accPillActive: {
    borderTopColor: Colors.clayGoldTop,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
  },
  accPillName: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '800',
  },
  accPillBalance: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    fontWeight: '600',
  },
  swapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
    gap: 8,
  },
  swapLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.borderGlass,
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 215, 0, 0.14)',
    borderTopWidth: 1,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.5)',
  },
  swapBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.accentGold,
  },
  maxBtn: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.4)',
  },
  maxBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.success,
  },
  inputGroup: {
    marginTop: 8,
    marginBottom: 10,
  },
  input: {
    backgroundColor: 'rgba(4, 7, 15, 0.76)',
    borderRadius: 13,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    color: Colors.textPrimary,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 15,
    fontWeight: '700',
  },
  conversionCard: {
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    borderRadius: 14,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    marginVertical: 6,
  },
  modeSwitchRow: {
    flexDirection: 'row',
    gap: 6,
  },
  modeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  modeBtnActive: {
    backgroundColor: Colors.accentGold,
    borderColor: Colors.accentGold,
  },
  modeBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  modeBtnTextActive: {
    color: Colors.bgDark,
    fontWeight: '900',
  },
  formulaHint: {
    fontSize: 11,
    color: Colors.accentGold,
    marginTop: 6,
    fontWeight: '700',
  },
  sameCurrencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    borderRadius: 11,
    padding: 10,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
  },
  sameCurrencyText: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '700',
  },
  calcBox: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderRadius: 14,
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.4,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    padding: 13,
    alignItems: 'center',
    marginVertical: 8,
  },
  calcLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  calcValue: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.accentGold,
    marginTop: 2,
  },
  remainingText: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: '600',
  },
});
