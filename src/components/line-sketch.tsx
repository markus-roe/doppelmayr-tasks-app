import { useState } from 'react';
import { Text, View } from 'react-native';
import { plantLine } from '@/lib/plant-line';
import { colors } from '@/theme/colors';

export function LineSketch({ here }: { here?: string }) {
  const [width, setWidth] = useState(0);
  const count = plantLine.length;
  const pad = 18;
  const y = 18;

  return (
    <View style={{ gap: 10 }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View style={{ height: 56, justifyContent: 'flex-start' }}>
        {width > 0 ? (
          <View style={{ flex: 1 }}>
            <View
              style={{
                position: 'absolute',
                left: pad,
                right: pad,
                top: y,
                height: 2,
                backgroundColor: colors.grey1,
                borderRadius: 1,
              }}
            />
            {plantLine.map((spot, index) => {
              const x = pad + ((width - pad * 2) * index) / (count - 1);
              const active = here === spot.id;
              const whole = !here;
              const hot = active || (whole && (index === 0 || index === count - 1));
              return (
                <View
                  key={spot.id}
                  style={{
                    position: 'absolute',
                    left: x - 14,
                    width: 28,
                    alignItems: 'center',
                    top: 0,
                  }}
                >
                  <View
                    style={{
                      width: hot ? 14 : 8,
                      height: hot ? 14 : 8,
                      marginTop: hot ? 11 : 14,
                      borderRadius: 7,
                      backgroundColor: hot ? colors.alpine : colors.grey1,
                    }}
                  />
                  <Text
                    style={{
                      marginTop: 6,
                      color: hot ? colors.night : colors.grey3,
                      fontSize: 11,
                      lineHeight: 14,
                      fontWeight: hot ? '700' : '600',
                    }}
                  >
                    {spot.mark}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}
      </View>
    </View>
  );
}
