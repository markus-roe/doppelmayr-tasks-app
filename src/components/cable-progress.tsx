import { Canvas, Circle, Group, Line, Path, RoundedRect, Skia, vec } from '@shopify/react-native-skia';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { successHaptic } from '@/lib/haptic';
import { colors } from '@/theme/colors';

type Mast = 'done' | 'now' | 'open';

type Metrics = {
  height: number;
  cableY: number;
  cabinW: number;
  cabinH: number;
  postBottom: number;
  check: number;
  inset: number;
};

const FULL: Metrics = {
  height: 80,
  cableY: 32,
  cabinW: 20,
  cabinH: 14,
  postBottom: 72,
  check: 22,
  inset: 48,
};

const COMPACT: Metrics = {
  height: 44,
  cableY: 14,
  cabinW: 16,
  cabinH: 10,
  postBottom: 38,
  check: 18,
  inset: 36,
};

function mastColor(state: Mast) {
  if (state === 'done') return colors.alpine;
  if (state === 'now') return colors.night;
  return colors.grey1;
}

function centers(count: number, width: number, inset: number) {
  if (count <= 1) return [width / 2];
  const usable = Math.max(width - inset * 2, 0);
  return Array.from({ length: count }, (_, index) => inset + (usable * index) / (count - 1));
}

const MAX_MASTS = 6;

function visualStates(states: Mast[], max: number): Mast[] {
  const total = states.length;
  if (total <= max) return states;
  const done = states.filter((state) => state === 'done').length;
  const active = states.some((state) => state === 'now');
  return Array.from({ length: max }, (_, index) => {
    const start = (index * total) / max;
    const end = ((index + 1) * total) / max;
    if (done >= end) return 'done';
    if (active && done >= start && done < end) return 'now';
    return 'open';
  });
}

function armOf(metrics: Metrics) {
  return metrics.height < 60 ? 6 : 9;
}

function parkBeforeFirst(xs: number[], metrics: Metrics) {
  const mast = xs[0] ?? metrics.inset;
  return Math.max(4, mast - metrics.cabinW - armOf(metrics) - 6);
}

function parkAfterLast(xs: number[], width: number, metrics: Metrics) {
  const mast = xs[xs.length - 1] ?? width - metrics.inset;
  return Math.min(width - 4 - metrics.cabinW, mast + armOf(metrics) + 6);
}

function cabinX(nowIndex: number, count: number, width: number, metrics: Metrics) {
  const xs = centers(count, width, metrics.inset);
  if (nowIndex < 0) return parkAfterLast(xs, width, metrics);
  if (nowIndex === 0) return parkBeforeFirst(xs, metrics);
  const center = (xs[nowIndex - 1] + xs[nowIndex]) / 2;
  return center - metrics.cabinW / 2;
}

function cabinAlong(done: number, total: number, nowIndex: number, width: number, metrics: Metrics) {
  const xs = centers(MAX_MASTS, width, metrics.inset);
  const start = parkBeforeFirst(xs, metrics);
  const end = parkAfterLast(xs, width, metrics);
  if (total <= 0 || nowIndex < 0) return end;
  return start + (end - start) * (done / total);
}

function Scaled({
  x,
  y,
  pulse,
  children,
}: {
  x: number;
  y: number;
  pulse: SharedValue<number>;
  children: ReactNode;
}) {
  const transform = useDerivedValue(() => [{ scale: pulse.value }]);
  return (
    <Group origin={vec(x, y)} transform={transform}>
      {children}
    </Group>
  );
}

function Post({ x, state, metrics }: { x: number; state: Mast; metrics: Metrics }) {
  const color = mastColor(state);
  const head = metrics.cableY - 5;
  const arm = metrics.height < 60 ? 6 : 9;
  return (
    <Group>
      <Line
        p1={vec(x, head)}
        p2={vec(x, metrics.postBottom)}
        color={color}
        style="stroke"
        strokeWidth={1.5}
        strokeCap="round"
      />
      <Line
        p1={vec(x - arm, head)}
        p2={vec(x + arm, head)}
        color={color}
        style="stroke"
        strokeWidth={1.5}
        strokeCap="round"
      />
    </Group>
  );
}

function Wheel({ x, state, metrics }: { x: number; state: Mast; metrics: Metrics }) {
  const color = mastColor(state);
  const r = metrics.height < 60 ? 4 : 5;
  return (
    <Group>
      {state === 'open' ? <Circle cx={x} cy={metrics.cableY} r={r} color={colors.snow} /> : null}
      <Circle
        cx={x}
        cy={metrics.cableY}
        r={r}
        color={color}
        style={state === 'open' ? 'stroke' : 'fill'}
        strokeWidth={1.5}
      />
    </Group>
  );
}

function Cable({
  travel,
  width,
  metrics,
}: {
  travel: SharedValue<number>;
  width: number;
  metrics: Metrics;
}) {
  const path = useDerivedValue(() => {
    const end = Math.min(width - 8, Math.max(8, travel.value + metrics.cabinW / 2));
    const next = Skia.PathBuilder.Make();
    next.moveTo(8, metrics.cableY);
    next.lineTo(end, metrics.cableY);
    return next.build();
  }, [metrics.cabinW, metrics.cableY, width]);
  return <Path path={path} style="stroke" strokeWidth={2} color={colors.alpine} strokeCap="round" />;
}

function Cabin({ travel, metrics }: { travel: SharedValue<number>; metrics: Metrics }) {
  const transform = useDerivedValue(() => [{ translateX: travel.value }]);
  const y = metrics.cableY;
  const w = metrics.cabinW;
  const h = metrics.cabinH;
  return (
    <Group transform={transform}>
      <Circle cx={w / 2} cy={y} r={2} color={colors.night} />
      <Line
        p1={vec(w / 2, y + 2)}
        p2={vec(w / 2, y + 6)}
        color={colors.night}
        style="stroke"
        strokeWidth={1.5}
        strokeCap="round"
      />
      <RoundedRect x={0} y={y + 6} width={w} height={h} r={2.5} color={colors.night} />
      <RoundedRect x={3} y={y + 8} width={w - 6} height={4} r={1} color={colors.blueWash} />
    </Group>
  );
}

export function CableProgress({
  states,
  compact = false,
  haptic = true,
}: {
  states: Mast[];
  compact?: boolean;
  haptic?: boolean;
}) {
  const metrics = compact ? COMPACT : FULL;
  const masts = visualStates(states, MAX_MASTS);
  const [width, setWidth] = useState(0);
  const travel = useSharedValue(0);
  const burst = useSharedValue(0);
  const pulse = useSharedValue(1);
  const placed = useRef(false);
  const previousDone = useRef(states.filter((state) => state === 'done').length);
  const [burstIndex, setBurstIndex] = useState<number | null>(null);
  const signature = states.join('-');
  const doneCount = states.filter((state) => state === 'done').length;
  const nowIndex = states.findIndex((state) => state === 'now');
  const visualNow = masts.findIndex((state) => state === 'now');
  const scaled = states.length > MAX_MASTS;

  useLayoutEffect(() => {
    if (width === 0) return;
    const nextX = scaled
      ? cabinAlong(doneCount, states.length, nowIndex, width, metrics)
      : cabinX(nowIndex, masts.length, width, metrics);
    if (!placed.current) {
      travel.value = nextX;
      placed.current = true;
      previousDone.current = doneCount;
      return;
    }
    travel.value = withTiming(nextX, { duration: 720, easing: Easing.out(Easing.cubic) });
    if (doneCount > previousDone.current) {
      setBurstIndex(visualNow > 0 ? visualNow - 1 : Math.max(0, visualNow));
      if (haptic) successHaptic();
      burst.value = withSequence(
        withTiming(0, { duration: 0 }),
        withSpring(1, { damping: 14, stiffness: 220 }),
        withDelay(420, withTiming(0, { duration: 280, easing: Easing.out(Easing.quad) })),
      );
      pulse.value = withSequence(withTiming(0.88, { duration: 90 }), withSpring(1, { damping: 8, stiffness: 200 }));
    }
    previousDone.current = doneCount;
  }, [burst, doneCount, haptic, masts.length, metrics, nowIndex, pulse, scaled, signature, states.length, travel, visualNow, width]);

  const checkStyle = useAnimatedStyle(() => ({
    opacity: burst.value,
    transform: [{ scale: 0.6 + burst.value * 0.4 }],
  }));

  const xs = width > 0 ? centers(masts.length, width, metrics.inset) : [];
  const check = metrics.check;

  return (
    <View style={{ height: metrics.height }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <Canvas style={{ width, height: metrics.height }}>
          {xs.map((x, index) => {
            const post = <Post x={x} state={masts[index]} metrics={metrics} />;
            return burstIndex === index ? (
              <Scaled key={index} x={x} y={metrics.cableY} pulse={pulse}>
                {post}
              </Scaled>
            ) : (
              <Group key={index}>{post}</Group>
            );
          })}
          <Line
            p1={vec(8, metrics.cableY)}
            p2={vec(width - 8, metrics.cableY)}
            color={colors.grey1}
            style="stroke"
            strokeWidth={1.5}
            strokeCap="round"
          />
          <Cable travel={travel} width={width} metrics={metrics} />
          {xs.map((x, index) => {
            const wheel = <Wheel x={x} state={masts[index]} metrics={metrics} />;
            return burstIndex === index ? (
              <Scaled key={`wheel-${index}`} x={x} y={metrics.cableY} pulse={pulse}>
                {wheel}
              </Scaled>
            ) : (
              <Group key={`wheel-${index}`}>{wheel}</Group>
            );
          })}
          <Cabin travel={travel} metrics={metrics} />
        </Canvas>
      ) : null}
      {burstIndex !== null && xs[burstIndex] !== undefined ? (
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', left: xs[burstIndex] - check / 2, top: 0 }, checkStyle]}
        >
          <View
            style={{
              width: check,
              height: check,
              borderRadius: check / 2,
              backgroundColor: colors.alpine,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.snow, fontSize: compact ? 11 : 13, fontWeight: '700' }}>✓</Text>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

export function dayStates(done: number, total: number): Mast[] {
  return Array.from({ length: total }, (_, index) => {
    if (index < done) return 'done';
    if (index === done) return 'now';
    return 'open';
  });
}

export function stepStates(steps: { done: boolean }[], currentIndex: number): Mast[] {
  return steps.map((step, index) => {
    if (step.done) return 'done';
    if (index === currentIndex) return 'now';
    return 'open';
  });
}
