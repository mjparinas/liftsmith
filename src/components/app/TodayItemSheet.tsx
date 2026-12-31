"use client";

import { useMemo, useState } from "react";

import { bodyFor, LiftDemo } from "@/components/demo/LiftDemo";
import { exercise } from "@/lib/exercises";
import type { PlanItem } from "@/lib/generator";
import { t } from "@/lib/i18n";
import type { Injury } from "@/lib/injury";
import { haptic, sound } from "@/lib/juice";
import { barFor } from "@/lib/loads";
import { loadBar, withBumpers } from "@/lib/plates";
import { useApp } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { Gym } from "@/lib/types";
import { fromKg } from "@/lib/units";

import { FaultList, faultsFor } from "./FormFaults";
import { Icon } from "./icons";
import { useMyShape } from "./myShape";
import { GripHint, SetHints } from "./SetHints";
import { ExercisePrefsEditor, FavouriteButton } from "./TrainingSettings";
import { Sheet } from "./ui";
import { CustomExercise, NoteEditor, SwapList } from "./Workout";

/**
 * Tapping an exercise on Today (before Start) opens one sheet with its 3D How-to, favourites, notes, preferences
 * and an in-sheet Swap view, so lifters can inspect or swap any planned exercise before starting the workout.
 */
export function TodayItemSheet({
  index,
  items,
  gym,
  hurt,
  onClose,
}: {
  index: number | null;
  items: readonly PlanItem[];
  gym: Gym | undefined;
  hurt: Injury[];
  onClose: () => void;
}) {
  const { profile, events, swapPreview, addCustomExercise, addNote } = useApp();
  const [view, setView] = useState<"howto" | "swap">("howto");
  const shape = useMyShape();
  const item = index !== null ? items[index] : undefined;
  const ex = item ? exercise(item.exerciseId) : undefined;
  const skip = useMemo(() => items.map((i) => i.exerciseId), [items]);
  const note = useMemo(() => {
    if (!ex) return "";
    for (let i = events.length - 1; i >= 0; i--) {
      const e = events[i]!;
      if (e.type === "note" && e.exerciseId === ex.id) return e.text;
    }
    return "";
  }, [events, ex]);
  const loading = useMemo(() => {
    if (!ex || ex.load !== "barbell" || !gym || item === undefined) return null;
    const w = Math.max(item.target.weight, ...(item.setTargets ?? []).map((st) => st.weight));
    return withBumpers(loadBar(fromKg(w, gym.unit), barFor(ex, gym).weight, gym.plates, ex.oneEnd), gym.bumper);
  }, [ex, gym, item]);
  const bellWeight = useMemo(() => {
    if (!ex || !item || (ex.load !== "dumbbell" && ex.load !== "kettlebell")) return null;
    return Math.round(fromKg(item.target.weight, profile.unit) * 10) / 10;
  }, [ex, item, profile.unit]);

  const close = () => {
    setView("howto");
    onClose();
  };

  return (
    <Sheet
      open={index !== null && !!ex}
      onClose={close}
      title={view === "swap" && ex ? t("wk.swapTitle", { name: ex.name }) : (ex?.name ?? "")}
    >
      {ex && index !== null && view === "swap" && (
        <div>
          <button
            type="button"
            onClick={() => {
              haptic("tick");
              setView("howto");
            }}
            className="press mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent"
          >
            {t("td.backHowTo")}
          </button>
          <SwapList
            fromId={ex.id}
            gymEquipment={gym ?? null}
            skip={skip}
            hurt={hurt}
            onPick={(toId, avoid, exclude) => {
              swapPreview(index, toId, { avoid, exclude });
              haptic("tap");
              sound.swap();
              close();
            }}
          />
          <CustomExercise
            muscle={ex.primary[0] ?? "chest"}
            onCreate={(c) => {
              const id = addCustomExercise(c);
              swapPreview(index, id);
              haptic("tap");
              sound.swap();
              close();
            }}
          />
        </div>
      )}
      {ex && index !== null && view === "howto" && (
        <div className="space-y-4">
          <LiftDemo
            exerciseId={ex.id}
            body={bodyFor(profile.sex)}
            shape={shape}
            loading={loading}
            unit={profile.unit}
            bellWeight={bellWeight}
            controls
          />
          <div className="flex flex-wrap items-center gap-2">
            <FavouriteButton exerciseId={ex.id} />
            {!ex.cardio && item?.part !== "rehab" && (
              <button
                type="button"
                onClick={() => {
                  haptic("tick");
                  setView("swap");
                }}
                className="press inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink"
              >
                <Icon name="swap" size={17} className="text-accent" />
                {t("wk.swap")}
              </button>
            )}
          </div>
          <SetHints ex={ex} />
          <GripHint ex={ex} />
          <p className="text-muted">{ex.setup}</p>
          <ol className="space-y-2">
            {ex.cues.map((c, i) => (
              <li key={c} className="flex gap-3">
                <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-sm font-bold text-accent">
                  {i + 1}
                </span>
                {c}
              </li>
            ))}
          </ol>
          <FaultList faults={faultsFor(ex)} />
          <NoteEditor
            key={ex.id + note}
            initial={note}
            onSave={(text) => {
              addNote(ex.id, text);
              close();
              toast(t("dlt.noteSaved"));
            }}
          />
          <ExercisePrefsEditor exerciseId={ex.id} />
        </div>
      )}
    </Sheet>
  );
}
