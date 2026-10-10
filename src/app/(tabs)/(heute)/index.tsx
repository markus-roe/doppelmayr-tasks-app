import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { BrandButton } from '@/components/brand-controls';
import { CableProgress, dayStates } from '@/components/cable-progress';
import { PullRefresh } from '@/components/pull-refresh';
import { addDays, viennaDay } from '@/lib/api';
import { shiftDate, useShift, type Task } from '@/state/shift';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';

function openTask(task: Task) {
  router.push(`/aufgabe/${task.id}`);
}

function Chevron() {
  return <Text style={{ color: colors.grey3, fontSize: 24, lineHeight: 24 }}>›</Text>;
}

function heroChrome(pressed: boolean) {
  return {
    backgroundColor: colors.urban,
    borderRadius: radius.card,
    borderCurve: 'continuous' as const,
    padding: 20,
    gap: 12,
    opacity: pressed ? 0.8 : 1,
  };
}

function HeroKicker({ children, color = colors.alpine }: { children: string; color?: string }) {
  return (
    <Text
      style={{
        color,
        fontSize: 12,
        lineHeight: 16,
        fontWeight: '700',
        letterSpacing: 0.6,
        textTransform: 'uppercase',
      }}
    >
      {children}
    </Text>
  );
}

function ShiftHero({
  empty,
  success,
  today,
  handed,
  active,
  dayDone,
  dayTotal,
  currentLabel,
}: {
  empty: boolean;
  success: boolean;
  today: boolean;
  handed: boolean;
  active?: Task;
  dayDone: number;
  dayTotal: number;
  currentLabel: string;
}) {
  if (empty) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/neue-aufgabe')}
        style={({ pressed }) => ({ ...heroChrome(pressed), cursor: 'pointer' })}
      >
        <HeroKicker color={colors.grey3}>{today ? 'Offen' : 'Leer'}</HeroKicker>
        <Text style={{ color: colors.night, fontSize: 28, lineHeight: 34, fontWeight: '700' }}>
          {today ? 'Noch keine Aufgaben' : 'Keine Aufgaben an diesem Tag'}
        </Text>
        <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>
          {today
            ? 'Sprich eine Aufgabe ein, wenn unterwegs etwas anfällt.'
            : 'An diesem Tag wurde nichts festgehalten.'}
        </Text>
        {today ? (
          <Text style={{ color: colors.alpine, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>
            Aufgabe sprechen
          </Text>
        ) : null}
      </Pressable>
    );
  }

  if (success) {
    return (
      <Pressable
        accessibilityRole="button"
        disabled={handed || !today}
        onPress={() => router.push('/uebergabe')}
        style={({ pressed }) => ({
          ...heroChrome(pressed && today && !handed),
          cursor: today && !handed ? 'pointer' : 'auto',
        })}
      >
        <Text style={{ color: colors.alpine, fontSize: 34, lineHeight: 40, fontWeight: '700' }}>
          {dayDone} von {dayTotal}
        </Text>
        <CableProgress haptic={false} states={dayStates(dayDone, dayTotal)} />
        <View style={{ height: 1, backgroundColor: colors.grey1 }} />
        <HeroKicker>{handed ? 'Übergeben' : 'Fertig'}</HeroKicker>
        <Text style={{ color: colors.night, fontSize: 20, lineHeight: 26, fontWeight: '700' }}>
          {handed
            ? 'Schicht ist übergeben.'
            : today
              ? 'Alle Aufgaben erledigt'
              : 'An diesem Tag alles erledigt'}
        </Text>
        {today && !handed ? (
          <Text style={{ color: colors.alpine, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>
            Schicht übergeben
          </Text>
        ) : null}
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      disabled={!active}
      onPress={() => active && openTask(active)}
      style={({ pressed }) => ({
        ...heroChrome(pressed && Boolean(active)),
        cursor: active ? 'pointer' : 'auto',
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text style={{ color: colors.alpine, fontSize: 34, lineHeight: 40, fontWeight: '700' }}>
          {dayDone} von {dayTotal}
        </Text>
        <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>Schritte heute</Text>
      </View>
      <CableProgress haptic={false} states={dayStates(dayDone, dayTotal)} />
      <View style={{ height: 1, backgroundColor: colors.grey1 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <HeroKicker>Jetzt</HeroKicker>
          <Text style={{ color: colors.night, fontSize: 20, lineHeight: 26, fontWeight: '700' }}>
            {currentLabel}
          </Text>
        </View>
        {active ? <Chevron /> : null}
      </View>
    </Pressable>
  );
}

function TaskRow({
  task,
  next,
  doneCount,
  total,
}: {
  task: Task;
  next: string;
  doneCount: number;
  total: number;
}) {
  const done = task.status === 'erledigt';
  const active = task.status === 'aktiv';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => openTask(task)}
      style={({ pressed }) => ({
        paddingVertical: 16,
        gap: 8,
        opacity: pressed ? 0.72 : 1,
        cursor: 'pointer',
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1, gap: 4 }}>
          {active || done || task.priority === 'hoch' ? (
            <Text
              style={{
                color: done ? colors.alpine : task.priority === 'hoch' ? colors.night : colors.alpine,
                fontSize: 12,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.6,
                textTransform: 'uppercase',
              }}
            >
              {done
                ? 'Erledigt'
                : [active ? 'Jetzt' : null, task.priority === 'hoch' ? 'Hoch' : null].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
          <Text
            style={{
              color: done ? colors.grey3 : colors.night,
              fontSize: 18,
              lineHeight: 24,
              fontWeight: '700',
              textDecorationLine: done ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </Text>
          <Text style={{ color: done ? colors.grey3 : colors.night, fontSize: 14, lineHeight: 20 }}>{task.place}</Text>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{next}</Text>
          {total > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, paddingTop: 4 }}>
              {Array.from({ length: total }, (_, index) => (
                <View
                  key={index}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    backgroundColor: index < doneCount ? colors.alpine : colors.grey1,
                    opacity: done ? 0.45 : 1,
                  }}
                />
              ))}
            </View>
          ) : null}
        </View>
        <Chevron />
      </View>
    </Pressable>
  );
}

export default function HeuteScreen() {
  const shift = useShift();
  const today = viennaDay();
  const canPrev = shift.day > addDays(today, -30);
  const canNext = shift.day < today;
  const active = shift.tasks.find((task) => task.status === 'aktiv');
  const needsHelp = shift.tasks.some((task) => task.priority === 'hoch' && task.status !== 'erledigt');
  const open = shift.tasks.filter((task) => task.status !== 'erledigt');
  const finished = shift.tasks.filter((task) => task.status === 'erledigt');
  const ordered = [
    ...open.filter((task) => task.priority === 'hoch'),
    ...open.filter((task) => task.priority !== 'hoch'),
    ...finished,
  ];

  return (
    <PullRefresh>
      <View style={{ gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Vorheriger Tag"
            disabled={!canPrev}
            onPress={() => shift.goDay(addDays(shift.day, -1))}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              marginLeft: -8,
              justifyContent: 'center',
              opacity: !canPrev ? 0.28 : pressed ? 0.6 : 1,
              cursor: canPrev ? 'pointer' : 'auto',
            })}
          >
            <Text style={{ color: colors.alpine, fontSize: 28, lineHeight: 32 }}>‹</Text>
          </Pressable>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{shiftDate(shift.day)}</Text>
            {shift.day !== today ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => shift.goDay(today)}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, cursor: 'pointer' })}
              >
                <Text style={{ color: colors.alpine, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Heute</Text>
              </Pressable>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Nächster Tag"
            disabled={!canNext}
            onPress={() => shift.goDay(addDays(shift.day, 1))}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              marginRight: -8,
              alignItems: 'flex-end',
              justifyContent: 'center',
              opacity: !canNext ? 0.28 : pressed ? 0.6 : 1,
              cursor: canNext ? 'pointer' : 'auto',
            })}
          >
            <Text style={{ color: colors.alpine, fontSize: 28, lineHeight: 32 }}>›</Text>
          </Pressable>
        </View>
        <Text style={{ color: colors.night, fontSize: 28, lineHeight: 34, fontWeight: '700' }}>{shift.label}</Text>
      </View>

      <ShiftHero
        empty={ordered.length === 0}
        success={ordered.length > 0 && open.length === 0}
        today={shift.day === today}
        handed={Boolean(shift.handover)}
        active={active}
        dayDone={shift.dayDone}
        dayTotal={shift.dayTotal}
        currentLabel={shift.currentLabel}
      />

      {needsHelp ? (
        <BrandButton label="Hilfe holen" onPress={() => router.push('/hilfe')} />
      ) : null}

      {shift.handover ? (
        <View
          style={{
            backgroundColor: colors.urban,
            borderRadius: radius.card,
            borderCurve: 'continuous',
            padding: 16,
            gap: 8,
          }}
        >
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>
            Übergeben · {shift.handover.at}
          </Text>
          <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>
            {shift.handover.open.length === 0
              ? 'Nichts Offen für die nächste Schicht.'
              : `${shift.handover.open.length} ${shift.handover.open.length === 1 ? 'Aufgabe' : 'Aufgaben'} offen übergeben.`}
          </Text>
          {shift.handover.note ? (
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>{shift.handover.note}</Text>
          ) : null}
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>
            {shift.handover.informed ? 'Betriebsleiter informiert.' : 'Betriebsleiter nicht angehakt.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => shift.reopenShift()}
            style={({ pressed }) => ({
              minHeight: 44,
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
              cursor: 'pointer',
            })}
          >
            <Text style={{ color: colors.alpine, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>
              Schicht wieder öffnen
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View style={{ gap: 8 }}>
        <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>
          Aufgaben · {ordered.length}
        </Text>
        <View>
        {ordered.map((task, index) => {
          const progress = shift.progress(task);
          const next =
            task.status === 'erledigt'
              ? `${progress.total} von ${progress.total} erledigt`
              : progress.current
                ? `Als Nächstes · ${progress.current.label}`
                : `${progress.done} von ${progress.total} erledigt`;
          return (
            <View key={task.id}>
              {index > 0 ? <View style={{ height: 1, backgroundColor: colors.grey1 }} /> : null}
              <TaskRow task={task} next={next} doneCount={progress.done} total={progress.total} />
            </View>
          );
        })}
        </View>
      </View>

      {shift.handover ? null : (
        <BrandButton label="Schicht übergeben" variant="outlined" onPress={() => router.push('/uebergabe')} />
      )}
    </PullRefresh>
  );
}
