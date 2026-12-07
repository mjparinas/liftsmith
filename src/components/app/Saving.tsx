"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { SCREEN_TITLE } from "@/components/titles";
import { track } from "@/lib/analytics";
import { useAccount } from "@/lib/auth";
import { parseBackup } from "@/lib/backup";
import { backupJson, saveFile, stamp } from "@/lib/exportData";
import { t } from "@/lib/i18n";
import { haptic } from "@/lib/juice";
import { listPhotos, photosForBackup, restorePhotos } from "@/lib/photos";
import { canPromptInstall, isIos, onInstallChange, promptInstall, storageKept, where, type Where } from "@/lib/saving";
import { setupPreview, type SetupDraft } from "@/lib/setupPreview";
import { STORE_LINKS } from "@/lib/site";
import { useApp } from "@/lib/store";
import { toast } from "@/lib/toast";

import { AccountPanel } from "./Account";
import { go } from "./router";
import { Button, InlineSwitch, Section } from "./ui";

// "Save your progress" (Melvin, 2026-11-09: "it's not clear how to save my information or register").
// These say plainly where the data lives, offer the optional account (backup and sync, Account.tsx), keep
// it from being cleared in a browser (home screen), and move it by file (backup and restore). AGENTS.md "Saving".

const subscribeWhere = (f: () => void) => {
  const mq = window.matchMedia?.("(display-mode: standalone)");
  mq?.addEventListener?.("change", f);
  return () => mq?.removeEventListener?.("change", f);
};
const useWhere = (): Where => useSyncExternalStore(subscribeWhere, where, () => "browser");

/** Where it's saved, and in a browser what can clear it. */
export function SavedWhere() {
  const w = useWhere();
  const account = useAccount((s) => s.account);
  const [kept, setKept] = useState(false);
  useEffect(() => void storageKept().then(setKept), [w]);
  return (
    <div className="space-y-2">
      <p>{w === "native" ? t("save.lead.native") : t("save.lead.web")}</p>
      {account && <p className="text-sm text-muted">{t("save.synced", { email: account.email ?? "" })}</p>}
      {w === "browser" && !account && (
        <p className="text-sm text-muted">
          {t("save.risk.web")}
          {isIos() ? ` ${t("save.risk.ios")}` : ""}
        </p>
      )}
      {w === "installed" && <p className="text-sm text-muted">{t("save.installed")}</p>}
      {w === "browser" && kept && <p className="text-sm text-muted">{t("save.kept")}</p>}
    </div>
  );
}

/** Add to home screen: the browser's own sheet where there is one, otherwise the steps. Browser only. */
export function InstallHelp() {
  const w = useWhere();
  const can = useSyncExternalStore(onInstallChange, canPromptInstall, () => false);
  if (w !== "browser") return null;
  const stores = (STORE_LINKS.googlePlay || STORE_LINKS.appStore) && (
    <p className="mt-2 text-sm text-muted">
      {t("save.app")}{" "}
      {STORE_LINKS.googlePlay && (
        <a className="text-accent underline" href={STORE_LINKS.googlePlay}>
          {t("save.getAndroid")}
        </a>
      )}
      {STORE_LINKS.googlePlay && STORE_LINKS.appStore && " · "}
      {STORE_LINKS.appStore && (
        <a className="text-accent underline" href={STORE_LINKS.appStore}>
          {t("save.getIos")}
        </a>
      )}
    </p>
  );
  return (
    <div className="mt-3">
      {can ? (
        <Button
          kind="ghost"
          className="w-full"
          onClick={() => void promptInstall().then((ok) => track("feature", { name: "install", detail: ok ? "accepted" : "dismissed" }))}
        >
          {t("save.install")}
        </Button>
      ) : (
        <p className="card p-4 text-sm">{isIos() ? t("save.install.ios") : t("save.install.other")}</p>
      )}
      {stores}
    </div>
  );
}

/** The setup wizard's last step before the Pro offer: payoff preview, then optional backup. */
export function SaveStep({ draft }: { draft?: SetupDraft }) {
  const account = useAccount((s) => s.account);
  const [installOpen, setInstallOpen] = useState(false);
  const preview = draft ? setupPreview(draft) : null;
  return (
    <>
      <h1 className={SCREEN_TITLE}>{t("setup.preview.title")}</h1>
      {preview && (
        <div className="card card-tint mt-6 p-4" style={{ ["--tint" as string]: "var(--color-accent)" }}>
          <p className="font-semibold">{preview.line}</p>
          <p className="mt-1 text-sm text-muted">{preview.summary}</p>
          <p className="mt-3 text-sm text-muted">{t("setup.preview.reassure")}</p>
        </div>
      )}
      <div className="mt-6">
        <p className="font-semibold">{t("save.benefit")}</p>
        <p className="mt-1 text-sm text-muted">{t("save.local.calm")}</p>
      </div>
      {!account && (
        <div className="mt-4">
          <p className="mb-3 text-sm font-semibold">{t("save.backupOptional")}</p>
          <p className="mb-3 text-sm text-muted">{t("save.accounts")}</p>
          <AccountPanel />
        </div>
      )}
      {account && <p className="mt-4 text-sm text-muted">{t("save.synced", { email: account.email ?? "" })}</p>}
      <button
        type="button"
        className="press mt-4 min-h-11 text-sm font-semibold text-accent"
        aria-expanded={installOpen}
        onClick={() => setInstallOpen(!installOpen)}
      >
        {t("save.install.link")}
      </button>
      {installOpen && <InstallHelp />}
      <p className="mt-4 text-sm text-muted">{t("save.later")}</p>
    </>
  );
}

/** Settings › Saving and backup: where it lives, the home screen, a backup file and restoring one. */
export function SavingSettings() {
  const { profile, gyms, events, restoreBackup } = useApp();
  const account = useAccount((s) => s.account);
  const input = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);
  // Progress photos never sync (photos.ts); the backup file is how they move to a new phone, when the lifter
  // switches them in. Off by default, because a file with body photos in it shouldn't be made by accident.
  const [photoCount, setPhotoCount] = useState(0);
  const [withPhotos, setWithPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(
    () =>
      void listPhotos().then(
        (p) => setPhotoCount(p.length),
        () => setPhotoCount(0),
      ),
    [],
  );
  const save = async () => {
    track("feature", { name: "backup", detail: withPhotos ? `${where()}-photos` : where() });
    setSaving(true);
    try {
      const photos = withPhotos && photoCount ? await photosForBackup() : undefined;
      const name = `liftsmith-backup-${stamp()}.json`;
      await saveFile(name, "application/json", backupJson(profile, gyms, events, Date.now(), photos));
      haptic("success");
      toast(t("dls.save.done", { name }), { ms: 4000 });
    } catch {
      haptic("error");
    } finally {
      setSaving(false);
    }
  };
  const pick = async (f: File | undefined) => {
    if (!f) return;
    const b = parseBackup(await f.text());
    if (!b) {
      haptic("error");
      return setNote(t("save.bad"));
    }
    const added = restoreBackup(b);
    const photos = await restorePhotos(b.photos).catch(() => 0);
    if (photos) setPhotoCount((n) => n + photos);
    haptic("success");
    track("feature", { name: "restore", detail: added || photos ? "added" : "none" });
    setNote(
      [
        added || !photos ? (added ? t("save.restored") : t("save.restored.none")) : null,
        photos ? t("save.restored.photos", { count: photos }) : null,
      ]
        .filter(Boolean)
        .join(" "),
    );
  };
  return (
    <div id="saving">
      <Section title={t("save.settings")}>
        <SavedWhere />
        <InstallHelp />
        <p className="mt-3 text-sm text-muted">{t("save.move")}</p>
        {photoCount > 0 && (
          <InlineSwitch
            className="mt-3"
            label={t("save.photos", { count: photoCount })}
            hint={t("save.photos.hint")}
            on={withPhotos}
            onChange={setWithPhotos}
          />
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button kind="ghost" disabled={saving} onClick={() => void save()}>
            {saving ? t("save.backup.saving") : t("save.backup")}
          </Button>
          <Button kind="ghost" onClick={() => input.current?.click()}>
            {t("save.restore")}
          </Button>
        </div>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          aria-label={t("save.restore.file")}
          tabIndex={-1}
          onChange={(e) => {
            void pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {note && (
          <p className="mt-2 text-sm text-muted" role="status">
            {note}
          </p>
        )}
        {!account && (
          <>
            <p className="mt-3 text-xs text-faint">{t("save.accounts")}</p>
            <Button kind="ghost" className="mt-2 w-full" onClick={() => go("account")}>
              {t("save.signIn")}
            </Button>
          </>
        )}
      </Section>
    </div>
  );
}

const NUDGE_KEY = "liftsmith.saveNudge";
const noSubscribe = () => () => {};
function nudgeHidden() {
  try {
    return localStorage.getItem(NUDGE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Today, in a browser tab only, once there's a workout worth keeping: one line and one way to keep it. */
export function SaveNudge() {
  const w = useWhere();
  const { events } = useApp();
  const stored = useSyncExternalStore(noSubscribe, nudgeHidden, () => true);
  const [dismissed, setDismissed] = useState(false);
  const signedIn = useAccount((s) => !!s.account);
  const hidden = stored || dismissed || signedIn;
  if (w !== "browser" || hidden || !events.some((e) => e.type === "sessionEnd")) return null;
  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(NUDGE_KEY, "1");
    } catch {}
  };
  return (
    <div className="card mt-4 p-4" role="note">
      <p className="font-semibold">{t("save.nudge.title")}</p>
      <p className="mt-1 text-sm text-muted">{t("save.nudge.body")}</p>
      <div className="mt-3 flex gap-2">
        <Button kind="ghost" className="flex-1" onClick={() => go("settings", "saving")}>
          {t("save.nudge.go")}
        </Button>
        <Button kind="quiet" onClick={dismiss}>
          {t("save.nudge.dismiss")}
        </Button>
      </div>
    </div>
  );
}
