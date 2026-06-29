import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { NavigationContainer, DefaultTheme, useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from './theme/AppTheme';

// Core screens
import BiorhythmPage from './screens/BiorhythmPage';
import TapToEarnPage from './screens/TapToEarnPage';
import WalletPage from './screens/WalletPage';

// Placeholder screens
import ExchangePage from './screens/ExchangePage';
import TasksPage from './screens/TasksPage';
import SocialPage from './screens/SocialPage';
import AdminPanelPage from './screens/AdminPanelPage';

const Tab = createBottomTabNavigator();
const MoreStack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: Theme.colors.primary,
    background: Theme.colors.background,
    card: Theme.colors.surface,
    text: Theme.colors.text,
    border: Theme.colors.border,
    notification: Theme.colors.secondary,
  },
};

// More menu items
interface MoreItem {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  screen: string;
  color: string;
}

const MORE_ITEMS: MoreItem[] = [
  { title: 'Exchange', subtitle: 'Swap your ZNT tokens', icon: 'swap-horizontal', screen: 'Exchange', color: '#6366F1' },
  { title: 'Tasks', subtitle: 'Biorhythm-optimized tasks', icon: 'checkmark-circle-outline', screen: 'Tasks', color: '#8B5CF6' },
  { title: 'Social', subtitle: 'Share & compete', icon: 'people-outline', screen: 'Social', color: '#10B981' },
  { title: 'Admin Panel', subtitle: 'Platform management', icon: 'shield-outline', screen: 'AdminPanel', color: '#F59E0B' },
];

// More item row (extracted to top-level component — hooks safe)
function MoreItemRow({ item }: { item: MoreItem }) {
  const navigation = useNavigation<any>();

  return (
    <TouchableOpacity
      style={moreStyles.itemRow}
      onPress={() => navigation.navigate(item.screen)}
      activeOpacity={0.7}
    >
      <View style={[moreStyles.itemIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon} size={24} color={item.color} />
      </View>
      <View style={moreStyles.itemText}>
        <Text style={moreStyles.itemTitle}>{item.title}</Text>
        <Text style={moreStyles.itemSubtitle}>{item.subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Theme.colors.textMuted} />
    </TouchableOpacity>
  );
}

// More home screen
function MoreHomeScreen() {
  return (
    <ScrollView style={moreStyles.container} contentContainerStyle={moreStyles.content}>
      <Text style={moreStyles.sectionLabel}>FEATURES</Text>
      <View style={moreStyles.card}>
        {MORE_ITEMS.map((item, i) => (
          <View key={item.screen}>
            <MoreItemRow item={item} />
            {i < MORE_ITEMS.length - 1 && <View style={moreStyles.divider} />}
          </View>
        ))}
      </View>
      <View style={moreStyles.versionRow}>
        <Ionicons name="diamond" size={14} color={Theme.colors.textMuted} />
        <Text style={moreStyles.versionText}>Zenith Earn v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const moreStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionLabel: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  card: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  itemIcon: {
    width: 46,
    height: 46,
    borderRadius: Theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  itemText: {
    flex: 1,
  },
  itemTitle: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.divider,
    marginHorizontal: 16,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 32,
  },
  versionText: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textMuted,
  },
});

// "More" tab — stack navigator for placeholder pages
function MoreStackNavigator() {
  return (
    <MoreStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Theme.colors.surface },
        headerTintColor: Theme.colors.text,
        headerTitleStyle: {
          fontWeight: Theme.typography.fontWeight.semibold,
          fontSize: Theme.typography.fontSize.lg,
        },
        contentStyle: { backgroundColor: Theme.colors.background },
      }}
    >
      <MoreStack.Screen name="MoreHome" component={MoreHomeScreen} options={{ title: 'More' }} />
      <MoreStack.Screen name="Exchange" component={ExchangePage} options={{ title: 'Exchange' }} />
      <MoreStack.Screen name="Tasks" component={TasksPage} options={{ title: 'Tasks' }} />
      <MoreStack.Screen name="Social" component={SocialPage} options={{ title: 'Social' }} />
      <MoreStack.Screen name="AdminPanel" component={AdminPanelPage} options={{ title: 'Admin Panel' }} />
    </MoreStack.Navigator>
  );
}

// Root app
function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: Theme.colors.surface,
              borderTopColor: Theme.colors.border,
              borderTopWidth: 1,
              height: 60,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarActiveTintColor: Theme.colors.selection.active,
            tabBarInactiveTintColor: Theme.colors.selection.inactive,
            tabBarLabelStyle: {
              fontSize: 10,
              fontWeight: Theme.typography.fontWeight.semibold,
              letterSpacing: 0.3,
            },
          }}
        >
          <Tab.Screen
            name="Biorhythm"
            component={BiorhythmPage}
            options={{
              tabBarLabel: 'Biorhythm',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? 'pulse' : 'pulse-outline'} size={24} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Earn"
            component={TapToEarnPage}
            options={{
              tabBarLabel: 'Earn',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? 'flash' : 'flash-outline'} size={24} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Wallet"
            component={WalletPage}
            options={{
              tabBarLabel: 'Wallet',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={24} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="More"
            component={MoreStackNavigator}
            options={{
              tabBarLabel: 'More',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? 'grid' : 'grid-outline'} size={24} color={color} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
