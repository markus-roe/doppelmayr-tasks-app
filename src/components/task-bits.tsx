import { useEvent } from 'expo';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState, type ReactNode } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg/lib/commonjs';
import type { Media, Task } from '@/state/shift';
import { Icon } from '@/components/media-icons';
import { colors } from '@/theme/colors';

const lockup =
  'M139.94,27.04h26.86c15.45,0,27.55,8.42,27.55,22.96s-12.11,22.96-27.55,22.96h-26.86V27.04Zm26.86,37.78c9.88,0,17.95-5.15,17.95-14.82s-8.07-14.82-17.95-14.82h-17.53v29.64h17.53Zm34.23-10.64c0-10.16,8.35-19.41,23.52-19.41s23.52,9.25,23.52,19.41-8.35,19.48-23.52,19.48-23.52-9.25-23.52-19.48Zm23.52,11.97c7.72,0,14.47-4.45,14.47-11.97s-6.75-11.9-14.47-11.9-14.47,4.45-14.47,11.9,6.75,11.97,14.47,11.97Zm31.79-30.75h9.04v4.87c3.06-3.9,8.14-5.57,13.98-5.57,14.75,0,22.96,9.32,22.96,19.48s-8.21,19.48-22.96,19.48c-5.64,0-10.78-1.67-13.91-5.57v14.61h-9.11V35.39Zm36.94,18.78c0-7.37-6.75-11.83-14.26-11.83-7.93,0-14.33,4.45-14.33,11.83s6.4,11.83,14.33,11.83c7.51,0,14.26-4.38,14.26-11.83Zm17.32-18.78h9.04v4.87c3.06-3.9,8.14-5.57,13.98-5.57,14.75,0,22.96,9.32,22.96,19.48s-8.21,19.48-22.96,19.48c-5.64,0-10.78-1.67-13.91-5.57v14.61h-9.11V35.39Zm36.94,18.78c0-7.37-6.75-11.83-14.26-11.83-7.93,0-14.33,4.45-14.33,11.83s6.4,11.83,14.33,11.83c7.51,0,14.26-4.38,14.26-11.83Zm16.21-.07c0-10.16,7.44-19.34,22.82-19.34s22.96,9.18,22.96,20.04c0,.83-.07,1.88-.21,2.99h-36.6c1.46,5.98,7.65,8.28,15.79,8.28,5.84,0,12.11-.97,17.88-3.48v7.58c-5.98,2.71-12.45,3.48-17.95,3.48-17.95,0-24.7-9.11-24.7-19.55Zm36.39-3.34c-1.25-5.36-5.77-8.7-13.85-8.7-7.31,0-12.11,3.06-13.5,8.7h27.34Zm28.45-23.72v45.78h-9.04V27.04h9.04Zm21.15,26.79v19.13h-9.04V35.39h8.77v5.01c2.78-3.97,8.77-5.71,14.05-5.71,7.86,0,13.78,2.57,16.98,7.1,4.31-4.73,9.11-7.1,16.35-7.1,11.83,0,20.04,6.12,20.04,16.7v21.57h-9.04v-19.69c0-7.17-3.97-10.92-11.69-10.92-7.03,0-12.8,4.04-12.8,10.92v19.69h-9.04v-19.69c0-7.17-3.83-10.92-11.69-10.92-7.03,0-12.87,3.9-12.87,11.48Zm98.31-19.13c5.84,0,10.92,1.67,13.98,5.57v-4.87h9.04v37.57h-9.04v-4.94c-3.13,3.97-8.28,5.64-13.98,5.64-14.75,0-22.96-9.25-22.96-19.48s8.21-19.48,22.96-19.48Zm14.68,19.48c0-7.51-6.4-11.83-14.33-11.83-7.51,0-14.26,4.31-14.26,11.83s6.75,11.83,14.26,11.83c7.93,0,14.33-4.24,14.33-11.83Zm14.4-18.78h9.74l14.05,27.55,13.5-27.55h9.46l-23.72,47.31h-9.18l5.64-11.48-.14,.14-19.34-35.97Zm62.55,18.23l-.07,19.34h-8.97V35.39h8.77v6.96c1.88-4.87,6.96-7.65,14.05-7.65,2.5,0,4.66,.07,6.89,.28v7.72h-6.54c-8.21,0-14.12,3.34-14.12,10.92Zm-539.68-3.62c0,27.61-22.41,50-50.05,50-9.89,0-19.12-2.87-26.88-7.82V7.82C30.83,2.87,40.06,0,49.95,0c27.64,0,50.05,22.39,50.05,50h0Zm-23.3,0c0-14.76-11.98-26.73-26.75-26.73-1.3,0-2.59,.1-3.84,.27v52.9c1.26,.18,2.54,.28,3.84,.28,14.78,0,26.75-11.97,26.75-26.73h0ZM15.49,13.84C5.95,22.94,0,35.78,0,50s5.95,27.06,15.49,36.16V13.84Z';

const mark =
  'M100,50c0,27.61-22.41,50-50.05,50-9.89,0-19.12-2.87-26.88-7.82V7.82C30.83,2.87,40.06,0,49.95,0c27.64,0,50.05,22.39,50.05,50h0Zm-23.3,0c0-14.76-11.98-26.73-26.75-26.73-1.3,0-2.59,.1-3.84,.27v52.9c1.26,.18,2.54,.28,3.84,.28,14.78,0,26.75-11.97,26.75-26.73h0ZM15.49,13.84C5.95,22.94,0,35.78,0,50s5.95,27.06,15.49,36.16V13.84Z';

export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel="Doppelmayr">
      <Path d={mark} fill={colors.alpine} />
    </Svg>
  );
}

export function LogoWord() {
  return (
    <Svg width={128} height={24} viewBox="132 0 528.34 100" accessible={false}>
      <Path d={lockup} fill={colors.alpine} />
    </Svg>
  );
}

export function Logo() {
  return (
    <Svg width={158} height={24} viewBox="0 0 660.34 100" accessibilityLabel="Doppelmayr">
      <Path d={lockup} fill={colors.alpine} />
    </Svg>
  );
}

export function Badge({
  label,
  tone,
}: {
  label: string;
  tone: 'blue' | 'night' | 'grey';
}) {
  const background =
    tone === 'blue' ? colors.alpine : tone === 'night' ? colors.night : colors.urban;
  const color = tone === 'grey' ? colors.grey3 : colors.snow;
  return (
    <View
      style={{
        backgroundColor: background,
        borderRadius: 4,
        borderCurve: 'continuous',
        paddingHorizontal: 10,
        paddingVertical: 6,
      }}
    >
      <Text style={{ color, fontSize: 12, lineHeight: 16, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function statusLabel(status: Task['status']) {
  if (status === 'erledigt') return 'Erledigt';
  if (status === 'aktiv') return 'Jetzt';
  if (status === 'geplant') return 'Geplant';
  return 'Offen';
}

export function TaskBadges({ task, status = true }: { task: Task; status?: boolean }) {
  const hoch = task.priority === 'hoch' && task.status !== 'erledigt';
  const parts = [hoch ? 'Hoch' : null, status ? statusLabel(task.status) : null].filter(Boolean);
  if (parts.length === 0) return null;
  return (
    <Text
      style={{
        color: hoch ? colors.night : colors.grey3,
        fontSize: 12,
        lineHeight: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        flexShrink: 0,
      }}
    >
      {parts.join(' · ')}
    </Text>
  );
}

const GAP = 6;
const COLUMNS = 3;
const COLLAPSED = 6;

export function formatDuration(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function countLabel(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

export function mediaSummary(items: Media[]) {
  const notes = items.filter((item) => item.kind === 'audio').length;
  const photos = items.filter((item) => item.kind === 'photo').length;
  const videos = items.filter((item) => item.kind === 'video').length;
  return [
    notes > 0 ? countLabel(notes, 'Sprachnotiz', 'Sprachnotizen') : null,
    photos > 0 ? countLabel(photos, 'Foto', 'Fotos') : null,
    videos > 0 ? countLabel(videos, 'Video', 'Videos') : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function openViewer(kind: 'photo' | 'video', uri: string) {
  router.push({ pathname: '/medien', params: { kind, uri } });
}

function RemoveButton({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} entfernen`}
      hitSlop={8}
      onPress={() =>
        Alert.alert(`${label} entfernen?`, undefined, [
          { text: 'Abbrechen', style: 'cancel' },
          { text: 'Entfernen', style: 'destructive', onPress: onRemove },
        ])
      }
      style={({ pressed }) => ({
        position: 'absolute',
        top: 4,
        right: 4,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: 'rgba(5, 30, 110, 0.8)',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
        cursor: 'pointer',
      })}
    >
      <Text style={{ color: colors.snow, fontSize: 13, lineHeight: 15, fontWeight: '700' }}>×</Text>
    </Pressable>
  );
}

function Tile({
  size,
  label,
  onPress,
  onRemove,
  background,
  children,
}: {
  size: number;
  label: string;
  onPress: () => void;
  onRemove?: () => void;
  background: string;
  children: ReactNode;
}) {
  return (
    <View style={{ width: size, height: size }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} ansehen`}
        onPress={onPress}
        style={({ pressed }) => ({
          width: size,
          height: size,
          borderRadius: 4,
          borderCurve: 'continuous',
          overflow: 'hidden',
          backgroundColor: background,
          opacity: pressed ? 0.8 : 1,
          cursor: 'pointer',
        })}
      >
        {children}
      </Pressable>
      {onRemove ? <RemoveButton label={label} onRemove={onRemove} /> : null}
    </View>
  );
}

function TileCaption({ text }: { text: string }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 4,
        bottom: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: 'rgba(5, 30, 110, 0.8)',
      }}
    >
      <Text
        style={{
          color: colors.snow,
          fontSize: 12,
          lineHeight: 16,
          fontWeight: '600',
          fontVariant: ['tabular-nums'],
        }}
      >
        {text}
      </Text>
    </View>
  );
}

function PhotoTile({
  uri,
  at,
  size,
  onRemove,
}: {
  uri: string;
  at?: string;
  size: number;
  onRemove?: () => void;
}) {
  return (
    <Tile
      size={size}
      label={at ? `Foto, ${at}` : 'Foto'}
      background={colors.urban}
      onPress={() => openViewer('photo', uri)}
      onRemove={onRemove}
    >
      <Image source={{ uri }} style={{ width: size, height: size }} />
      {at ? <TileCaption text={at} /> : null}
    </Tile>
  );
}

function VideoTile({
  uri,
  at,
  seconds,
  size,
  onRemove,
}: {
  uri: string;
  at?: string;
  seconds: number;
  size: number;
  onRemove?: () => void;
}) {
  const player = useVideoPlayer(uri, (item) => {
    item.loop = false;
    item.muted = true;
  });
  const loaded = useEvent(player, 'sourceLoad', null);
  const duration = seconds > 0 ? seconds : (loaded?.duration ?? 0);
  const stamp = [at, duration > 0 ? formatDuration(duration) : null].filter(Boolean).join(' · ');
  return (
    <Tile
      size={size}
      label={stamp ? `Video, ${stamp}` : 'Video'}
      background={colors.night}
      onPress={() => openViewer('video', uri)}
      onRemove={onRemove}
    >
      <View pointerEvents="none" style={{ width: size, height: size }}>
        <VideoView
          player={player}
          nativeControls={false}
          contentFit="cover"
          style={{ width: size, height: size, opacity: 0.7 }}
        />
      </View>
      {stamp ? <TileCaption text={stamp} /> : null}
    </Tile>
  );
}

function AudioNote({ item, onRemove }: { item: Media; onRemove?: () => void }) {
  const player = useAudioPlayer(item.uri || null);
  const status = useAudioPlayerStatus(player);
  const playable = Boolean(item.uri);
  const total = status.duration > 0 ? status.duration : item.seconds;
  const shown = status.playing || status.currentTime > 0 ? status.currentTime : total;
  const progress = total > 0 ? Math.min(1, status.currentTime / total) : 0;

  const toggle = () => {
    if (status.playing) {
      player.pause();
      return;
    }
    void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).then(() => {
      if (status.didJustFinish || (total > 0 && status.currentTime >= total - 0.1)) {
        void player.seekTo(0);
      }
      player.play();
    });
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        padding: 12,
        borderRadius: 4,
        borderCurve: 'continuous',
        backgroundColor: colors.urban,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status.playing ? 'Pause' : 'Sprachnotiz abspielen'}
        disabled={!playable}
        onPress={toggle}
        style={({ pressed }) => ({
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: playable ? colors.alpine : colors.grey1,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.8 : 1,
          cursor: playable ? 'pointer' : 'auto',
        })}
      >
        <Icon name={status.playing ? 'pause' : 'play'} color={colors.snow} size={18} filled={!status.playing} />
      </Pressable>
      <View style={{ flex: 1, gap: 6, paddingTop: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ color: colors.night, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>
            Sprachnotiz
          </Text>
          <Text style={{ color: colors.grey3, fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] }}>
            {[item.at, formatDuration(shown)].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <View style={{ height: 3, borderRadius: 2, backgroundColor: colors.grey1, overflow: 'hidden' }}>
          <View style={{ width: `${progress * 100}%`, height: 3, backgroundColor: colors.alpine }} />
        </View>
        {item.transcript ? (
          <Text selectable style={{ color: colors.night, fontSize: 15, lineHeight: 22 }}>
            {item.transcript}
          </Text>
        ) : null}
      </View>
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sprachnotiz entfernen"
          hitSlop={8}
          onPress={() =>
            Alert.alert('Sprachnotiz entfernen?', undefined, [
              { text: 'Abbrechen', style: 'cancel' },
              { text: 'Entfernen', style: 'destructive', onPress: onRemove },
            ])
          }
          style={({ pressed }) => ({
            width: 24,
            height: 24,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
            cursor: 'pointer',
          })}
        >
          <Text style={{ color: colors.grey3, fontSize: 18, lineHeight: 20 }}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function AudioPreview({ uri, seconds, transcript }: { uri?: string; seconds: number; transcript?: string }) {
  return <AudioNote item={{ id: 'preview', kind: 'audio', uri: uri ?? '', seconds, transcript }} />;
}

function VisualGroup({
  items,
  onRemove,
}: {
  items: Media[];
  onRemove?: (mediaId: string) => void;
}) {
  const [width, setWidth] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const size = width > 0 ? Math.floor((width - GAP * (COLUMNS - 1)) / COLUMNS) : 0;
  const overflow = !expanded && items.length > COLLAPSED;
  const visible = overflow ? items.slice(0, COLLAPSED - 1) : items;

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}
    >
      {size > 0
        ? visible.map((item) =>
            item.kind === 'photo' ? (
              <PhotoTile
                key={item.id}
                uri={item.uri}
                at={item.at}
                size={size}
                onRemove={onRemove ? () => onRemove(item.id) : undefined}
              />
            ) : (
              <VideoTile
                key={item.id}
                uri={item.uri}
                at={item.at}
                seconds={item.seconds}
                size={size}
                onRemove={onRemove ? () => onRemove(item.id) : undefined}
              />
            ),
          )
        : null}
      {size > 0 && overflow ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${items.length - visible.length} weitere anzeigen`}
          onPress={() => setExpanded(true)}
          style={({ pressed }) => ({
            width: size,
            height: size,
            borderRadius: 4,
            borderCurve: 'continuous',
            backgroundColor: colors.blueWash,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.8 : 1,
            cursor: 'pointer',
          })}
        >
          <Text style={{ color: colors.alpine, fontSize: 22, lineHeight: 28, fontWeight: '700' }}>
            +{items.length - visible.length}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Disclosure({
  label,
  detail,
  children,
}: {
  label: string;
  detail?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: open ? 10 : 0 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${label}${detail ? `, ${detail}` : ''}`}
        onPress={() => setOpen((current) => !current)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          minHeight: 44,
          opacity: pressed ? 0.72 : 1,
          cursor: 'pointer',
        })}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>{label}</Text>
          {detail ? (
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }} numberOfLines={1}>
              {detail}
            </Text>
          ) : null}
        </View>
        <Text
          style={{
            color: colors.alpine,
            fontSize: 22,
            lineHeight: 24,
            transform: [{ rotate: open ? '90deg' : '0deg' }],
          }}
        >
          ›
        </Text>
      </Pressable>
      {open ? children : null}
    </View>
  );
}

export function AttachedMedia({
  items,
  onRemove,
  label = 'Anhänge',
}: {
  items: Media[];
  onRemove?: (mediaId: string) => void;
  label?: string;
}) {
  if (items.length === 0) return null;

  const visuals = items.filter((item) => item.kind !== 'audio');
  const notes = items.filter((item) => item.kind === 'audio');

  return (
    <Disclosure label={label} detail={mediaSummary(items)}>
      {visuals.length > 0 ? <VisualGroup items={visuals} onRemove={onRemove} /> : null}
      {notes.map((item) => (
        <AudioNote key={item.id} item={item} onRemove={onRemove ? () => onRemove(item.id) : undefined} />
      ))}
    </Disclosure>
  );
}

export function MediaThumb({ item }: { item: Media }) {
  if (item.kind === 'photo') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Foto ansehen"
        onPress={() => openViewer('photo', item.uri)}
        style={{ cursor: 'pointer' }}
      >
        <Image
          source={{ uri: item.uri }}
          style={{ width: 56, height: 56, borderRadius: 4, backgroundColor: colors.urban }}
        />
      </Pressable>
    );
  }
  const video = item.kind === 'video';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={video ? 'Video ansehen' : 'Sprachnotiz'}
      disabled={!video}
      onPress={() => openViewer('video', item.uri)}
      style={{
        flexDirection: 'row',
        alignSelf: 'flex-start',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        backgroundColor: video ? colors.night : colors.urban,
        cursor: video ? 'pointer' : 'auto',
      }}
    >
      <Icon name={video ? 'video' : 'mic'} color={video ? colors.snow : colors.alpine} size={14} />
      <Text
        style={{
          color: video ? colors.snow : colors.night,
          fontSize: 12,
          lineHeight: 16,
          fontWeight: '600',
          fontVariant: ['tabular-nums'],
        }}
      >
        {formatDuration(item.seconds)}
      </Text>
    </Pressable>
  );
}
