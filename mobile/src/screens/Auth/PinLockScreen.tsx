import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';
import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import {
  FloatingOrbiter,
  MotionView,
  ScalePressable,
  ClayButton,
} from '../../components/AnimatedWidgets';
import { PinPad } from '../../components/PinPad';
import { ServerConfigModal } from '../../components/ServerConfigModal';
import { useAuth } from '../../context/AuthContext';

interface PinLockScreenProps {
  onSwitchToLogin?: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ onSwitchToLogin }) => {
  const { unlockWithPin, unlockWithBiometrics, hasBiometrics } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [showServerModal, setShowServerModal] = useState(false);

  useEffect(() => {
    if (hasBiometrics) {
      unlockWithBiometrics();
    }
  }, [hasBiometrics]);

  const handlePinComplete = async (pin: string) => {
    setErrorMsg('');
    setLoading(true);
    try {
      await unlockWithPin(pin);
    } catch (err: any) {
      setErrorMsg(err.message || 'PIN incorrecto');
      setShakeTrigger((c) => c + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleBiometrics = async () => {
    setErrorMsg('');
    const success = await unlockWithBiometrics();
    if (!success) {
      setErrorMsg('No se reconoció la huella o rostro');
      setShakeTrigger((c) => c + 1);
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

      <MotionView from={{ opacity: 0, translateY: -18, scale: 0.94 }} style={styles.header}>
        <FloatingOrbiter size={104}>
          <Image
            source={require('../../../assets/logos/logo_mediano_logix.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </FloatingOrbiter>
        <Text style={styles.title}>CUENTAS</Text>
        <Text style={styles.subtitle}>Introduce tu PIN de seguridad</Text>
      </MotionView>

      {errorMsg ? (
        <MotionView from={{ opacity: 0, scale: 0.92 }} style={styles.errorBox}>
          <Ionicons name="alert-circle" size={14} color={Colors.danger} />
          <Text style={styles.errorText}>{errorMsg}</Text>
        </MotionView>
      ) : null}

      <MotionView delay={90} from={{ opacity: 0, translateY: 22 }} style={{ width: '100%' }}>
        {loading ? (
          <View style={styles.loadingWrapper}>
            <ActivityIndicator size="large" color={Colors.accentGold} />
            <Text style={styles.loadingText}>Verificando Bóveda...</Text>
          </View>
        ) : (
          <PinPad
            onPinComplete={handlePinComplete}
            onBiometricPress={handleBiometrics}
            hasBiometrics={hasBiometrics}
            pinLength={6}
            shakeTrigger={shakeTrigger}
          />
        )}
      </MotionView>

      {onSwitchToLogin && (
        <MotionView delay={160} style={styles.switchWrapper}>
          <ClayButton
            title="Iniciar con Usuario y Clave"
            icon="person-outline"
            variant="glass"
            compact
            onPress={onSwitchToLogin}
          />
        </MotionView>
      )}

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
    alignItems: 'center',
    paddingHorizontal: 20,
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
  },
  serverFloatingText: {
    color: Colors.accentGold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
  },
  logo: {
    width: 56,
    height: 56,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.accentGold,
    letterSpacing: 3,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 3,
    fontWeight: '600',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 82, 82, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.35)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 4,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  loadingWrapper: {
    height: 260,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  switchWrapper: {
    marginTop: 18,
  },
});
