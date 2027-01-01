/** Realtime colony clock. 1 real minute = 1 colony hour. 24-hour day. */

export const COLONY_HOUR_MS = 60_000;
export const COLONY_HOURS_PER_DAY = 24;
export const WORK_CYCLE_MS = 60_000;

export type ColonyClockRead = {
  day: number;
  hour: number;
  label: string;
};

export type ClockSpeed = 1 | 2 | 4;

/**
 * The longest step one frame can take. A hidden tab gets no frames, so without
 * this the first one back would play all the hours the player was away.
 */
export const MAX_FRAME_MS = 250;

export type SimClock = {
  tick: (nowMs: number) => number;
  setPaused: (paused: boolean) => void;
  togglePaused: () => boolean;
  isPaused: () => boolean;
  speed: () => ClockSpeed;
  cycleSpeed: () => ClockSpeed;
  elapsedMs: () => number;
  colony: () => ColonyClockRead;
};

export function formatJobTime(remainingMs: number): string {
  const clamped = Math.max(0, remainingMs);
  if (clamped < 1000) {
    const seconds = clamped / 1000;
    const rounded = Math.round(seconds * 10) / 10;
    return `${trimDecimal(rounded)} s`;
  }
  const totalSeconds = Math.ceil(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes <= 0) return `${seconds} s`;
  if (seconds <= 0) return `${minutes}m`;
  return `${minutes}m ${seconds} s`;
}

export function colonyClockFromElapsed(elapsedMs: number): ColonyClockRead {
  const totalHours = Math.floor(Math.max(0, elapsedMs) / COLONY_HOUR_MS);
  const day = Math.floor(totalHours / COLONY_HOURS_PER_DAY) + 1;
  const hour = (totalHours % COLONY_HOURS_PER_DAY) + 1;
  return {
    day,
    hour,
    label: `Day ${day} Hour ${hour}`,
  };
}

/** `startMs` is the colony time already played, for a run that is opened again. */
export function createSimClock(startMs = 0): SimClock {
  let paused = false;
  let speed: ClockSpeed = 1;
  let elapsed = startMs;
  let lastNow: number | null = null;

  return {
    tick: (nowMs) => {
      if (lastNow === null) {
        lastNow = nowMs;
        return 0;
      }
      const dt = Math.min(MAX_FRAME_MS, Math.max(0, nowMs - lastNow));
      lastNow = nowMs;
      if (paused) return 0;
      const scaled = dt * speed;
      elapsed += scaled;
      return scaled;
    },
    setPaused: (next) => {
      paused = next;
    },
    togglePaused: () => {
      paused = !paused;
      return paused;
    },
    isPaused: () => paused,
    speed: () => speed,
    cycleSpeed: () => {
      speed = speed === 1 ? 2 : speed === 2 ? 4 : 1;
      return speed;
    },
    elapsedMs: () => elapsed,
    colony: () => colonyClockFromElapsed(elapsed),
  };
}

function trimDecimal(value: number): string {
  return value.toFixed(2).replace(/\.?0+$/, "");
}
