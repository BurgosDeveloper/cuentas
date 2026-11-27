import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '../theme/colors';
import { GlassSheetModal } from './GlassSheetModal';
import { ClayButton, ShakeView } from './AnimatedWidgets';
import { MASTER_CREATOR_CODE } from '@cuentas/shared';

interface CreatorCodeModalProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  isDestructive?: boolean;
  showReasonInput?: boolean;
  onClose: () => void;
  onConfirm: (masterCode: string, reason?: string) => Promise<void>;
}

export const CreatorCodeModal: React.FC<CreatorCodeModalProps> = ({
  visible,
  title = 'Autorización de Creador',
  subtitle = 'Ingresa el código único de programador para autorizar esta operación. Quedará registrada en la bitácora de auditoría.',
  actionLabel = 'Autorizar y Ejecutar',
  isDestructive = false,
  showReasonInput = true,
  onClose,
  onConfirm,
}) => {
  const [code, setCode] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setCode('');
      setReason('');
      setError('');
      setShakeTrigger(0);
      setLoading(false);
    }
  }, [visible]);

  const handleSubmit = async () => {
    const trimmed = code.trim();
    if (trimmed !== MASTER_CREATOR_CODE) {
      setShakeTrigger((c) => c + 1);
      setError('Código de creador incorrecto. Acceso denegado.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await onConfirm(trimmed, reason.trim() || undefined);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } catch (err: any) {
      setShakeTrigger((c) => c + 1);
      setError(err.message || 'No se pudo completar la operación.');
    } finally {
      setLoading(false);
    }
  };

  const accentColor = isDestructive ? Colors.danger : Colors.accentGold;

  return (
    <GlassSheetModal
      visible={visible}
      onClose={onClose}
      mode="dialog"
      accentColor={accentColor}
    >
      <ShakeView shakeTrigger={shakeTrigger}>
        <View style={styles.headerRow}>
          <View
            style={[
              styles.iconBadge,
              {
                backgroundColor: isDestructive
                  ? 'rgba(255, 82, 82, 0.18)'
                  : 'rgba(255, 215, 0, 0.18)',
                borderTopColor: accentColor,
                borderBottomColor: 'rgba(0,0,0,0.55)',
              },
            ]}
          >
            <Ionicons
              name={isDestructive ? 'shield-checkmark' : 'key'}
              size={22}
              color={accentColor}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.badgeText}>PROTECCIÓN DE AUDITORÍA</Text>
          </View>
          <TouchableOpacity onPress={onClose} disabled={loading}>
            <Ionicons name="close" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Código Único de Programador</Text>
          <View style={styles.codeInputWrapper}>
            <Ionicons name="keypad-outline" size={18} color={Colors.accentGold} />
            <TextInput
              style={styles.codeInput}
              placeholder="••••••••"
              placeholderTextColor={Colors.textMuted}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={12}
              value={code}
              onChangeText={(val) => {
                setCode(val);
                if (error) setError('');
              }}
              autoFocus
            />
          </View>
        </View>

        {showReasonInput && (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Motivo / Nota de Auditoría (Opcional)</Text>
            <TextInput
              style={styles.reasonInput}
              placeholder="Ej. Corrección de monto, ajuste de cierre..."
              placeholderTextColor={Colors.textMuted}
              value={reason}
              onChangeText={setReason}
            />
          </View>
        )}

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color={Colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.actionsRow}>
          <ClayButton
            title="Cancelar"
            variant="glass"
            compact
            disabled={loading}
            onPress={onClose}
            style={{ flex: 0.8 }}
          />
          <ClayButton
            title={actionLabel}
            icon={isDestructive ? 'trash-outline' : 'checkmark-circle'}
            variant={isDestructive ? 'danger' : 'gold'}
            shimmer={!isDestructive}
            compact
            loading={loading}
            onPress={handleSubmit}
            style={{ flex: 1.4 }}
          />
        </View>
      </ShakeView>
    </GlassSheetModal>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  iconBadge: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderTopWidth: 1.4,
    borderBottomWidth: 1.6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.accentGold,
    letterSpacing: 1,
    marginTop: 2,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  codeInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.82)',
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: Colors.accentGold,
    paddingHorizontal: 14,
    height: 50,
    gap: 10,
  },
  codeInput: {
    flex: 1,
    color: Colors.accentGold,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 6,
  },
  reasonInput: {
    backgroundColor: 'rgba(4, 7, 15, 0.68)',
    borderRadius: 13,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    color: Colors.textPrimary,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 13,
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
    borderColor: 'rgba(255, 82, 82, 0.35)',
  },
  errorText: {
    color: Colors.danger,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
});
