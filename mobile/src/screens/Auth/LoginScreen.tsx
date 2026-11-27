import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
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
  ShakeView,
} from '../../components/AnimatedWidgets';
import { useAuth } from '../../context/AuthContext';
import { ServerConfigModal } from '../../components/ServerConfigModal';

interface LoginScreenProps {
  onSwitchToPin?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSwitchToPin }) => {
  const { login, isLoading } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [focusedField, setFocusedField] = useState<'user' | 'pass' | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [showServerModal, setShowServerModal] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setShakeTrigger((c) => c + 1);
      Alert.alert('Atención', 'Por favor ingresa usuario y contraseña');
      return;
    }

    try {
      await login({ username: username.trim(), password });
    } catch (err: any) {
      setShakeTrigger((c) => c + 1);
      Alert.alert('Acceso Denegado', err.message || 'Credenciales incorrectas');
    }
  };

  return (
    <View style={styles.container}>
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

      <MotionView from={{ opacity: 0, translateY: -16 }} style={styles.header}>
        <FloatingOrbiter size={106}>
          <Image
            source={require('../../../assets/logos/logo_mediano_logix.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </FloatingOrbiter>
        <Text style={styles.appTitle}>CUENTAS</Text>
        <Text style={styles.subtitle}>Acceso Corporativo • Bóveda VIP</Text>
      </MotionView>

      <MotionView delay={90} from={{ opacity: 0, translateY: 22 }}>
        <ShakeView shakeTrigger={shakeTrigger}>
          <GlassCard style={styles.card} useBlur shimmer>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Usuario</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'user' && styles.inputWrapperFocused,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={18}
                  color={Colors.accentGold}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Nombre de usuario"
                  placeholderTextColor={Colors.textMuted}
                  value={username}
                  onChangeText={setUsername}
                  onFocus={() => setFocusedField('user')}
                  onBlur={() => setFocusedField(null)}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contraseña</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'pass' && styles.inputWrapperFocused,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={Colors.accentGold}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedField('pass')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            <ClayButton
              title="Iniciar Sesión"
              iconRight="log-in-outline"
              variant="gold"
              shimmer
              loading={isLoading}
              onPress={handleLogin}
              style={{ marginTop: 8 }}
            />

            {onSwitchToPin && (
              <ClayButton
                title="Desbloquear con PIN"
                icon="keypad-outline"
                variant="glass"
                compact
                onPress={onSwitchToPin}
                style={{ marginTop: 14 }}
              />
            )}
          </GlassCard>
        </ShakeView>
      </MotionView>

      <ServerConfigModal
        visible={showServerModal}
        onClose={() => setShowServerModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
  },
  logo: {
    width: 58,
    height: 58,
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
  card: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 16,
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
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 255, 255, 0.06)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 13,
    height: 50,
  },
  inputWrapperFocused: {
    borderTopColor: Colors.accentGold,
    borderBottomColor: Colors.accentGold,
    borderLeftColor: 'rgba(255, 215, 0, 0.5)',
    borderRightColor: 'rgba(255, 215, 0, 0.5)',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
  },
  serverFloatingBtn: {
    position: 'absolute',
    top: 48,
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
