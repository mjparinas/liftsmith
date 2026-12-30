"use client";

import { useEffect, useState } from "react";

import { SECTION_LABEL } from "@/components/titles";
import { track } from "@/lib/analytics";
import { useAccount } from "@/lib/auth";
import { missingChangePlates, PRESETS, switchGymUnit, type GymPreset } from "@/lib/defaults";
import { DEFAULT_RADIUS_M, locate, roundPlace } from "@/lib/geo";
import { listGym, myListings, pickListing, pickPlace, placeKit, unlistGym, type ListError } from "@/lib/gymDirectory";
import { barName, gymName } from "@/lib/gymNames";
import { encodeGym, gymCodeFromLink, gymUrl, kitOf } from "@/lib/gymShare";
import { t } from "@/lib/i18n";
import { withInvite } from "@/lib/inviteLink";
import { haptic } from "@/lib/juice";
import { loadBar, plateStyle, withBumpers } from "@/lib/plates";
import { copyText, shareUrl } from "@/lib/shareLinks";
import { useApp } from "@/lib/store";
import { EQUIPMENT_GROUPS, EQUIPMENT_LABEL, type Gym as GymT } from "@/lib/types";
import { fmtNum } from "@/lib/units";

import { BuyNext } from "./BuyNext";
import { GymProblems } from "./GymExtras";
import { GymWeights } from "./GymWeights";
import { NearbyGyms } from "./NearbyGyms";
import { PlateBar } from "./Plates";
import { go, goBack } from "./router";
import { Bump, BumpField, Button, Chip, InlineSwitch, ScreenHeader, Section, Sheet, SwitchRow } from "./ui";
import { useShareInvite } from "./useShareInvite";

export function Gym() {
  const { gyms, profile, setProfile, saveGym, addGym, removeGym } = useApp();
  const [adding, setAdding] = useState(false);
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const [testText, setTestText] = useState("100");
  const testKg = Number(testText) || 0;
  const [barDrafts, setBarDrafts] = useState<Record<string, string>>({});
  const [newPlate, setNewPlate] = useState("");
  const [placeNote, setPlaceNote] = useState<string | null>(null);
  if (!gym) return null;
  const update = (patch: Partial<GymT>) => saveGym({ ...gym, ...patch });
  const addPlatePair = (weight: number) => {
    const w = Math.round(weight * 100) / 100;
    if (!(w > 0) || gym.plates.some((p) => Math.abs(p.weight - w) < 1e-9)) return;
    update({ plates: [...gym.plates, { weight: w, count: 2 }].sort((a, b) => b.weight - a.weight) });
    track("feature", { name: "gym_plate_add", detail: `${w}${gym.unit}` });
  };
  const missingPlates = missingChangePlates(gym.unit, gym.plates);

  return (
    <div className="pb-2">
      <ScreenHeader title={t("gym.title")} back={{ label: t("gym.back"), onClick: goBack }} />
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {gyms.map((g) => (
          <Chip key={g.id} active={g.id === gym.id} onClick={() => setProfile({ activeGymId: g.id })}>
            {gymName(g.name)}
          </Chip>
        ))}
        <Chip onClick={() => setAdding(true)}>{t("gym.add")}</Chip>
      </div>

      <Section title={t("gym.name")}>
        <input
          value={gym.name}
          onChange={(e) => update({ name: e.target.value })}
          className="card w-full px-4 py-3"
          aria-label={t("gym.nameLabel")}
        />
      </Section>

      <Section title={t("gym.unit")}>
        <div className="flex flex-wrap gap-2">
          {(["kg", "lb"] as const).map((u) => (
            <Chip key={u} active={gym.unit === u} onClick={() => saveGym(switchGymUnit(gym, u))}>
              {t(u === "kg" ? "gym.unit.kg" : "gym.unit.lb")}
            </Chip>
          ))}
        </div>
        <p className="mt-2 text-xs text-faint">{t(gym.unit === "kg" ? "gym.unit.noteLb" : "gym.unit.noteKg")}</p>
      </Section>

      <Section title={t("gym.place")}>
        {gym.place ? (
          <div className="card flex items-center justify-between gap-3 p-4">
            <p className="text-sm text-muted">{t("gym.place.on", { name: gymName(gym.name) })}</p>
            <Button kind="quiet" onClick={() => update({ place: undefined })}>
              {t("gym.place.off")}
            </Button>
          </div>
        ) : (
          <>
            <Button
              kind="ghost"
              className="w-full"
              onClick={async () => {
                setPlaceNote(null);
                const fix = await locate();
                if (!fix) return setPlaceNote(t("gym.place.denied"));
                update({ place: { lat: roundPlace(fix.lat), lon: roundPlace(fix.lon), radiusM: DEFAULT_RADIUS_M } });
                setPlaceNote(null);
              }}
            >
              {t("gym.place.use")}
            </Button>
            <p className="mt-2 text-xs text-faint">{t("gym.place.note")}</p>
          </>
        )}
        {placeNote && <p className="mt-2 text-sm text-warn">{placeNote}</p>}
      </Section>

      <Section title={t("gym.equipment")}>
        <div className="card space-y-4 p-4">
          {EQUIPMENT_GROUPS.map((grp) => (
            <div key={grp.title}>
              <p className={`mb-2 ${SECTION_LABEL}`}>{grp.title}</p>
              <div className="flex flex-wrap gap-2">
                {grp.items.map((e) => {
                  const on = gym.equipment.includes(e);
                  return (
                    <Chip
                      key={e}
                      active={on}
                      onClick={() => update({ equipment: on ? gym.equipment.filter((x) => x !== e) : [...gym.equipment, e] })}
                    >
                      {EQUIPMENT_LABEL[e]}
                    </Chip>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="text-sm text-muted">{t("gym.bodyweight")}</p>
        </div>
      </Section>

      <Section title={t("gym.plates", { unit: gym.unit })}>
        <div className="card p-4">
          <ul className="space-y-2">
            {gym.plates.map((p, i) => {
              const st = plateStyle(p.weight, gym.unit, gym.bumper);
              return (
                <li key={p.weight} className="flex items-center gap-3">
                  <span
                    className="grid h-9 w-9 place-items-center rounded-lg text-xs font-bold"
                    style={{ background: st.fill, color: st.text, boxShadow: "inset 0 0 0 1px var(--plate-edge)" }}
                  >
                    {fmtNum(p.weight)}
                  </span>
                  <span className="flex-1 text-sm text-muted">
                    {fmtNum(p.weight)} {gym.unit}
                  </span>
                  <Bump
                    dir={-1}
                    size="sm"
                    aria={t("gym.plates.fewer", { weight: fmtNum(p.weight) })}
                    onStep={() => {
                      if (p.count <= 0) return false;
                      update({ plates: gym.plates.map((x, j) => (j === i ? { ...x, count: Math.max(0, x.count - 2) } : x)) });
                      return true;
                    }}
                  />
                  <span className="num w-10 text-center font-semibold">{fmtNum(p.count)}</span>
                  <Bump
                    dir={1}
                    size="sm"
                    aria={t("gym.plates.more", { weight: fmtNum(p.weight) })}
                    onStep={() => {
                      update({ plates: gym.plates.map((x, j) => (j === i ? { ...x, count: x.count + 2 } : x)) });
                    }}
                  />
                </li>
              );
            })}
          </ul>
          <div className="mt-4 space-y-3 border-t border-line pt-4">
            <p className="text-sm font-semibold">{t("gym.plates.add")}</p>
            {missingPlates.length > 0 && (
              <div>
                <p className="mb-2 text-xs uppercase tracking-wider text-faint">{t("gym.plates.suggest")}</p>
                <div className="flex flex-wrap gap-2">
                  {missingPlates.map((w) => (
                    <Chip key={w} onClick={() => addPlatePair(w)}>
                      <span className="num">
                        {fmtNum(w)} {gym.unit}
                      </span>
                    </Chip>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <BumpField
                label={t("gym.plates.addLabel")}
                value={newPlate}
                onChange={setNewPlate}
                step={0.25}
                start={gym.unit === "lb" ? 1.25 : 0.5}
                min={0.25}
                max={gym.unit === "lb" ? 100 : 50}
                className="w-44 max-w-full"
              />
              <Button
                kind="ghost"
                disabled={!(Number(newPlate) > 0) || gym.plates.some((p) => Math.abs(p.weight - Number(newPlate)) < 1e-9)}
                onClick={() => {
                  addPlatePair(Number(newPlate));
                  setNewPlate("");
                }}
              >
                {t("gym.plates.addGo")}
              </Button>
            </div>
            <p className="text-xs text-faint">{t("gym.plates.addHint")}</p>
          </div>
          <InlineSwitch
            className="mt-4 border-t border-line pt-4"
            label={t("gym.bumper")}
            hint={t("gym.bumper.hint")}
            on={!!gym.bumper}
            onChange={(v) => {
              update({ bumper: v });
              track("feature", { name: "gym_bumper", detail: v ? "on" : "off" });
            }}
          />
          <div className="mt-4 border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
              <span className="text-muted">{t("gym.try")}</span>
              <BumpField
                label={t("gym.tryLabel")}
                value={testText}
                onChange={setTestText}
                step={gym.unit === "lb" ? 5 : 2.5}
                start={testKg}
                max={1000}
                className="w-44 max-w-full"
              />
            </div>
            <PlateBar
              loading={withBumpers(loadBar(testKg, gym.bars[0]?.weight ?? 20, gym.plates), gym.bumper)}
              bar={gym.bars[0]?.weight ?? 20}
              unit={gym.unit}
            />
          </div>
        </div>
      </Section>

      <Section title={t("gym.bars")}>
        <ul className="card divide-y divide-line">
          {gym.bars.map((b, i) => {
            const draftKey = `${gym.id}:${gym.unit}:${b.id}`;
            const barValue = barDrafts[draftKey] ?? String(b.weight);
            return (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
                <span>{barName(b)}</span>
                <BumpField
                  label={t("gym.barWeight", { name: barName(b) })}
                  value={barValue}
                  onChange={(v) => {
                    setBarDrafts((d) => ({ ...d, [draftKey]: v }));
                    const n = Number(v);
                    if (v === "" || Number.isFinite(n)) {
                      update({ bars: gym.bars.map((x, j) => (j === i ? { ...x, weight: v === "" ? 0 : n } : x)) });
                    }
                  }}
                  step={gym.unit === "lb" ? 1 : 0.5}
                  start={b.weight}
                  max={100}
                  className="w-44 max-w-full"
                />
              </li>
            );
          })}
        </ul>
      </Section>

      <GymWeights gym={gym} kind="dumbbells" onChange={(dumbbells) => update({ dumbbells })} />
      <GymWeights gym={gym} kind="kettlebells" onChange={(kettlebells) => update({ kettlebells })} />

      <BuyNext gym={gym} />

      <GymProblems key={gym.id} gym={gym} />

      {gym.placeId && (
        <button
          type="button"
          className="press card mt-6 flex min-h-11 w-full items-center justify-between px-4 py-3 text-left text-sm"
          onClick={() => go("gymplace", gym.placeId)}
        >
          <span>{t("gym.place.page")}</span>
          <span aria-hidden className="text-muted">
            ›
          </span>
        </button>
      )}

      <ShareGym gym={gym} />

      {gyms.length > 1 && (
        <Button kind="danger" className="mt-6 w-full" onClick={() => removeGym(gym.id)}>
          {t("gym.remove")}
        </Button>
      )}

      <Sheet open={adding} onClose={() => setAdding(false)} title={t("gym.addTitle")}>
        <div className="grid grid-cols-2 gap-3">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="press card p-4 text-left"
              onClick={() => {
                const id = addGym(p.id as GymPreset);
                setProfile({ activeGymId: id });
                setAdding(false);
              }}
            >
              <div className="font-semibold">{t(`gym.kind.${p.id}`)}</div>
              <div className="text-sm text-muted">{t(`gym.kind.${p.id}.blurb`)}</div>
            </button>
          ))}
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <p className={`mb-2 ${SECTION_LABEL}`}>{t("gym.near.title")}</p>
          <NearbyGyms
            onPick={(l) => {
              pickListing(l);
              setAdding(false);
              go("gymlink", l.code);
            }}
            onPickPlace={(p) => {
              const code = encodeGym(placeKit(p, profile.unit).kit);
              pickPlace(p, code);
              setAdding(false);
              go("gymlink", code);
            }}
            onAdd={() => {
              setAdding(false);
              go("gymadd");
            }}
          />
        </div>
        <PasteGym onOpen={() => setAdding(false)} />
      </Sheet>
    </div>
  );
}

/** "Share this gym": a link to the gym's equipment and weights, never where it is or machine settings. */
function ShareGym({ gym }: { gym: GymT }) {
  const [note, setNote] = useState<string | null>(null);
  const invite = useShareInvite();
  const share = async () => {
    haptic("tap");
    const url = withInvite(gymUrl(encodeGym(kitOf(gym))), await invite.get());
    track("feature", { name: "gym_share", detail: "share" });
    if (await shareUrl(url, t("gym.shareTitle", { name: gym.name }))) return;
    setNote((await copyText(url)) ? t("gym.copied") : null);
  };
  return (
    <Section title={t("gym.shareSection")}>
      <Button kind="ghost" icon="share" className="w-full" onClick={share}>
        {t("gym.share")}
      </Button>
      <p className="mt-1 text-xs text-faint" role="status">
        {note ?? t("gym.shareHint")}
      </p>
      <ListGym gym={gym} />
    </Section>
  );
}

const LIST_ERRORS: Record<ListError, Parameters<typeof t>[0]> = {
  signedOut: "gym.list.signIn",
  location: "gym.list.location",
  offline: "gym.near.offline",
  slow: "gym.list.slow",
  full: "gym.list.full",
  link: "gym.list.link",
  words: "gym.list.words",
  empty: "gym.list.empty",
  failed: "gym.near.failed",
};

/** "List this gym": others nearby can find it and add its setup (gymDirectory.ts). Needs an account. */
function ListGym({ gym }: { gym: GymT }) {
  const account = useAccount((s) => s.account);
  const [listed, setListed] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    if (!account) return;
    let live = true;
    void myListings().then((l) => live && setListed(!!l?.some((x) => x.localId === gym.id)));
    return () => {
      live = false;
    };
  }, [account, gym.id]);
  if (!account)
    return (
      <div className="mt-4 rounded-2xl border border-line p-3 text-sm">
        <p className="text-muted">{t("gym.list.signIn")}</p>
        <Button kind="quiet" className="mt-2" onClick={() => go("account")}>
          {t("gym.list.signInGo")}
        </Button>
      </div>
    );
  const set = async (on: boolean) => {
    setBusy(true);
    setNote(null);
    if (on) {
      const r = await listGym(gym);
      if ("error" in r) setNote(t(LIST_ERRORS[r.error]));
      else {
        setListed(true);
        track("feature", { name: "gym_list", detail: "on" });
      }
    } else if (await unlistGym(gym.id)) setListed(false);
    else setNote(t("gym.near.failed"));
    setBusy(false);
  };
  return (
    <div className="mt-4">
      <SwitchRow
        label={t("gym.list.label")}
        hint={listed ? t("gym.list.on") : t("gym.list.hint")}
        on={!!listed}
        onChange={(v) => !busy && listed !== null && void set(v)}
      />
      {note && (
        <p className="mt-2 text-sm text-warn" role="alert">
          {note}
        </p>
      )}
    </div>
  );
}

/** "Add from a link": a gym link someone sent, for when it opened somewhere else. */
function PasteGym({ onOpen }: { onOpen: () => void }) {
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const open = () => {
    const code = gymCodeFromLink(text);
    if (!code) return setBad(true);
    onOpen();
    go("gymlink", code);
  };
  return (
    <div className="mt-5 border-t border-line pt-4">
      <label htmlFor="gym-paste" className="text-sm text-muted">
        {t("gym.paste")}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="gym-paste"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setBad(false);
          }}
          className="card min-w-0 flex-1 px-3 py-2"
          inputMode="url"
          autoComplete="off"
        />
        <Button kind="ghost" onClick={open} disabled={!text.trim()}>
          {t("gym.pasteOpen")}
        </Button>
      </div>
      {bad && (
        <p className="mt-2 text-sm text-warn" role="alert">
          {t("gym.pasteBad")}
        </p>
      )}
    </div>
  );
}
