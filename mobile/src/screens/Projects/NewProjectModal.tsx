import React, { useState } from 'react';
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
import { ClayButton } from '../../components/AnimatedWidgets';
import { useFinancial } from '../../context/FinancialContext';
import { CreateProjectSchema } from '@cuentas/shared';

interface NewProjectModalProps {
  visible: boolean;
  onClose: () => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({ visible, onClose }) => {
  const { createProject } = useFinancial();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validación', 'El nombre del proyecto o bien es obligatorio.');
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      color: '#FFD700',
      icon: 'briefcase-outline',
    };

    const validation = CreateProjectSchema.safeParse(payload);
    if (!validation.success) {
      Alert.alert('Error', validation.error.errors[0]?.message || 'Datos inválidos');
      return;
    }

    try {
      await createProject(payload);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setName('');
      setDescription('');
      onClose();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo crear el proyecto');
    }
  };

  return (
    <GlassSheetModal visible={visible} onClose={onClose} mode="sheet">
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Nuevo Proyecto / Bien</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nombre del Proyecto</Text>
        <TextInput
          style={styles.input}
          placeholder="ej. Gastos de la moto, Proyecto Arow..."
          placeholderTextColor={Colors.textMuted}
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Descripción o Meta (Opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="ej. Reparaciones mecánicas, presupuesto..."
          placeholderTextColor={Colors.textMuted}
          value={description}
          onChangeText={setDescription}
        />
      </View>

      <ClayButton
        title="Crear Proyecto"
        iconRight="briefcase-outline"
        variant="gold"
        shimmer
        onPress={handleSave}
        style={{ marginTop: 10, marginBottom: 8 }}
      />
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
