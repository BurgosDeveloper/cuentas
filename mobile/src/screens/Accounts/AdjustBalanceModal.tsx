import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../theme/colors';
import { GlassSheetModal } from '../../components/GlassSheetModal';
import { ClayButton, ShakeView, ScalePressable } from '../../components/AnimatedWidgets';
import { useFinancial } from '../../context/FinancialContext';
import { MASTER_CREATOR_CODE } from '@cuentas/shared';

interface AdjustBalanceModalProps {
  visible: boolean;
  account: {
    id: string;
    name: string;
    currency: 'USD' | 'VES' | 'COP';
    balance: number;
    color?: string;
  } | null;
  onClose: () => void;
}

export const AdjustBalanceModal: React.FC<AdjustBalanceModalProps> = ({
  visible,
  account,
  onClose,
}) => {
  const { adjustAccountBalance } = useFinancial();
  const [newBalance, setNewBalance] = useState('');
  const [reason, setReason] = useState('');
  const [masterCode, setMasterCode] = useState('');
  const [error, setError] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && account) {
      setNewBalance(String(account.balance));
      setReason('');
      setMasterCode('');
      setError('');
      setShakeTrigger(0);
      setLoading(false);
    }
  }, [visible, account]);

  if (!account) return null;

  const currencySymbol =
    account.currency === 'USD' ? '$' : account.currency === 'VES' ? 'Bs' : 'COP $';

  const handleSetZero = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setNewBalance('0');
    if (!reason) {
      setReason('Reinicio de saldo base a 0.00');
    }
  };

  const handleSave = async () => {
    const parsedBalance = parseFloat(newBalance.replace(/,/g, '.'));
    if (isNaN(parsedBalance) || parsedBalance < 0) {
      setShakeTrigger((c) => c + 1);
      setError('Ingresa un monto numérico válido mayor o igual a 0.');
      return;
    }

    if (masterCode.trim() !== MASTER_CREATOR_CODE) {
      setShakeTrigger((c) => c + 1);
      setError('Código único de programador inválido.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await adjustAccountBalance(
        account.id,
        parsedBalance,
        masterCode.trim(),
        reason.trim() || undefined
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Saldo Base Actualizado',
        `El saldo de ${account.name} fue fijado en ${currencySymbol} ${parsedBalance.toFixed(2)} y registrado en auditoría.`
      );
      onClose();
    } catch (err: any) {
      setShakeTrigger((c) => c + 1);
      setError(err.message || 'No se pudo ajustar el saldo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassSheetModal visible={visible} onClose={onClose} mode="sheet">
      <ShakeView shakeTrigger={shakeTrigger}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={styles.iconMedallion}>
              <Ionicons name="options" size={20} color={Colors.accentGold} />
            </View>
            <View>
              <Text style={styles.title}>Modificar Saldo Base</Text>
              <Text style={styles.subtitle}>
                {account.name} ({account.currency})
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.currentBalanceBox}>
          <Text style={styles.currentLabel}>Saldo Actual Registrado:</Text>
          <Text style={styles.currentValue}>
            {currencySymbol}{' '}
            {account.balance.toLocaleString('es-ES', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Nuevo Saldo Base ({account.currency})</Text>
            <ScalePressable style={styles.zeroBtn} onPress={handleSetZero} scaleTo={0.92} haptic>
              <Ionicons name="refresh-outline" size={13} color={Colors.accentGold} />
              <Text style={styles.zeroBtnText}>Colocar en 0.00</Text>
            </ScalePressable>
          </View>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor={Colors.textMuted}
            keyboardType="decimal-pad"
            value={newBalance}
            onChangeText={(v) => setNewBalance(v.replace(/,/g, '.'))}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Motivo del Ajuste (Auditoría)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Arqueo inicial, puesta en 0, ajuste de caja..."
            placeholderTextColor={Colors.textMuted}
            value={reason}
            onChangeText={setReason}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Código Único de Programador</Text>
          <View style={styles.codeInputWrapper}>
            <Ionicons name="key-outline" size={18} color={Colors.accentGold} />
            <TextInput
              style={styles.codeInput}
              placeholder="Código de creador"
              placeholderTextColor={Colors.textMuted}
              keyboardType="number-pad"
              secureTextEntry
              value={masterCode}
              onChangeText={(v) => {
                setMasterCode(v);
                if (error) setError('');
              }}
            />
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color={Colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <ClayButton
          title="Autorizar y Guardar Saldo"
          icon="shield-checkmark"
          variant="gold"
          shimmer
          loading={loading}
          onPress={handleSave}
          style={{ marginTop: 4, marginBottom: 8 }}
        />
      </ShakeView>
    </GlassSheetModal>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconMedallion: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 215, 0, 0.14)',
    borderTopWidth: 1,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.accentGold,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  currentBalanceBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.62)',
    borderRadius: 14,
    padding: 13,
    marginBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.09)',
  },
  currentLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  currentValue: {
    fontSize: 16.5,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  inputGroup: {
    marginBottom: 14,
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
    marginBottom: 4,
  },
  zeroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    borderTopWidth: 1,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.45)',
  },
  zeroBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.accentGold,
  },
  amountInput: {
    backgroundColor: 'rgba(4, 7, 15, 0.82)',
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: Colors.accentGold,
    color: Colors.textPrimary,
    paddingHorizontal: 14,
    height: 50,
    fontSize: 20,
    fontWeight: '800',
  },
  input: {
    backgroundColor: 'rgba(4, 7, 15, 0.68)',
    borderRadius: 13,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    color: Colors.textPrimary,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 13,
  },
  codeInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.82)',
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: Colors.borderGold,
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
  },
  codeInput: {
    flex: 1,
    color: Colors.accentGold,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 4,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 82, 82, 0.14)',
    padding: 10,
    borderRadius: 11,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.3)',
  },
  errorText: {
    color: Colors.danger,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
});
