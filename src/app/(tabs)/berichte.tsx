import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PullRefresh } from '@/components/pull-refresh';
import { ShiftTimeline } from '@/components/shift-timeline';
import { TaskBadges, mediaSummary } from '@/components/task-bits';
import { viennaDay } from '@/lib/api';
import { loadShiftDays, type ShiftSummary } from '@/lib/shift-api';
import { checkSteps, shiftDate, useShift, type Task, type TimelineEntry, type VoiceStep } from '@/state/shift';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';

function lastStamp(entries: TimelineEntry[]) {
  return entries[entries.length - 1]?.at ?? '';
}

function TaskReport({ task, entries }: { task: Task; entries: TimelineEntry[] }) {
  const voice = task.steps.find((step): step is VoiceStep => step.kind === 'voice');
  const checks = checkSteps(task.steps);
  const done = checks.filter((step) => step.done).length;
  const held = voice && voice.media.length > 0 ? mediaSummary(voice.media) : null;
  const hoch = task.priority === 'hoch' && task.status !== 'erledigt';

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: hoch ? colors.night : task.status === 'aktiv' ? colors.alpine : colors.grey1,
        borderLeftWidth: hoch ? 4 : 1,
        borderRadius: radius.card,
        borderCurve: 'continuous',
        padding: 16,
        gap: 14,
        backgroundColor: task.status === 'erledigt' ? colors.urban : colors.snow,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${task.title} öffnen`}
        onPress={() => router.push(`/aufgabe/${task.id}`)}
        style={({ pressed }) => ({ gap: 4, opacity: pressed ? 0.7 : 1, cursor: 'pointer' })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, color: colors.night, fontSize: 18, lineHeight: 24, fontWeight: '700' }}>
            {task.title}
          </Text>
          <TaskBadges task={task} />
          <Text style={{ color: colors.grey3, fontSize: 22, lineHeight: 24 }}>›</Text>
        </View>
        <Text style={{ color: colors.night, fontSize: 14, lineHeight: 20 }}>{task.place}</Text>
        <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>
          {[
            checks.length > 0 ? `${done} von ${checks.length} Schritten` : null,
            held,
            lastStamp(entries) ? `zuletzt ${lastStamp(entries)}` : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </Pressable>
      {entries.length > 0 ? <ShiftTimeline entries={entries} thumbs={false} /> : null}
    </View>
  );
}

export default function BerichteScreen() {
  const shift = useShift();
  const [days, setDays] = useState<ShiftSummary[]>([]);
  useEffect(() => {
    loadShiftDays().then(setDays);
  }, [shift.day, shift.handover, shift.tasks.length]);
  const past = days.filter((item) => item.date !== shift.day || item.label !== shift.label);
  const groups = shift.tasks
    .map((task) => ({
      task,
      entries: shift.timeline.filter((entry) => entry.taskId === task.id),
    }))
    .filter((group) => group.entries.length > 0)
    .sort((a, b) => {
      const aHoch = a.task.priority === 'hoch' && a.task.status !== 'erledigt' ? 1 : 0;
      const bHoch = b.task.priority === 'hoch' && b.task.status !== 'erledigt' ? 1 : 0;
      if (aHoch !== bHoch) return bHoch - aHoch;
      return lastStamp(b.entries).localeCompare(lastStamp(a.entries));
    });

  const mediaCount = shift.timeline.filter((entry) => entry.media).length;

  return (
    <PullRefresh>
      <View style={{ gap: 2 }}>
        <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>
          {shift.label} · {shiftDate(shift.day)}
        </Text>
        {shift.day !== viennaDay() ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => shift.goDay(viennaDay())}
            style={({ pressed }) => ({ minHeight: 32, justifyContent: 'center', opacity: pressed ? 0.7 : 1, cursor: 'pointer' })}
          >
            <Text style={{ color: colors.alpine, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Heute</Text>
          </Pressable>
        ) : null}
        <Text style={{ color: colors.night, fontSize: 28, lineHeight: 34, fontWeight: '700' }}>Berichte</Text>
        <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>
          {groups.length} {groups.length === 1 ? 'Aufgabe' : 'Aufgaben'}
          {mediaCount > 0 ? ` · ${mediaCount} ${mediaCount === 1 ? 'Anhang' : 'Anhänge'}` : ''}
        </Text>
      </View>

      {shift.handover ? (
        <View
          style={{
            backgroundColor: colors.snow,
            borderRadius: radius.card,
            borderCurve: 'continuous',
            borderWidth: 1,
            borderColor: colors.grey1,
            padding: 16,
            gap: 8,
          }}
        >
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Übergabe</Text>
          <Text style={{ color: colors.night, fontSize: 18, lineHeight: 24, fontWeight: '700' }}>
            {shift.label} · {shift.handover.at}
          </Text>
          {shift.handover.open.length > 0 ? (
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>
              Offen: {shift.handover.open.map((task) => task.title).join(', ')}
            </Text>
          ) : (
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>Nichts Offen übergeben.</Text>
          )}
          {shift.handover.note ? (
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>{shift.handover.note}</Text>
          ) : null}
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>
            {shift.handover.informed ? 'Betriebsleiter informiert.' : 'Betriebsleiter nicht angehakt.'}
          </Text>
        </View>
      ) : null}

      {past.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>
            Andere Tage
          </Text>
          {past.map((item) => (
            <Pressable
              key={`${item.date}-${item.label}`}
              accessibilityRole="button"
              onPress={() => shift.goDay(item.date)}
              style={({ pressed }) => ({
                minHeight: 44,
                justifyContent: 'center',
                opacity: pressed ? 0.7 : 1,
                cursor: 'pointer',
              })}
            >
              <Text style={{ color: colors.alpine, fontSize: 16, lineHeight: 22 }}>
                {shiftDate(item.date)} · {item.label}
                {item.open > 0 ? ` · ${item.open} offen` : ''}
                {item.handover ? ' · übergeben' : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {groups.length === 0 && !shift.handover ? (
        <Text style={{ color: colors.grey3, fontSize: 16, lineHeight: 24 }}>
          Noch nichts festgehalten auf dieser Schicht.
        </Text>
      ) : (
        <View style={{ gap: 12 }}>
          {groups.map(({ task, entries }) => (
            <TaskReport key={task.id} task={task} entries={entries} />
          ))}
        </View>
      )}
    </PullRefresh>
  );
}
