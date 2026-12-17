import type {
  AppEvent,
  BodyweightEvent,
  EffortEvent,
  FeedbackEvent,
  HealthEvent,
  HealthMetric,
  SessionStartEvent,
  SetEvent,
} from "./types";

// One walk of an event list, kept on the list. The store replaces `events` and never edits it, so the array
// is the cache key (same idea as SORTED_SETS in game.ts). Today and Body used to read the whole log once per
// lift: the strength score, coach's notes and each planned weight. Callers must not mutate the arrays here.

export interface EventLog {
  sets: SetEvent[];
  byExercise: Map<string, SetEvent[]>;
  bySession: Map<string, SetEvent[]>;
  byMetric: Map<HealthMetric, HealthEvent[]>;
  bodyweights: BodyweightEvent[];
  efforts: EffortEvent[];
  /** Last effort for a set id, in list order. */
  effortRir: Map<string, number>;
  feedbacks: FeedbackEvent[];
  feedbackByExercise: Map<string, FeedbackEvent[]>;
  starts: SessionStartEvent[];
}

const LOGS = new WeakMap<readonly AppEvent[], { n: number; log: EventLog }>();
const EMPTY_SETS: readonly SetEvent[] = [];
const EMPTY_HEALTH: readonly HealthEvent[] = [];
const EMPTY_FEEDBACK: readonly FeedbackEvent[] = [];
let passes = 0;

/** How many times a list was walked. Tests use this to catch a per-lift scan coming back. */
export function eventLogPasses(): number {
  return passes;
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/** Sets, health, efforts and feedback grouped for this list. The first call walks it; later calls reuse that until the list grows. */
export function eventLog(events: readonly AppEvent[]): EventLog {
  const hit = LOGS.get(events);
  if (hit && hit.n === events.length) return hit.log;
  passes++;
  const sets: SetEvent[] = [];
  const byExercise = new Map<string, SetEvent[]>();
  const bySession = new Map<string, SetEvent[]>();
  const byMetric = new Map<HealthMetric, HealthEvent[]>();
  const bodyweights: BodyweightEvent[] = [];
  const efforts: EffortEvent[] = [];
  const effortRir = new Map<string, number>();
  const feedbacks: FeedbackEvent[] = [];
  const feedbackByExercise = new Map<string, FeedbackEvent[]>();
  const starts: SessionStartEvent[] = [];
  for (const e of events) {
    if (e.type === "set") {
      sets.push(e);
      push(byExercise, e.exerciseId, e);
      push(bySession, e.sessionId, e);
    } else if (e.type === "health") {
      push(byMetric, e.metric, e);
    } else if (e.type === "bodyweight") {
      bodyweights.push(e);
    } else if (e.type === "effort") {
      efforts.push(e);
      effortRir.set(e.setId, e.rir);
    } else if (e.type === "feedback") {
      feedbacks.push(e);
      push(feedbackByExercise, e.exerciseId, e);
    } else if (e.type === "sessionStart") {
      starts.push(e);
    }
  }
  const log: EventLog = {
    sets,
    byExercise,
    bySession,
    byMetric,
    bodyweights,
    efforts,
    effortRir,
    feedbacks,
    feedbackByExercise,
    starts,
  };
  LOGS.set(events, { n: events.length, log });
  return log;
}

export function setsOfExercise(events: readonly AppEvent[], exerciseId: string): readonly SetEvent[] {
  return eventLog(events).byExercise.get(exerciseId) ?? EMPTY_SETS;
}

export function healthByMetric(events: readonly AppEvent[], metric: HealthMetric): readonly HealthEvent[] {
  return eventLog(events).byMetric.get(metric) ?? EMPTY_HEALTH;
}

export function feedbackFor(events: readonly AppEvent[], exerciseId: string): readonly FeedbackEvent[] {
  return eventLog(events).feedbackByExercise.get(exerciseId) ?? EMPTY_FEEDBACK;
}
