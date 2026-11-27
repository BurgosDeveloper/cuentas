import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';
import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { GlassCard } from '../../components/GlassCard';
import {
  FloatingOrbiter,
  MotionView,
  ClayButton,
  ScalePressable,
  AnimatedProgressBar,
} from '../../components/AnimatedWidgets';
import { useAuth } from '../../context/AuthContext';
import { BootstrapMasterSchema } from '@cuentas/shared';
import { ServerConfigModal } from '../../components/ServerConfigModal';

const normalizeNum = (v: string) => v.replace(/,/g, '.');

export const BootstrapScreen: React.FC = () => {
  const { bootstrap, isLoading } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [showServerModal, setShowServerModal] = useState(false);

  // Paso 1
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');

  // Paso 2 (Saldos Iniciales de Bienvenida)
  const [bancamigaUSD, setBancamigaUSD] = useState('');
  const [bancamigaBS, setBancamigaBS] = useState('');
  const [efectivoUSD, setEfectivoUSD] = useState('');
  const [efectivoCOP, setEfectivoCOP] = useState('');

  const handleNextStep = () => {
    if (!username.trim() || username.length < 3) {
      Alert.alert('Atención', 'El usuario debe tener al menos 3 caracteres.');
      return;
    }
    if (!password || password.length < 6) {
      Alert.alert('Atención', 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (!/^\d{6}$/.test(pin)) {
      Alert.alert('Atención', 'El PIN debe ser exactamente de 6 dígitos numéricos.');
      return;
    }
    setStep(2);
  };

  const handleCompleteBootstrap = async () => {
    const payload = {
      username: username.trim(),
      password,
      pin,
      initialBalances: {
        bancamigaUSD: parseFloat(normalizeNum(bancamigaUSD)) || 0,
        bancamigaBS: parseFloat(normalizeNum(bancamigaBS)) || 0,
        efectivoUSD: parseFloat(normalizeNum(efectivoUSD)) || 0,
        efectivoCOP: parseFloat(normalizeNum(efectivoCOP)) || 0,
      },
    };

    const validation = BootstrapMasterSchema.safeParse(payload);
    if (!validation.success) {
      Alert.alert('Validación', validation.error.errors[0]?.message || 'Datos incompletos');
      return;
    }

    try {
      await bootstrap(payload);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo configurar la cuenta.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bgDark }}>
      <AmbientBackdrop variant="auth" />

      <ScalePressable
        style={styles.serverFloatingBtn}
        onPress={() => setShowServerModal(true)}
        scaleTo={0.93}
        haptic
      >
        <Ionicons name="server-outline" size={14} color={Colors.accentGold} />
        <Text style={styles.serverFloatingText}>Servidor</Text>
      </ScalePressable>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <MotionView from={{ opacity: 0, translateY: -16 }} style={styles.header}>
          <FloatingOrbiter size={100}>
            <Image
              source={require('../../../assets/logos/logo_mediano_logix.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </FloatingOrbiter>
          <Text style={styles.appTitle}>CUENTAS</Text>
          <Text style={styles.subtitle}>Configuración Inicial • Acceso VIP</Text>
        </MotionView>

        <MotionView delay={70} style={styles.progressWrap}>
          <AnimatedProgressBar
            progress={step === 1 ? 50 : 100}
            color={step === 1 ? Colors.accentGold : Colors.success}
            height={6}
          />
        </MotionView>

        <MotionView delay={110} from={{ opacity: 0, translateY: 20 }}>
          <GlassCard isGoldHighlighted={step === 2} useBlur shimmer>
            {step === 1 ? (
              <View>
                <View style={styles.stepHeader}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>PASO 1 DE 2</Text>
                  </View>
                  <Text style={styles.stepTitle}>Credenciales Maestras</Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Usuario Maestro</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="person-outline"
                      size={18}
                      color={Colors.accentGold}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="ej. mi_usuario"
                      placeholderTextColor={Colors.textMuted}
                      value={username}
                      onChangeText={setUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Contraseña</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={18}
                      color={Colors.accentGold}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Mínimo 6 caracteres"
                      placeholderTextColor={Colors.textMuted}
                      secureTextEntry
                      value={password}
                      onChangeText={setPassword}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>PIN de Acceso Rápido (6 Dígitos)</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="keypad-outline"
                      size={18}
                      color={Colors.accentGold}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="ej. 123456"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="numeric"
                      maxLength={6}
                      secureTextEntry
                      value={pin}
                      onChangeText={setPin}
                    />
                  </View>
                </View>

                <ClayButton
                  title="Siguiente: Inicializar Billeteras"
                  iconRight="arrow-forward"
                  variant="gold"
                  shimmer
                  onPress={handleNextStep}
                  style={{ marginTop: 8 }}
                />
              </View>
            ) : (
              <View>
                <View style={styles.stepHeader}>
                  <View style={[styles.stepBadge, { backgroundColor: 'rgba(0, 230, 118, 0.2)' }]}>
                    <Text style={[styles.stepBadgeText, { color: Colors.success }]}>PASO 2 DE 2</Text>
                  </View>
                  <Text style={styles.stepTitle}>Saldos Iniciales de Bienvenida</Text>
                </View>
                <Text style={styles.stepDesc}>
                  Ingresa el saldo real disponible en cada cuenta para comenzar 100% cuadrado:
                </Text>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Bancamiga USD ($)</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="wallet-outline"
                      size={18}
                      color={Colors.usd}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="0.00"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="decimal-pad"
                      value={bancamigaUSD}
                      onChangeText={(v) => setBancamigaUSD(normalizeNum(v))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Bancamiga BS (Bs)</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="card-outline"
                      size={18}
                      color={Colors.ves}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="0.00"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="decimal-pad"
                      value={bancamigaBS}
                      onChangeText={(v) => setBancamigaBS(normalizeNum(v))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Efectivo USD ($)</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="cash-outline"
                      size={18}
                      color={Colors.usd}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="0.00"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="decimal-pad"
                      value={efectivoUSD}
                      onChangeText={(v) => setEfectivoUSD(normalizeNum(v))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Efectivo COP ($)</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="cash-outline"
                      size={18}
                      color={Colors.cop}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="0.00"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="decimal-pad"
                      value={efectivoCOP}
                      onChangeText={(v) => setEfectivoCOP(normalizeNum(v))}
                    />
                  </View>
                </View>

                <View style={styles.btnRow}>
                  <ClayButton
                    title="Atrás"
                    icon="arrow-back"
                    variant="glass"
                    onPress={() => setStep(1)}
                    style={{ flex: 0.7 }}
                  />
                  <ClayButton
                    title="Activar Cuenta"
                    iconRight="checkmark-done"
                    variant="gold"
                    shimmer
                    loading={isLoading}
                    onPress={handleCompleteBootstrap}
                    style={{ flex: 1.3 }}
                  />
                </View>
              </View>
            )}
          </GlassCard>
        </MotionView>

        <ServerConfigModal
          visible={showServerModal}
          onClose={() => setShowServerModal(false)}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 72,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 14,
  },
  logo: {
    width: 54,
    height: 54,
  },
  appTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: Colors.accentGold,
    letterSpacing: 3,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
    fontWeight: '600',
  },
  progressWrap: {
    marginBottom: 12,
    paddingHorizontal: 6,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  stepBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.35)',
  },
  stepBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.accentGold,
    letterSpacing: 0.5,
  },
  stepTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  stepDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 14,
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 13,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.72)',
    borderRadius: 14,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(0, 0, 0, 0.6)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 13,
    height: 48,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  serverFloatingBtn: {
    position: 'absolute',
    top: 44,
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(27, 61, 129, 0.42)',
    borderTopWidth: 1.2,
    borderTopColor: Colors.clayTopLight,
    borderBottomWidth: 1.4,
    borderBottomColor: Colors.clayBottomShadow,
    zIndex: 10,
  },
  serverFloatingText: {
    color: Colors.accentGold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
