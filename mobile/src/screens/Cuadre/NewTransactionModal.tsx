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
import {
  ClayButton,
  BouncyCheck,
  ShakeView,
  ScalePressable,
} from '../../components/AnimatedWidgets';
import { useFinancial } from '../../context/FinancialContext';
import {
  CreateTransactionSchema,
  UpdateTransactionSchema,
  MASTER_CREATOR_CODE,
} from '@cuentas/shared';

interface NewTransactionModalProps {
  visible: boolean;
  editingTransaction?: any | null;
  onClose: () => void;
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  visible,
  editingTransaction = null,
  onClose,
}) => {
  const { accounts, thirds, projects, createTransaction, updateTransaction } = useFinancial();
  const isEditing = !!editingTransaction;

  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'VES' | 'COP'>('USD');
  const [exchangeRate, setExchangeRate] = useState('1');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedThirdId, setSelectedThirdId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isSettled, setIsSettled] = useState(false);
  const [note, setNote] = useState('');
  const [masterCode, setMasterCode] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [saving, setSaving] = useState(false);

  const [splits, setSplits] = useState<
    Array<{ thirdPartyId: string; amount: string; note: string }>
  >([]);

  useEffect(() => {
    if (!visible) return;
    setShakeTrigger(0);
    if (editingTransaction) {
      setType(editingTransaction.type || 'EXPENSE');
      setTitle(editingTransaction.title || '');
      setAmount(String(editingTransaction.amountOriginal ?? ''));
      setCurrency(editingTransaction.currency || 'USD');
      setExchangeRate(String(editingTransaction.exchangeRate ?? '1'));
      setSelectedAccountId(editingTransaction.accountId || accounts[0]?.id || '');
      setSelectedThirdId(editingTransaction.thirdPartyId || null);
      setSelectedProjectId(editingTransaction.projectId || null);
      setIsSettled(!!editingTransaction.isSettled);
      setNote(editingTransaction.note || '');
      setMasterCode('');
      if (Array.isArray(editingTransaction.splits) && editingTransaction.splits.length > 0) {
        setSplits(
          editingTransaction.splits.map((s: any) => ({
            thirdPartyId: s.thirdPartyId || s.thirdParty?.id || thirds[0]?.id || '',
            amount: String(s.amount ?? ''),
            note: s.note || '',
          }))
        );
      } else {
        setSplits([]);
      }
    } else {
      setType('EXPENSE');
      setTitle('');
      setAmount('');
      setCurrency('USD');
      setExchangeRate('1');
      setSelectedAccountId(accounts[0]?.id || '');
      setSelectedThirdId(null);
      setSelectedProjectId(null);
      setIsSettled(false);
      setNote('');
      setMasterCode('');
      setSplits([]);
    }
  }, [visible, editingTransaction, accounts, thirds]);

  const handleCurrencyChange = (curr: 'USD' | 'VES' | 'COP') => {
    setCurrency(curr);
    if (curr === 'USD') {
      setExchangeRate('1');
    }
    const matchingAcc = accounts.find((a) => a.currency === curr);
    if (matchingAcc) {
      setSelectedAccountId(matchingAcc.id);
    }
  };

  const handleSelectAccount = (acc: any) => {
    setSelectedAccountId(acc.id);
    if (acc.currency && acc.currency !== currency) {
      setCurrency(acc.currency);
      if (acc.currency === 'USD') {
        setExchangeRate('1');
      }
    }
  };

  const addSplit = () => {
    if (thirds.length === 0) {
      Alert.alert('Terceros', 'Primero registra al menos un tercero en la pestaña Terceros.');
      return;
    }
    setSplits([...splits, { thirdPartyId: thirds[0].id, amount: '', note: '' }]);
  };

  const removeSplit = (index: number) => {
    setSplits(splits.filter((_, i) => i !== index));
  };

  const updateSplit = (index: number, field: string, value: string) => {
    const updated = [...splits];
    (updated[index] as any)[field] = field === 'amount' ? value.replace(/,/g, '.') : value;
    setSplits(updated);
  };

  const handleSave = async () => {
    const parsedAmount = parseFloat(amount.replace(/,/g, '.'));
    const parsedRate =
      currency === 'USD' ? 1.0 : parseFloat(exchangeRate.replace(/,/g, '.')) || 1.0;

    if (!title.trim()) {
      Alert.alert('Validación', 'El concepto es obligatorio.');
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Validación', 'El monto debe ser mayor a 0.');
      return;
    }
    const finalAccountId = selectedAccountId || accounts[0]?.id;
    if (!finalAccountId) {
      Alert.alert('Validación', 'Debes seleccionar una cuenta financiera.');
      return;
    }

    const basePayload = {
      title: title.trim(),
      type,
      amountOriginal: parsedAmount,
      currency,
      exchangeRate: parsedRate,
      accountId: finalAccountId,
      thirdPartyId: splits.length > 0 ? null : selectedThirdId || null,
      projectId: selectedProjectId || null,
      isSettled,
      note: note.trim() || null,
      splits: splits
        .filter((s) => parseFloat(s.amount) > 0)
        .map((s) => ({
          thirdPartyId: s.thirdPartyId,
          amount: parseFloat(s.amount),
          note: s.note?.trim() || undefined,
        })),
    };

    if (isEditing) {
      if (masterCode.trim() !== MASTER_CREATOR_CODE) {
        setShakeTrigger((c) => c + 1);
        Alert.alert(
          'Código de Creador Requerido',
          'Para editar un registro existente debes ingresar el código único de programador.'
        );
        return;
      }

      const editPayload = {
        ...basePayload,
        masterCode: masterCode.trim(),
      };

      const validation = UpdateTransactionSchema.safeParse(editPayload);
      if (!validation.success) {
        Alert.alert('Error', validation.error.errors[0]?.message || 'Datos inválidos');
        return;
      }

      setSaving(true);
      try {
        await updateTransaction(editingTransaction.id, editPayload);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onClose();
      } catch (err: any) {
        Alert.alert('Error', err.message || 'No se pudo actualizar el movimiento');
      } finally {
        setSaving(false);
      }
    } else {
      const validation = CreateTransactionSchema.safeParse(basePayload);
      if (!validation.success) {
        Alert.alert('Error', validation.error.errors[0]?.message || 'Datos inválidos');
        return;
      }

      setSaving(true);
      try {
        await createTransaction(basePayload);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onClose();
      } catch (err: any) {
        Alert.alert('Error', err.message || 'No se pudo guardar');
      } finally {
        setSaving(false);
      }
    }
  };

  return (
    <GlassSheetModal visible={visible} onClose={onClose} mode="sheet" maxHeight="92%">
      <ShakeView shakeTrigger={shakeTrigger}>
        <View style={styles.modalHeader}>
          <View>
            <Text style={styles.modalTitle}>
              {isEditing ? 'Editar Movimiento' : 'Nuevo Movimiento'}
            </Text>
            {isEditing && (
              <Text style={styles.modalSubtitle}>
                Protegido por Código Único de Creador • Auditoría BD
              </Text>
            )}
          </View>
          <TouchableOpacity onPress={onClose} disabled={saving}>
            <Ionicons name="close" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
          {/* Selector Tipo: Ingreso / Egreso */}
          <View style={styles.typeSelector}>
            <ScalePressable
              style={[
                styles.typeBtn,
                type === 'EXPENSE' && {
                  backgroundColor: Colors.danger,
                  borderTopColor: 'rgba(255,200,200,0.6)',
                },
              ]}
              onPress={() => setType('EXPENSE')}
              scaleTo={0.96}
              haptic
            >
              <Ionicons
                name="arrow-up-circle"
                size={16}
                color={type === 'EXPENSE' ? Colors.bgDark : Colors.danger}
              />
              <Text
                style={[
                  styles.typeBtnText,
                  type === 'EXPENSE' && { color: Colors.bgDark, fontWeight: '900' },
                ]}
              >
                Egreso (Gasto)
              </Text>
            </ScalePressable>

            <ScalePressable
              style={[
                styles.typeBtn,
                type === 'INCOME' && {
                  backgroundColor: Colors.success,
                  borderTopColor: 'rgba(200,255,220,0.6)',
                },
              ]}
              onPress={() => setType('INCOME')}
              scaleTo={0.96}
              haptic
            >
              <Ionicons
                name="arrow-down-circle"
                size={16}
                color={type === 'INCOME' ? Colors.bgDark : Colors.success}
              />
              <Text
                style={[
                  styles.typeBtnText,
                  type === 'INCOME' && { color: Colors.bgDark, fontWeight: '900' },
                ]}
              >
                Ingreso (Cobro)
              </Text>
            </ScalePressable>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Concepto / Descripción</Text>
            <TextInput
              style={styles.input}
              placeholder="ej. Servidor, Tortas, Kenyer, Moto..."
              placeholderTextColor={Colors.textMuted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1.2 }]}>
              <Text style={styles.label}>Monto</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor={Colors.textMuted}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={(v) => setAmount(v.replace(/,/g, '.'))}
              />
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Moneda</Text>
              <View style={styles.currencyRow}>
                {(['USD', 'VES', 'COP'] as const).map((curr) => (
                  <TouchableOpacity
                    key={curr}
                    style={[styles.currPill, currency === curr && styles.currPillActive]}
                    onPress={() => handleCurrencyChange(curr)}
                  >
                    <Text
                      style={[
                        styles.currPillText,
                        currency === curr && styles.currPillTextActive,
                      ]}
                    >
                      {curr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {currency !== 'USD' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tasa de cambio hacia USD</Text>
              <TextInput
                style={styles.input}
                placeholder="ej. 3200 (COP) o 1000 (VES)"
                placeholderTextColor={Colors.textMuted}
                keyboardType="decimal-pad"
                value={exchangeRate}
                onChangeText={(v) => setExchangeRate(v.replace(/,/g, '.'))}
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cuenta Financiera Afectada</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.pillsScroll}
            >
              {accounts.map((acc) => (
                <TouchableOpacity
                  key={acc.id}
                  style={[
                    styles.accountPill,
                    (selectedAccountId === acc.id ||
                      (!selectedAccountId && acc === accounts[0])) &&
                      styles.accountPillActive,
                  ]}
                  onPress={() => handleSelectAccount(acc)}
                >
                  <Ionicons name="wallet-outline" size={14} color={Colors.accentGold} />
                  <Text style={styles.accountPillText}>
                    {acc.name} ({acc.currency})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {thirds.length > 0 && splits.length === 0 && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Asignar a Tercero (Opcional)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.pillsScroll}
              >
                <TouchableOpacity
                  style={[styles.thirdPill, !selectedThirdId && styles.thirdPillActive]}
                  onPress={() => setSelectedThirdId(null)}
                >
                  <Text style={styles.thirdPillText}>Ninguno</Text>
                </TouchableOpacity>
                {thirds.map((th) => (
                  <TouchableOpacity
                    key={th.id}
                    style={[
                      styles.thirdPill,
                      selectedThirdId === th.id && styles.thirdPillActive,
                    ]}
                    onPress={() => setSelectedThirdId(th.id)}
                  >
                    <Text style={styles.thirdPillText}>{th.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.splitSection}>
            <View style={styles.splitHeader}>
              <Text style={styles.label}>Reparto de Gasto con Terceros (Splits)</Text>
              <TouchableOpacity style={styles.addSplitBtn} onPress={addSplit}>
                <Ionicons name="add-circle" size={16} color={Colors.accentGold} />
                <Text style={styles.addSplitText}>+ Añadir</Text>
              </TouchableOpacity>
            </View>

            {splits.map((s, idx) => (
              <View key={idx} style={styles.splitRow}>
                <View style={{ flex: 1.5 }}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {thirds.map((t) => (
                      <TouchableOpacity
                        key={t.id}
                        style={[
                          styles.splitThirdPill,
                          s.thirdPartyId === t.id && styles.splitThirdPillActive,
                        ]}
                        onPress={() => updateSplit(idx, 'thirdPartyId', t.id)}
                      >
                        <Text
                          style={[
                            styles.splitThirdText,
                            s.thirdPartyId === t.id && {
                              color: Colors.bgDark,
                              fontWeight: '800',
                            },
                          ]}
                        >
                          {t.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                <TextInput
                  style={[styles.input, { flex: 0.8, height: 38 }]}
                  placeholder="Monto $"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="decimal-pad"
                  value={s.amount}
                  onChangeText={(val) => updateSplit(idx, 'amount', val)}
                />
                <TouchableOpacity onPress={() => removeSplit(idx)}>
                  <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {projects.length > 0 && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Asignar a Proyecto (Opcional)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.pillsScroll}
              >
                <TouchableOpacity
                  style={[styles.thirdPill, !selectedProjectId && styles.thirdPillActive]}
                  onPress={() => setSelectedProjectId(null)}
                >
                  <Text style={styles.thirdPillText}>Ninguno</Text>
                </TouchableOpacity>
                {projects.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[
                      styles.thirdPill,
                      selectedProjectId === p.id && styles.thirdPillActive,
                    ]}
                    onPress={() => setSelectedProjectId(p.id)}
                  >
                    <Text style={styles.thirdPillText}>{p.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nota / Observación (Opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Detalle adicional o referencia..."
              placeholderTextColor={Colors.textMuted}
              value={note}
              onChangeText={setNote}
            />
          </View>

          <TouchableOpacity
            style={styles.settledToggleRow}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setIsSettled(!isSettled);
            }}
            activeOpacity={0.75}
          >
            <BouncyCheck checked={isSettled} size={24} activeColor={Colors.accentGold} />
            <View>
              <Text style={styles.settledTitle}>
                {isSettled ? 'Marcado como Saldado / Pagado' : 'Pendiente por Cuadrar'}
              </Text>
              <Text style={styles.settledSubtitle}>
                {isSettled
                  ? 'No impactará la suma del Cuadre Diario'
                  : 'Aparecerá activo en la lista del Cuadre'}
              </Text>
            </View>
          </TouchableOpacity>

          {isEditing && (
            <View style={styles.masterCodeBox}>
              <View style={styles.masterCodeHeader}>
                <Ionicons name="key" size={16} color={Colors.accentGold} />
                <Text style={styles.masterCodeLabel}>
                  Código Único de Programador (Obligatorio para Editar)
                </Text>
              </View>
              <TextInput
                style={styles.masterCodeInput}
                placeholder="Ingresa el código de creador..."
                placeholderTextColor={Colors.textMuted}
                keyboardType="number-pad"
                secureTextEntry
                value={masterCode}
                onChangeText={setMasterCode}
              />
            </View>
          )}

          <ClayButton
            title={isEditing ? 'Autorizar y Guardar Cambios' : 'Guardar Movimiento'}
            iconRight={isEditing ? 'shield-checkmark' : 'save-outline'}
            variant="gold"
            shimmer
            loading={saving}
            onPress={handleSave}
            style={{ marginTop: 10, marginBottom: 18 }}
          />
        </ScrollView>
      </ShakeView>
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
  formScroll: {
    maxHeight: 540,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 13,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(255,255,255,0.16)',
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(0,0,0,0.55)',
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
  },
  typeBtnText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'rgba(4, 7, 15, 0.72)',
    borderRadius: 13,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    color: Colors.textPrimary,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 4,
    height: 46,
    alignItems: 'center',
  },
  currPill: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    backgroundColor: 'rgba(4, 7, 15, 0.5)',
  },
  currPillActive: {
    backgroundColor: Colors.accentGold,
    borderColor: Colors.accentGold,
  },
  currPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  currPillTextActive: {
    color: Colors.bgDark,
    fontWeight: '900',
  },
  pillsScroll: {
    flexDirection: 'row',
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    marginRight: 8,
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
  },
  accountPillActive: {
    borderTopColor: Colors.clayGoldTop,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
  },
  accountPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  thirdPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    backgroundColor: 'rgba(4, 7, 15, 0.5)',
    marginRight: 6,
  },
  thirdPillActive: {
    borderColor: Colors.accentGold,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
  },
  thirdPillText: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  splitSection: {
    marginVertical: 10,
    padding: 12,
    borderRadius: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    backgroundColor: 'rgba(4, 7, 15, 0.5)',
  },
  splitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addSplitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addSplitText: {
    color: Colors.accentGold,
    fontSize: 12,
    fontWeight: '800',
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 4,
  },
  splitThirdPill: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    marginRight: 4,
  },
  splitThirdPillActive: {
    backgroundColor: Colors.accentGold,
    borderColor: Colors.accentGold,
  },
  splitThirdText: {
    fontSize: 11,
    color: Colors.textPrimary,
  },
  settledToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 14,
  },
  settledTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  settledSubtitle: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  masterCodeBox: {
    backgroundColor: 'rgba(255, 215, 0, 0.09)',
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: Colors.borderGold,
    padding: 12,
    marginVertical: 8,
  },
  masterCodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  masterCodeLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.accentGold,
  },
  masterCodeInput: {
    backgroundColor: 'rgba(4, 7, 15, 0.85)',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.accentGold,
    color: Colors.accentGold,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 4,
  },
});
