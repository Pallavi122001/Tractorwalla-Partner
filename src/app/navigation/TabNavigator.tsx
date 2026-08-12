import React from 'react';
import { Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBar } from '@react-navigation/bottom-tabs';
import { ServiceEngineerHomeScreen, SupplierHomeScreen } from '@screens/dashboard';
import { ProfileScreen } from '@screens/profile';
import { WalletDashboard } from '@screens/wallet';
import { InventoryScreen } from '@screens/inventory';
import { View, NetworkStatusBanner } from '@components';
import { MainTabParamList } from '@navigation/NavigationTypes';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@store/useAuthStore';
import {
  HomeIcon,
  ProfileIcon,
  BookingIcon,
  WalletIcon,
} from '@assets/icons';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabIconProps {
  Icon: any;
  color: string;
  focused: boolean;
}

const RenderTabIcon = ({ Icon, color, focused }: TabIconProps) => {
  const { theme } = useTheme();
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: 50,
        height: 38,
      }}
    >
      {focused && (
        <View
          style={{
            position: 'absolute',
            top: -2,
            width: 36,
            height: 3,
            backgroundColor: theme.colors.primary,
            borderBottomLeftRadius: 6,
            borderBottomRightRadius: 6,
            zIndex: 10,
          }}
        />
      )}
      <Icon color={color} size={22} />
    </View>
  );
};

const TabNavigator = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { user } = useAuthStore();
  const role = (user?.role || 'service_engineer').toLowerCase();
  const navigation = useNavigation<any>();

  React.useEffect(() => {
    if (user) {
      const appStatus = user.applicationStatus;
      const isCompleted = user.onboardingCompleted;
      
      // If status is pending review, rejected, or onboarding is completed but not approved yet,
      // redirect immediately to the PendingApproval screen.
      if (appStatus === 'pending_review' || appStatus === 'rejected' || (isCompleted && appStatus !== 'approved')) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'PendingApproval', params: { role: user.role } }],
        });
      }
    }
  }, [user, navigation]);

  return (
    <Tab.Navigator
      tabBar={(props) => (
        <View>
          <NetworkStatusBanner />
          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.gray500,
        tabBarStyle: {
          backgroundColor: theme.colors.background,
          borderTopWidth: 1,
          borderTopColor: theme.colors.gray200,
          height: Platform.OS === 'ios' ? 78 : 58,
          paddingBottom: Platform.OS === 'ios' ? 24 : 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: theme.fontfamily.poppinsRegular,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={role === 'supplier' ? SupplierHomeScreen : ServiceEngineerHomeScreen}
        options={{
          tabBarLabel: t('main.home.home'),
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <RenderTabIcon Icon={HomeIcon} color={color} focused={focused} />
          ),
        }}
      />

      {role === 'supplier' && (
        <Tab.Screen
          name="Inventory"
          component={InventoryScreen}
          options={{
            tabBarLabel: t('main.home.inventory', 'Inventory'),
            headerShown: false,
            tabBarIcon: ({ color, focused }) => (
              <RenderTabIcon Icon={BookingIcon} color={color} focused={focused} />
            ),
          }}
        />
      )}

      <Tab.Screen
        name="Wallet"
        component={WalletDashboard}
        options={{
          tabBarLabel: t('main.home.wallet', 'Wallet'),
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <RenderTabIcon Icon={WalletIcon} color={color} focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: t('main.home.profile'),
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <RenderTabIcon Icon={ProfileIcon} color={color} focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;

