import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { FloatingOrbiter } from '../components/AnimatedWidgets';

// Screens
import { BootstrapScreen } from '../screens/Auth/BootstrapScreen';
import { PinLockScreen } from '../screens/Auth/PinLockScreen';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import { DashboardScreen } from '../screens/Dashboard/DashboardScreen';
import { CuadreScreen } from '../screens/Cuadre/CuadreScreen';
import { AccountsScreen } from '../screens/Accounts/AccountsScreen';
import { ThirdsScreen } from '../screens/Thirds/ThirdsScreen';
import { ProjectsScreen } from '../screens/Projects/ProjectsScreen';

const Tab = createBottomTabNavigator();

const getTabIconName = (routeName: string, focused: boolean): keyof typeof Ionicons.glyphMap => {
  switch (routeName) {
    case 'Inicio':
      return focused ? 'home' : 'home-outline';
    case 'Cuadre':
      return focused ? 'calculator' : 'calculator-outline';
    case 'Cuentas':
      return focused ? 'wallet' : 'wallet-outline';
    case 'Terceros':
      return focused ? 'people' : 'people-outline';
    case 'Proyectos':
      return focused ? 'briefcase' : 'briefcase-outline';
    default:
      return 'ellipse-outline';
  }
};

interface TabBarItemProps {
  routeName: string;
  label: string;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

const TabBarItem: React.FC<TabBarItemProps> = ({
  routeName,
  label,
  isFocused,
  onPress,
  onLongPress,
}) => {
  const iconTranslateY = useRef(new Animated.Value(isFocused ? -2 : 0)).current;
  const iconScale = useRef(new Animated.Value(isFocused ? 1.12 : 1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(iconTranslateY, {
        toValue: isFocused ? -2 : 0,
        tension: 95,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(iconScale, {
        toValue: isFocused ? 1.12 : 1,
        tension: 95,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused, iconTranslateY, iconScale]);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
      style={styles.tabBtn}
    >
      <Animated.View
        style={{
          transform: [{ translateY: iconTranslateY }, { scale: iconScale }],
        }}
      >
        <Ionicons
          name={getTabIconName(routeName, isFocused)}
          size={21}
          color={isFocused ? Colors.accentGold : Colors.textMuted}
        />
      </Animated.View>
      <Text
        style={[
          styles.tabLabel,
          {
            color: isFocused ? Colors.accentGold : Colors.textMuted,
            fontWeight: isFocused ? '800' : '600',
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const FloatingGlassTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;
  const tabCount = state.routes.length || 5;
  const tabWidth = barWidth > 0 ? barWidth / tabCount : 0;

  useEffect(() => {
    if (tabWidth <= 0) return;
    Animated.spring(indicatorX, {
      toValue: state.index * tabWidth,
      tension: 82,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, [state.index, tabWidth, indicatorX]);

  return (
    <View
      style={styles.dockOuter}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w && Math.abs(w - barWidth) > 1) {
          setBarWidth(w);
          indicatorX.setValue(state.index * (w / tabCount));
        }
      }}
    >
      <BlurView intensity={35} tint="dark" style={StyleSheet.absoluteFillObject} />
      <LinearGradient
        colors={['rgba(24, 42, 86, 0.72)', 'rgba(8, 12, 24, 0.92)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      {/* Reflejo especular superior del dock */}
      <LinearGradient
        colors={['transparent', 'rgba(255, 255, 255, 0.25)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.dockTopSheen}
        pointerEvents="none"
      />

      {/* Píldora Claymorphic Deslizante Activa */}
      {tabWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activePillTrack,
            {
              width: tabWidth,
              transform: [{ translateX: indicatorX }],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(255, 215, 0, 0.26)', 'rgba(255, 215, 0, 0.08)']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.activePillInner}
          >
            <View style={styles.activePillSheen} />
          </LinearGradient>
        </Animated.View>
      )}

      {/* Botones de Pestañas */}
      <View style={styles.tabsRow}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            Haptics.selectionAsync().catch(() => {});
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabBarItem
              key={route.key}
              routeName={route.name}
              label={label}
              isFocused={isFocused}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
};

export const RootNavigator: React.FC = () => {
  const { isLoading, isBootstrapped, isAuthenticated, isLocked } = useAuth();
  const [preferLoginScreen, setPreferLoginScreen] = useState(false);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <AmbientBackdrop variant="auth" />
        <FloatingOrbiter size={126}>
          <Image
            source={require('../../assets/logos/logo_mediano_logix.png')}
            style={styles.splashLogo}
            resizeMode="contain"
          />
        </FloatingOrbiter>
        <Text style={styles.splashTitle}>CUENTAS</Text>
        <Text style={styles.splashSub}>Cargando Bóveda...</Text>
        <ActivityIndicator
          size="small"
          color={Colors.accentGold}
          style={{ marginTop: 14 }}
        />
      </View>
    );
  }

  // 1. Si el sistema es nuevo y nunca se ha configurado la cuenta maestra VIP
  if (!isBootstrapped) {
    return <BootstrapScreen />;
  }

  // 2. Si la app está bloqueada por PIN o no se ha autenticado
  if (!isAuthenticated || isLocked) {
    if (preferLoginScreen) {
      return <LoginScreen onSwitchToPin={() => setPreferLoginScreen(false)} />;
    }
    return <PinLockScreen onSwitchToLogin={() => setPreferLoginScreen(true)} />;
  }

  // 3. Navegación Principal autenticada con Floating Glass-Clay Dock
  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={(props) => <FloatingGlassTabBar {...props} />}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tab.Screen name="Inicio" component={DashboardScreen} />
        <Tab.Screen name="Cuadre" component={CuadreScreen} />
        <Tab.Screen name="Cuentas" component={AccountsScreen} />
        <Tab.Screen name="Terceros" component={ThirdsScreen} />
        <Tab.Screen name="Proyectos" component={ProjectsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.bgDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashLogo: {
    width: 64,
    height: 64,
  },
  splashTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.accentGold,
    letterSpacing: 3,
    marginTop: 14,
  },
  splashSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 0.6,
  },
  dockOuter: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
    height: 66,
    borderRadius: 28,
    overflow: 'hidden',
    borderTopWidth: 1.4,
    borderTopColor: 'rgba(255, 255, 255, 0.24)',
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 255, 255, 0.14)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(0, 0, 0, 0.5)',
    borderBottomWidth: 1.6,
    borderBottomColor: 'rgba(0, 0, 0, 0.7)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.55,
    shadowRadius: 16,
    elevation: 14,
  },
  dockTopSheen: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1.5,
  },
  activePillTrack: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 0,
    paddingHorizontal: 5,
  },
  activePillInner: {
    flex: 1,
    borderRadius: 22,
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(255, 236, 130, 0.65)',
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 215, 0, 0.35)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(0, 0, 0, 0.35)',
    borderBottomWidth: 1.4,
    borderBottomColor: 'rgba(130, 100, 0, 0.45)',
    overflow: 'hidden',
  },
  activePillSheen: {
    position: 'absolute',
    top: 1,
    left: 10,
    right: 10,
    height: 1.2,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderRadius: 1,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
});
