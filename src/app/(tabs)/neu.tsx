import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/media-icons';
import { ScreenScroll } from '@/components/screen-scroll';
import { Logo, mediaSummary } from '@/components/task-bits';
import { selectionHaptic } from '@/lib/haptic';
import { takeMedia } from '@/lib/take-media';
import { useShift, type Capture, type VoiceStep } from '@/state/shift';
import { colors } from '@/theme/colors';

function SectionLabel({ children }: { children: string }) {
  return (
    <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>{children}</Text>
  );
}

function CaptureTile({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        selectionHaptic();
        onPress();
      }}
      style={({ pressed }) => ({
        flex: 1,
        height: 96,
        borderRadius: 4,
        borderCurve: 'continuous',
        backgroundColor: pressed ? colors.blueWash : colors.snow,
        borderWidth: 1,
        borderColor: colors.alpine,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        cursor: 'pointer',
      })}
    >
      <Icon name={icon} color={colors.alpine} size={28} />
      <Text style={{ color: colors.night, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

function CreateRow({
  icon,
  title,
  body,
  urgent,
  onPress,
}: {
  icon: IconName;
  title: string;
  body: string;
  urgent?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 14,
        opacity: pressed ? 0.6 : 1,
        cursor: 'pointer',
      })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: urgent ? colors.night : colors.urban,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} color={urgent ? colors.snow : colors.alpine} size={20} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>{title}</Text>
        <Text style={{ color: colors.grey3, fontSize: 13, lineHeight: 18 }}>{body}</Text>
      </View>
      <Text style={{ color: colors.grey3, fontSize: 22, lineHeight: 24 }}>›</Text>
    </Pressable>
  );
}

export default function NeuScreen() {
  const insets = useSafeAreaInsets();
  const shift = useShift();
  const task = shift.tasks.find((item) => item.status === 'aktiv');
  const voice = task?.steps.find((step): step is VoiceStep => step.kind === 'voice');

  const startNew = (kind: Capture['kind']) => {
    shift.beginCapture({ kind, media: [], seconds: 0 });
    router.push('/neue-aufgabe');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.snow }}>
      <View
        style={{
          paddingTop: process.env.EXPO_OS === 'web' ? 64 : Math.max(insets.top, 8),
          paddingHorizontal: 24,
          paddingBottom: 12,
          backgroundColor: colors.snow,
        }}
      >
        <Logo />
      </View>
      <ScreenScroll>
      <Text style={{ color: colors.night, fontSize: 28, lineHeight: 34, fontWeight: '700' }}>Neu</Text>

      {task && voice ? (
        <View style={{ gap: 14 }}>
          <View style={{ gap: 2 }}>
            <SectionLabel>Festhalten zu</SectionLabel>
            <Text style={{ color: colors.night, fontSize: 22, lineHeight: 28, fontWeight: '700' }}>{task.title}</Text>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{task.place}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <CaptureTile
              icon="mic"
              label="Sprechen"
              onPress={() => {
                shift.beginCapture({ kind: 'step', taskId: task.id, media: [], seconds: 0 });
                router.push('/aufnahme');
              }}
            />
            <CaptureTile
              icon="camera"
              label="Foto"
              onPress={() => {
                void takeMedia('photo').then((media) => {
                  if (!media) return;
                  shift.attachMedia(task.id, { kind: 'photo', uri: media.uri, seconds: 0 });
                });
              }}
            />
            <CaptureTile
              icon="video"
              label="Video"
              onPress={() => {
                void takeMedia('video').then((media) => {
                  if (!media) return;
                  shift.attachMedia(task.id, { kind: 'video', uri: media.uri, seconds: media.seconds });
                });
              }}
            />
          </View>
          {voice.media.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${mediaSummary(voice.media)}, in der Aufgabe ansehen`}
              onPress={() => router.push(`/aufgabe/${task.id}`)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                opacity: pressed ? 0.7 : 1,
                cursor: 'pointer',
              })}
            >
              <Text style={{ flex: 1, color: colors.grey3, fontSize: 14, lineHeight: 20 }}>
                Dabei: {mediaSummary(voice.media)}
              </Text>
              <Text style={{ color: colors.alpine, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>
                Ansehen ›
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={{ gap: 2 }}>
        <SectionLabel>{task && voice ? 'Oder etwas Neues' : 'Neu anlegen'}</SectionLabel>
        <CreateRow
          icon="plus"
          title="Neue Aufgabe"
          body="Sag, was zu tun ist. Kommt auf Heute."
          onPress={() => startNew('todo')}
        />
        <View style={{ height: 1, backgroundColor: colors.urban, marginLeft: 54 }} />
        <CreateRow
          icon="alert"
          title="Störung melden"
          body="Hohe Priorität, ganz oben auf Heute."
          urgent
          onPress={() => startNew('incident')}
        />
      </View>
      </ScreenScroll>
    </View>
  );
}
