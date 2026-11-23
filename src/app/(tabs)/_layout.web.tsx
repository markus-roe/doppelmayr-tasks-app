import { Tabs } from 'expo-router';
import { Icon } from '@/components/media-icons';
import { colors } from '@/theme/colors';

export default function WebTabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: 'bottom',
        tabBarLabelPosition: 'below-icon',
        tabBarActiveTintColor: colors.alpine,
        tabBarInactiveTintColor: colors.grey3,
        tabBarStyle: {
          backgroundColor: colors.snow,
          borderTopColor: colors.grey1,
          height: 72,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="(heute)" options={{
        title: 'Heute',
        tabBarIcon: ({ focused }) => <Icon name="calendar" color={focused ? colors.alpine : colors.grey3} size={24} />,
      }} />
      <Tabs.Screen name="neu" options={{
        title: 'Neu',
        tabBarIcon: ({ focused }) => <Icon name="plus" color={focused ? colors.alpine : colors.grey3} size={24} />,
      }} />
      <Tabs.Screen name="berichte" options={{
        title: 'Berichte',
        tabBarIcon: ({ focused }) => <Icon name="report" color={focused ? colors.alpine : colors.grey3} size={24} />,
      }} />
    </Tabs>
  );
}
