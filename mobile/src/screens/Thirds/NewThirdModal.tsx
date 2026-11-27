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
import { ClayButton, ShakeView } from '../../components/AnimatedWidgets';
import { useFinancial } from '../../context/FinancialContext';
import { CreateThirdPartySchema, MASTER_CREATOR_CODE } from '@cuentas/shared';

interface NewThirdModalProps {
  visible: boolean;
  editingThird?: any | null;
  onClose: () => void;
}

export const NewThirdModal: React.FC<NewThirdModalProps> = ({
  visible,
  editingThird = null,
  onClose,
}) => {
  const { createThird, updateThird } = useFinancial();
  const isEditing = !!editingThird;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [masterCode, setMasterCode] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(0);

  useEffect(() => {
    if (!visible) return;
    setShakeTrigger(0);
    if (editingThird) {
      setName(editingThird.name || '');
      setPhone(editingThird.phone || '');
      setNotes(editingThird.notes || '');
      setMasterCode('');
    } else {
      setName('');
      setPhone('');
      setNotes('');
      setMasterCode('');
    }
  }, [visible, editingThird]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validación', 'El nombre del tercero es obligatorio.');
      return;
    }

    if (isEditing) {
      if (masterCode.trim() !== MASTER_CREATOR_CODE) {
        setShakeTrigger((c) => c + 1);
        Alert.alert(
          'Código Requerido',
          'Debes ingresar el código único de programador para editar un tercero.'
        );
        return;
      }

      try {
        await updateThird(editingThird.id, {
          name: name.trim(),
          phone: phone.trim() || null,
          notes: notes.trim() || null,
          masterCode: masterCode.trim(),
        });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onClose();
      } catch (err: any) {
        Alert.alert('Error', err.message || 'No se pudo actualizar el tercero');
      }
      return;
    }

    const payload = {
      name: name.trim(),
      phone: phone.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    const validation = CreateThirdPartySchema.safeParse(payload);
    if (!validation.success) {
      Alert.alert('Error', validation.error.errors[0]?.message || 'Datos inválidos');
      return;
    }

    try {
      await createThird(payload);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo guardar el tercero');
    }
  };

  return (
    <GlassSheetModal visible={visible} onClose={onClose} mode="sheet">
      <ShakeView shakeTrigger={shakeTrigger}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>
            {isEditing ? 'Editar Tercero / Contacto' : 'Nuevo Tercero / Contacto'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nombre o Alias</Text>
          <TextInput
            style={styles.input}
            placeholder="ej. Luis, Arow, Basílico, Kenyer, Raquel..."
            placeholderTextColor={Colors.textMuted}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Teléfono (Opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="ej. +58 412..."
            placeholderTextColor={Colors.textMuted}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Notas adicionales</Text>
          <TextInput
            style={styles.input}
            placeholder="ej. Socio de negocio, proveedor..."
            placeholderTextColor={Colors.textMuted}
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {isEditing && (
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: Colors.accentGold }]}>
              Código Único de Programador
            </Text>
            <TextInput
              style={[
                styles.input,
                { borderColor: Colors.accentGold, color: Colors.accentGold, fontWeight: '800' },
              ]}
              placeholder="Código de creador..."
              placeholderTextColor={Colors.textMuted}
              keyboardType="number-pad"
              secureTextEntry
              value={masterCode}
              onChangeText={setMasterCode}
            />
          </View>
        )}

        <ClayButton
          title={isEditing ? 'Autorizar y Guardar Cambios' : 'Guardar Tercero'}
          iconRight={isEditing ? 'shield-checkmark' : 'person-add-outline'}
          variant="gold"
          shimmer
          onPress={handleSave}
          style={{ marginTop: 10, marginBottom: 8 }}
        />
      </ShakeView>
    </GlassSheetModal>
  );
};

const styles = StyleSheet.create({
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.accentGold,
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
});
