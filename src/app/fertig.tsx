import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { BrandButton } from '@/components/brand-controls';
import { openTasks, useShift } from '@/state/shift';
import { colors } from '@/theme/colors';

export default function FertigSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shift = useShift();
  const done = shift.taskById(id);
  const next = done ? openTasks(shift.tasks).find((task) => task.id !== done.id) : undefined;

  return (
    <View style={{ backgroundColor: colors.snow, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 28, gap: 20 }}>
      <View style={{ gap: 4 }}>
        <Text
          style={{
            color: colors.alpine,
            fontSize: 12,
            lineHeight: 16,
            fontWeight: '700',
            letterSpacing: 0.6,
            textTransform: 'uppercase',
          }}
        >
          Erledigt
        </Text>
        <Text style={{ color: colors.night, fontSize: 24, lineHeight: 30, fontWeight: '700' }}>
          {done?.title ?? 'Aufgabe'}
        </Text>
        {done ? <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{done.place}</Text> : null}
      </View>

      {next ? (
        <View style={{ gap: 4 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Als Nächstes</Text>
          <Text style={{ color: colors.night, fontSize: 20, lineHeight: 26, fontWeight: '700' }}>{next.title}</Text>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{next.place}</Text>
        </View>
      ) : (
        <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>Keine offene Aufgabe mehr auf der Schicht.</Text>
      )}

      <View style={{ gap: 8 }}>
        {next ? (
          <BrandButton
            label="Weiter"
            onPress={() => {
              router.dismissAll();
              router.push(`/aufgabe/${next.id}`, { withAnchor: true });
            }}
          />
        ) : (
          <BrandButton
            label="Zu Heute"
            onPress={() => {
              router.dismissTo('/');
            }}
          />
        )}
        <BrandButton label="Hier bleiben" variant="outlined" onPress={() => router.back()} />
      </View>
    </View>
  );
}
