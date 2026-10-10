import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { Pressable, Text, View } from 'react-native';
import { BrandButton } from '@/components/brand-controls';
import { plantHelp } from '@/lib/plant-help';
import { colors } from '@/theme/colors';

export default function HilfeSheet() {
  return (
    <View style={{ backgroundColor: colors.snow, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 28, gap: 16 }}>
      <View style={{ gap: 4 }}>
        <Text
          style={{
            color: colors.night,
            fontSize: 12,
            lineHeight: 16,
            fontWeight: '700',
            letterSpacing: 0.6,
            textTransform: 'uppercase',
          }}
        >
          Hilfe
        </Text>
        <Text style={{ color: colors.night, fontSize: 24, lineHeight: 30, fontWeight: '700' }}>Wen rufen</Text>
        <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>6-CLD Schneefeld · Frühschicht</Text>
      </View>

      <View style={{ gap: 4 }}>
        {plantHelp.map((item) => (
          <Pressable
            key={item.title}
            accessibilityRole={item.tel ? 'button' : 'text'}
            disabled={!item.tel}
            onPress={() => {
              if (!item.tel) return;
              void Linking.openURL(`tel:${item.tel}`);
            }}
            style={({ pressed }) => ({
              paddingVertical: 12,
              gap: 2,
              opacity: pressed && item.tel ? 0.7 : 1,
              cursor: item.tel ? 'pointer' : 'auto',
            })}
          >
            <Text style={{ color: colors.night, fontSize: 18, lineHeight: 24, fontWeight: '700' }}>{item.title}</Text>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{item.body}</Text>
            {item.tel ? (
              <Text style={{ color: colors.alpine, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>{item.action}</Text>
            ) : null}
          </Pressable>
        ))}
      </View>

      <BrandButton label="Schließen" variant="outlined" onPress={() => router.back()} />
    </View>
  );
}
