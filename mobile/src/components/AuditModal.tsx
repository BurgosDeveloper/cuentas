import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';
import { GlassSheetModal } from './GlassSheetModal';
import { ClayButton, ScalePressable } from './AnimatedWidgets';
import { useFinancial } from '../context/FinancialContext';
import { CreatorCodeModal } from './CreatorCodeModal';

interface AuditModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AuditModal: React.FC<AuditModalProps> = ({ visible, onClose }) => {
  const { auditData, refreshAudit, restoreTransaction } = useFinancial();
  const [tab, setTab] = useState<'logs' | 'deleted'>('logs');
  const [restoreTargetId, setRestoreTargetId] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      refreshAudit();
    }
  }, [visible, refreshAudit]);

  const getActionMeta = (action: string) => {
    switch (action) {
      case 'DELETE':
        return { label: 'ELIMINACIÓN', color: Colors.danger, icon: 'trash-outline' };
      case 'UPDATE':
        return { label: 'EDICIÓN', color: '#38BDF8', icon: 'create-outline' };
      case 'BALANCE_ADJUST':
        return { label: 'AJUSTE SALDO', color: Colors.accentGold, icon: 'options-outline' };
      case 'TRANSFER':
        return { label: 'TRASPASO', color: '#A78BFA', icon: 'swap-horizontal-outline' };
      case 'RESTORE':
        return { label: 'RESTAURACIÓN', color: Colors.success, icon: 'refresh-circle-outline' };
      default:
        return { label: action, color: Colors.textSecondary, icon: 'shield-checkmark-outline' };
    }
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString('es-VE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <>
      <GlassSheetModal visible={visible} onClose={onClose} mode="sheet" maxHeight="88%">
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={styles.headerMedallion}>
              <Ionicons name="shield-checkmark" size={20} color={Colors.accentGold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Bitácora de Auditoría BD</Text>
              <Text style={styles.subtitle}>
                Registro inmutable de ediciones, saldos y eliminaciones
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'logs' && styles.tabBtnActive]}
            onPress={() => setTab('logs')}
          >
            <Ionicons
              name="list-outline"
              size={15}
              color={tab === 'logs' ? Colors.bgDark : Colors.textSecondary}
            />
            <Text style={[styles.tabText, tab === 'logs' && styles.tabTextActive]}>
              Historial ({auditData.logs.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, tab === 'deleted' && styles.tabBtnActive]}
            onPress={() => setTab('deleted')}
          >
            <Ionicons
              name="archive-outline"
              size={15}
              color={tab === 'deleted' ? Colors.bgDark : Colors.textSecondary}
            />
            <Text style={[styles.tabText, tab === 'deleted' && styles.tabTextActive]}>
              Papelera Segura ({auditData.deletedTransactions.length})
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
          {tab === 'logs' ? (
            auditData.logs.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="shield-outline" size={40} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>Sin eventos de auditoría aún</Text>
                <Text style={styles.emptyDesc}>
                  Cualquier modificación de saldo, edición o eliminación con el código de creador quedará fijada aquí con fecha y hora exacta.
                </Text>
              </View>
            ) : (
              auditData.logs.map((log) => {
                const meta = getActionMeta(log.action);
                return (
                  <LinearGradient
                    key={log.id}
                    colors={['rgba(27, 61, 129, 0.22)', 'rgba(6, 9, 17, 0.88)']}
                    style={styles.logCard}
                  >
                    <View style={[styles.leftBar, { backgroundColor: meta.color }]} />
                    <View style={{ flex: 1 }}>
                      <View style={styles.logTopRow}>
                        <View style={[styles.badge, { backgroundColor: `${meta.color}22` }]}>
                          <Ionicons name={meta.icon as any} size={12} color={meta.color} />
                          <Text style={[styles.badgeText, { color: meta.color }]}>
                            {meta.label}
                          </Text>
                        </View>
                        <Text style={styles.dateText}>{formatDate(log.createdAt)}</Text>
                      </View>
                      <Text style={styles.logDesc}>{log.description}</Text>
                    </View>
                  </LinearGradient>
                );
              })
            )
          ) : auditData.deletedTransactions.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="checkmark-done-circle-outline" size={40} color={Colors.success} />
              <Text style={styles.emptyTitle}>Papelera vacía</Text>
              <Text style={styles.emptyDesc}>
                Los movimientos eliminados se resguardan aquí en la base de datos para evitar pérdidas accidentales y pueden restaurarse en cualquier momento.
              </Text>
            </View>
          ) : (
            auditData.deletedTransactions.map((tx) => (
              <LinearGradient
                key={tx.id}
                colors={['rgba(255, 82, 82, 0.14)', 'rgba(10, 15, 28, 0.9)']}
                style={styles.deletedCard}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.deletedTitle}>{tx.title}</Text>
                  <Text style={styles.deletedMeta}>
                    {tx.type === 'INCOME' ? 'Ingreso' : 'Egreso'} • {tx.currency}{' '}
                    {tx.amountOriginal.toFixed(2)} (${tx.amountUSD.toFixed(2)} USD)
                  </Text>
                  <Text style={styles.deletedDate}>
                    Cuenta: {tx.account?.name || 'N/A'} • Eliminado:{' '}
                    {tx.deletedAt ? formatDate(tx.deletedAt) : 'N/A'}
                  </Text>
                </View>

                <ScalePressable
                  scaleTo={0.92}
                  haptic
                  onPress={() => setRestoreTargetId(tx.id)}
                >
                  <ClayButton
                    title="Restaurar"
                    icon="refresh"
                    variant="gold"
                    compact
                    onPress={() => setRestoreTargetId(tx.id)}
                  />
                </ScalePressable>
              </LinearGradient>
            ))
          )}
        </ScrollView>
      </GlassSheetModal>

      <CreatorCodeModal
        visible={!!restoreTargetId}
        title="Restaurar Movimiento"
        subtitle="Ingresa el código único de creador para restaurar este registro y re-aplicar su impacto en el saldo de la cuenta."
        actionLabel="Restaurar Registro"
        showReasonInput={false}
        onClose={() => setRestoreTargetId(null)}
        onConfirm={async (masterCode) => {
          if (restoreTargetId) {
            await restoreTransaction(restoreTargetId, masterCode);
            Alert.alert('Restaurado', 'El movimiento fue restaurado exitosamente.');
          }
        }}
      />
    </>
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
    flex: 1,
  },
  headerMedallion: {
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
    fontSize: 17,
    fontWeight: '900',
    color: Colors.accentGold,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(4, 7, 15, 0.68)',
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: Colors.accentGold,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.bgDark,
    fontWeight: '900',
  },
  scrollArea: {
    marginBottom: 8,
    maxHeight: 460,
  },
  emptyBox: {
    padding: 30,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 10,
  },
  emptyDesc: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  logCard: {
    flexDirection: 'row',
    borderRadius: 15,
    borderTopWidth: 1,
    borderTopColor: Colors.clayTopLight,
    borderBottomWidth: 1.4,
    borderBottomColor: Colors.clayBottomShadow,
    padding: 12,
    marginVertical: 5,
    gap: 10,
  },
  leftBar: {
    width: 4,
    borderRadius: 2,
  },
  logTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  dateText: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  logDesc: {
    fontSize: 12,
    color: Colors.textPrimary,
    lineHeight: 17,
  },
  deletedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 82, 82, 0.45)',
    borderBottomWidth: 1.4,
    borderBottomColor: 'rgba(0, 0, 0, 0.5)',
    padding: 12,
    marginVertical: 5,
    gap: 10,
  },
  deletedTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  deletedMeta: {
    fontSize: 12,
    color: Colors.accentGold,
    fontWeight: '700',
    marginTop: 2,
  },
  deletedDate: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 3,
  },
});
