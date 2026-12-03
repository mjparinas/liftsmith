"use client";

import { useEffect, useState } from "react";

import { EXTRA_LIMITS } from "@/lib/gymExtras";
import { leaveAsTrainer, listAsTrainer, trainerGyms, type TrainerGym } from "@/lib/gymExtrasApi";
import { t } from "@/lib/i18n";
import { haptic, oops } from "@/lib/juice";
import { useApp } from "@/lib/store";

import { go } from "./router";
import { Button, Chip } from "./ui";

// Gyms where you coach (docs/decisions/gyms.md "Round 3"): pick one of your own gyms that is a real gym, add a line
// about yourself, and the gym's page lists you with "Train with me", which opens the usual "Share my workouts" screen.
// An official gym's owner approves you first. Tapping a listed gym's name opens its page (#/gymplace/<id>).

const input = "w-full rounded-2xl border border-line bg-raised px-4 py-3";

export function CoachGyms() {
  const gyms = useApp((s) => s.gyms);
  const real = gyms.filter((g) => g.placeId);
  const [mine, setMine] = useState<TrainerGym[] | null>(null);
  const [bio, setBio] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let live = true;
    void trainerGyms().then((list) => {
      if (!live) return;
      setMine(list ?? []);
      if (list?.[0]) setBio((b) => b || list[0]!.bio);
    });
    return () => {
      live = false;
    };
  }, [tries]);
  const reload = () => setTries((n) => n + 1);
  const listed = new Set((mine ?? []).map((x) => x.place));
  const available = real.filter((g) => !listed.has(g.placeId!));
  const add = async (place: string) => {
    const r = await listAsTrainer(place, bio.trim());
    if ("error" in r) {
      oops();
      return setStatus(
        t(
          r.error === "coach"
            ? "gym.coach.err.coach"
            : r.error === "name"
              ? "gym.coach.err.name"
              : r.error === "full"
                ? "gym.coach.err.full"
                : r.error === "words" || r.error === "link"
                  ? "gym.claim.err.words"
                  : r.error === "offline"
                    ? "gym.near.offline"
                    : "gym.near.failed",
        ),
      );
    }
    haptic("success");
    setStatus(r.status === "pending" ? t("gym.coach.pending") : t("gym.coach.listed"));
    reload();
  };
  return (
    <section className="card mt-3 p-4" aria-labelledby="trn-gyms">
      <p id="trn-gyms" className="font-semibold">
        {t("gym.coach.title")}
      </p>
      <p className="mt-1 text-sm text-muted">{t("gym.coach.note")}</p>
      <label htmlFor="cg-bio" className="mt-3 block text-sm font-medium">
        {t("gym.coach.bio")}
      </label>
      <textarea
        id="cg-bio"
        rows={2}
        maxLength={EXTRA_LIMITS.bio}
        placeholder={t("gym.coach.bioPlaceholder")}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        className={`${input} mt-1.5`}
      />
      {mine && mine.length > 0 && (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {mine.map((x) => (
            <li key={x.place} className="flex flex-wrap items-center gap-2 px-3 py-2.5">
              <button
                type="button"
                onClick={() => go("gymplace", x.place)}
                className="press -mx-1 flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl px-1 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{x.name}</span>
                  <span className="block text-sm text-muted">
                    {x.status === "pending" ? t("gym.coach.waiting") : t("gym.coach.shown")}
                  </span>
                </span>
                <span aria-hidden className="text-muted">
                  ›
                </span>
              </button>
              <Button kind="ghost" onClick={() => void add(x.place)}>
                {t("gym.coach.update")}
              </Button>
              <Button
                kind="quiet"
                onClick={() =>
                  void leaveAsTrainer(x.place).then((ok) => {
                    if (!ok) return oops();
                    haptic("toggle");
                    reload();
                  })
                }
              >
                {t("gym.coach.leave")}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {available.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm font-medium" id="trn-gyms-add">
            {t("gym.coach.add")}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby="trn-gyms-add">
            {available.map((g) => (
              <Chip key={g.id} onClick={() => void add(g.placeId!)}>
                {g.name}
              </Chip>
            ))}
          </div>
        </div>
      ) : (
        !real.length && (
          <div className="mt-3">
            <p className="text-sm text-muted">{t("gym.coach.noReal")}</p>
            <Button kind="ghost" icon="gym" className="mt-2 w-full" onClick={() => go("gym")}>
              {t("gym.coach.findGym")}
            </Button>
          </div>
        )
      )}
      {status && (
        <p className="mt-2 text-sm text-muted" role="status">
          {status}
        </p>
      )}
    </section>
  );
}
