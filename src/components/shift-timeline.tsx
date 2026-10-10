import { Pressable, Text, View } from 'react-native';
import { Icon, type IconName } from '@/components/media-icons';
import { formatDuration, MediaThumb, openViewer } from '@/components/task-bits';
import type { Media, TimelineEntry } from '@/state/shift';
import { colors } from '@/theme/colors';

function mediaCopy(media: Media) {
  if (media.kind === 'photo') {
    return { icon: 'camera' as IconName, title: 'Foto hinzugefügt' };
  }
  if (media.kind === 'video') {
    return {
      icon: 'video' as IconName,
      title: 'Video hinzugefügt',
      detail: media.seconds > 0 ? formatDuration(media.seconds) : undefined,
    };
  }
  return {
    icon: 'mic' as IconName,
    title: 'Aufnahme hinzugefügt',
    detail: media.transcript,
  };
}

export function ShiftTimeline({
  entries,
  thumbs = true,
}: {
  entries: TimelineEntry[];
  thumbs?: boolean;
}) {
  if (entries.length === 0) return null;

  return (
    <View style={{ gap: 0 }}>
      {entries.map((entry, index) => {
        const media = entry.media;
        const viewable = media?.kind === 'photo' || media?.kind === 'video';
        const copy = media
          ? mediaCopy(media)
          : { icon: undefined as IconName | undefined, title: entry.label, detail: undefined as string | undefined };
        const body = (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <View style={{ width: 22, height: 22, marginTop: 1, flexShrink: 0 }}>
              {copy.icon ? <Icon name={copy.icon} color={colors.alpine} size={20} /> : null}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>{copy.title}</Text>
              {copy.detail ? (
                <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }} numberOfLines={2}>
                  {copy.detail}
                </Text>
              ) : null}
            </View>
          </View>
        );

        return (
          <View key={entry.id} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 8, alignItems: 'center' }}>
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.alpine,
                  marginTop: 6,
                }}
              />
              {index < entries.length - 1 ? (
                <View style={{ width: 1, flex: 1, backgroundColor: colors.grey1 }} />
              ) : null}
            </View>
            <Text
              style={{
                width: 48,
                color: colors.grey3,
                fontSize: 14,
                lineHeight: 20,
                fontWeight: '600',
                fontVariant: ['tabular-nums'],
              }}
            >
              {entry.at}
            </Text>
            <View style={{ flex: 1, gap: 8, paddingBottom: index < entries.length - 1 ? 16 : 0 }}>
              {viewable && media ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${copy.title}, ansehen`}
                  onPress={() => {
                    if (media.kind === 'audio') return;
                    openViewer(media.kind, media.uri);
                  }}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, cursor: 'pointer' })}
                >
                  {body}
                </Pressable>
              ) : (
                body
              )}
              {thumbs && media ? <MediaThumb item={media} /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
