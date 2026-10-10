import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';

function FullVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (item) => {
    item.loop = false;
    item.play();
  });
  return <VideoView player={player} nativeControls contentFit="contain" style={{ flex: 1 }} />;
}

export default function MediaViewer() {
  const { kind, uri } = useLocalSearchParams<{ kind: 'photo' | 'video'; uri: string }>();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <View style={{ flex: 1, paddingTop: insets.top + 56, paddingBottom: insets.bottom }}>
        {uri ? (
          kind === 'video' ? (
            <FullVideo uri={uri} />
          ) : (
            <Image
              accessibilityLabel="Foto"
              source={{ uri }}
              resizeMode="contain"
              style={{ flex: 1 }}
            />
          )
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Schließen"
        hitSlop={8}
        onPress={() => router.back()}
        style={({ pressed }) => ({
          position: 'absolute',
          top: insets.top + 8,
          right: 16,
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: 'rgba(255,255,255,0.16)',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.7 : 1,
          cursor: 'pointer',
        })}
      >
        <Text style={{ color: colors.snow, fontSize: 22, lineHeight: 24, fontWeight: '600' }}>×</Text>
      </Pressable>
    </View>
  );
}
