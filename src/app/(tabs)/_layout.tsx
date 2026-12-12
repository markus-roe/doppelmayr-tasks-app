import { router } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { colors } from '@/theme/colors';

const tabListeners = {
  tabPress: () => {
    if (router.canDismiss()) router.dismissAll();
  },
};

export default function TabLayout() {
  return (
    <NativeTabs
      tintColor={colors.alpine}
      backgroundColor={colors.snow}
      iconColor={{ default: colors.grey3, selected: colors.alpine }}
      labelStyle={{
        default: { color: colors.grey3, fontSize: 12, fontWeight: '600' },
        selected: { color: colors.alpine, fontSize: 12, fontWeight: '600' },
      }}
      minimizeBehavior="never"
      disableTransparentOnScrollEdge
    >
      <NativeTabs.Trigger name="(heute)" listeners={tabListeners}>
        <NativeTabs.Trigger.Icon sf={{ default: 'calendar', selected: 'calendar' }} md="calendar_today" />
        <NativeTabs.Trigger.Label>Heute</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="neu" listeners={tabListeners}>
        <NativeTabs.Trigger.Icon sf="plus" md="add" />
        <NativeTabs.Trigger.Label>Neu</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="berichte" listeners={tabListeners}>
        <NativeTabs.Trigger.Icon sf="doc.text" md="description" />
        <NativeTabs.Trigger.Label>Berichte</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
