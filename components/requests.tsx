"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  History,
  Route,
  RotateCw,
  ArrowRight,
  MapPin,
  Wrench,
} from "lucide-react";
import {
  type Assistance,
  type Action,
  type Mechanic,
  flow,
  terminal,
  transitions,
} from "../lib/domain";
import { api, errorKey } from "../lib/client";
import { type Key } from "../lib/copy";
import { useLang } from "./language";
import { Title, DemoNote, rupees } from "./ui";
import { providerKey } from "./assistance";

function Card({
  r,
  mechanic,
  act,
  busy,
}: {
  r: Assistance;
  mechanic: boolean;
  busy: boolean;
  act: (
    r: Assistance,
    action: Action,
    amount?: number,
    eta?: number,
  ) => Promise<void>;
}) {
  const { t, telugu } = useLang();
  const [confirming, setConfirming] = useState<Action | null>(null);
  const actions = (Object.keys(transitions) as Action[]).filter(
    (a) =>
      transitions[a].role === (mechanic ? "mechanic" : "rider") &&
      (transitions[a].from as readonly string[]).includes(r.status),
  );
  const activeConfirm =
    confirming && actions.includes(confirming) ? confirming : null;
  const stageIndex = flow.indexOf(r.status as (typeof flow)[number]);
  const time = (s: string) =>
    new Date(s).toLocaleString(telugu ? "te-IN" : "en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  return (
    <article className="requestCard">
      <div className="row">
        <small>
          {t("requestId")} · {r.id.slice(0, 8)}
        </small>
        <span
          className={
            "pill " +
            (r.status === "COMPLETED"
              ? "green"
              : terminal(r.status)
                ? ""
                : "amber")
          }
        >
          {t(r.status)}
        </span>
      </div>
      {stageIndex >= 0 && (
        <div
          className="stageWrap"
          role="progressbar"
          aria-label={t("stepProgress")}
          aria-valuemin={1}
          aria-valuemax={flow.length}
          aria-valuenow={stageIndex + 1}
          aria-valuetext={t(r.status)}
        >
          <div className="steps" aria-hidden="true">
            {flow.map((step, i) => (
              <span
                key={step}
                className={
                  i < stageIndex
                    ? "stepDone"
                    : i === stageIndex
                      ? r.status === "COMPLETED"
                        ? "stepDone"
                        : "stepNow"
                      : ""
                }
              />
            ))}
          </div>
          <span className="stageCount">
            {stageIndex + 1}/{flow.length}
          </span>
        </div>
      )}
      <h3>{t(r.category)}</h3>
      <p className="inline">
        <Wrench size={15} />
        {t(providerKey(r.name))}
        <MapPin size={15} />
        {r.area}
      </p>
      {r.quote_paise !== null && (
        <div className="metrics">
          <span>
            {t("quoteLabel")}
            <b>{rupees(r.quote_paise)}</b>
          </span>
          <span>
            {t("eta")}
            <b>
              {r.eta_minutes} {t("min")}
            </b>
          </span>
        </div>
      )}
      <p className="updated">
        {t("lastUpdated")} · <time dateTime={r.updated_at}>{time(r.updated_at)}</time>
      </p>
      <details>
        <summary>
          <History size={15} />
          {t("timeline")}
        </summary>
        <ol>
          {r.events.map((event) => (
            <li key={event.status}>
              <strong>{t(event.status)}</strong>
              <time dateTime={event.time}>{time(event.time)}</time>
            </li>
          ))}
        </ol>
      </details>
      {actions.includes("quote") && (
        <form
          className="quoteForm"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setConfirming(null);
            void act(
              r,
              "quote",
              Math.round(Number(f.get("amount")) * 100),
              Number(f.get("eta")),
            );
          }}
        >
          <label>
            {t("price")}
            <input
              name="amount"
              type="number"
              inputMode="decimal"
              min="1"
              max="10000"
              step="0.01"
              required
            />
          </label>
          <label>
            {t("arrival")}
            <input
              name="eta"
              inputMode="numeric"
              type="number"
              min="1"
              max="240"
              required
            />
          </label>
          <button type="submit" disabled={busy} className="primary">
            {t("quote")}
          </button>
        </form>
      )}
      {activeConfirm ? (
        <div className="confirmBar" role="group" aria-label={t("withdraw")}>
          <span>
            {t(activeConfirm)} · {t("withdraw")}
          </span>
          <div className="confirmBtns">
            <button
              type="button"
              disabled={busy}
              className="primary"
              onClick={() => {
                const action = activeConfirm;
                setConfirming(null);
                void act(r, action);
              }}
            >
              {t("confirmAction")}
            </button>
            <button
              type="button"
              disabled={busy}
              className="secondary"
              onClick={() => setConfirming(null)}
            >
              {t("keepAction")}
            </button>
          </div>
        </div>
      ) : (
        <div className="actions">
          {actions
            .filter((a) => a !== "quote")
            .map((a) => (
              <button
                type="button"
                disabled={busy}
                className={
                  ["cancel", "decline", "reject"].includes(a)
                    ? "secondary"
                    : "primary"
                }
                key={a}
                onClick={() => {
                  if (["cancel", "decline", "reject"].includes(a)) {
                    setConfirming(a);
                  } else {
                    void act(r, a);
                  }
                }}
              >
                {t(a)}
              </button>
            ))}
        </div>
      )}
    </article>
  );
}
export function RequestsDesk({ mechanic = false }: { mechanic?: boolean }) {
  const { t } = useLang();
  const [rows, setRows] = useState<Assistance[] | null>(null);
  const [providers, setProviders] = useState<Mechanic[]>([]);
  const [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const [notice, setNotice] = useState<Key | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const read = useCallback(
    () =>
      Promise.all([
        api<Assistance[]>("requests"),
        mechanic
          ? api<Mechanic[]>("mechanics")
          : Promise.resolve<Mechanic[]>([]),
      ]),
    [mechanic],
  );
  const display = useCallback(([r, m]: [Assistance[], Mechanic[]]) => {
    setRows(r);
    setProviders(m);
    setSelected((old) => old || r[0]?.mechanic_id || m[0]?.id || 0);
  }, []);
  // A late response for a previous cookie must never repopulate a reset desk.
  const revision = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    let active = true;
    function loadDesk(clear: boolean) {
      const current = ++revision.current;
      if (clear) {
        setRows(null);
        setError(null);
        setNotice(null);
        setConfirmReset(false);
        setBusy(false);
        setSelected(0);
      }
      read()
        .then((result) => {
          if (active && current === revision.current) display(result);
        })
        .catch((e) => {
          if (active && current === revision.current) setError(errorKey(e));
        });
    }
    loadDesk(false);
    const reset = () => loadDesk(true);
    const restored = (e: PageTransitionEvent) => {
      if (e.persisted) reset();
    };
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("ridesafe-demo-reset");
      channel.current.onmessage = reset;
    }
    const storage = (e: StorageEvent) => {
      if (e.key === "ridesafe-demo-reset") reset();
    };
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", restored);
    return () => {
      active = false;
      channel.current?.close();
      channel.current = null;
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", restored);
    };
  }, [read, display]);
  async function perform(fn?: () => Promise<unknown>) {
    const current = ++revision.current;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (fn) {
        await fn();
        const updated = await api<Assistance[]>("requests");
        if (current === revision.current) setRows(updated);
      } else {
        const result = await read();
        if (current === revision.current) display(result);
      }
    } catch (e) {
      if (current === revision.current) {
        setError(errorKey(e));
      }
    } finally {
      if (current === revision.current) setBusy(false);
    }
  }
  async function startFresh() {
    await api("session", { fresh: true });
    setRows(null);
    setConfirmReset(false);
    setNotice("newDone");
    if (channel.current) channel.current.postMessage("reset");
    else {
      try {
        localStorage.setItem(
          "ridesafe-demo-reset",
          crypto.randomUUID?.() ?? String(Date.now()),
        );
      } catch {
        /* Storage unavailable */
      }
    }
  }
  async function act(
    r: Assistance,
    a: Action,
    quotePaise?: number,
    eta?: number,
  ) {
    await perform(() =>
      api("action", {
        id: r.id,
        action: a,
        mechanicId: mechanic ? selected : undefined,
        quotePaise,
        eta,
      }),
    );
  }
  const otherOpen = mechanic
    ? providers
        .map((p) => ({
          provider: p,
          count: (rows ?? []).filter(
            (r) =>
              r.mechanic_id === p.id &&
              p.id !== selected &&
              !terminal(r.status),
          ).length,
        }))
        .filter((x) => x.count > 0)
    : [];
  const subset = (rows ?? []).filter(
    (r) => !mechanic || r.mechanic_id === selected,
  );
  const groups: { title: Key; items: Assistance[] }[] = mechanic
    ? [
        {
          title: "incoming",
          items: subset.filter((r) => r.status === "REQUESTED"),
        },
        {
          title: "pending",
          items: subset.filter((r) => r.status === "QUOTED"),
        },
        {
          title: "inProgress",
          items: subset.filter((r) =>
            ["APPROVED", "EN_ROUTE", "ARRIVED"].includes(r.status),
          ),
        },
        { title: "closed", items: subset.filter((r) => terminal(r.status)) },
      ]
    : [
        { title: "active", items: subset.filter((r) => !terminal(r.status)) },
        { title: "history", items: subset.filter((r) => terminal(r.status)) },
      ];
  return (
    <>
      <Title
        kicker={mechanic ? "role" : "rider"}
        title={mechanic ? "mechanic" : "requests"}
        subtitle={mechanic ? "mechanicIntro" : "trackIntro"}
      />
      <div className="workGrid">
        <section className="panel">
          <div className="toolbar">
            {mechanic && (
              <label>
                {t("identity")}
                <select
                  value={selected}
                  onChange={(e) => setSelected(Number(e.target.value))}
                  disabled={busy || !providers.length}
                  aria-label={t("identity")}
                >
                  {providers.map((m) => (
                    <option value={m.id} key={m.id}>
                      {m.area} · {t(providerKey(m.name))}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              className="secondary"
              onClick={() => perform()}
              disabled={busy}
            >
              <RotateCw size={15} />
              {t(busy ? "loading" : "refresh")}
            </button>
          </div>
          {otherOpen.length > 0 && (
            <div className="switchHint" role="status">
              <span>{t("otherMechanicNotice")}</span>
              <div className="switchBtns">
                {otherOpen.map(({ provider, count }) => (
                  <button
                    key={provider.id}
                    type="button"
                    className="secondary"
                    onClick={() => setSelected(provider.id)}
                  >
                    {provider.area} · {t(providerKey(provider.name))} ({count})
                  </button>
                ))}
              </div>
            </div>
          )}
          {notice && (
            <p className="notice" role="status">
              {t(notice)}
            </p>
          )}
          {error && (
            <p className="alert" role="alert">
              {t(error)}
            </p>
          )}
          {rows === null && !error && <p role="status">{t("loading")}</p>}
          {rows !== null && !rows.length && !mechanic ? (
            <div className="empty">
              <Route size={36} />
              <h2>{t("empty")}</h2>
              <p>{t("emptyText")}</p>
              <Link className="primary" href="/">
                {t("start")}
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            rows !== null &&
            groups.map((g) => (
              <section className="group" key={g.title}>
                <h2>
                  {t(g.title)} <span>{g.items.length}</span>
                </h2>
                {g.items.length ? (
                  g.items.map((r) => (
                    <Card
                      key={r.id}
                      r={r}
                      mechanic={mechanic}
                      act={act}
                      busy={busy}
                    />
                  ))
                ) : (
                  <p>{t("none")}</p>
                )}
              </section>
            ))
          )}
        </section>
        <aside className="panel roleBox">
          <div className="iconTile">
            <Wrench size={22} />
          </div>
          <h3>{t("role")}</h3>
          <p>{t("roleHint")}</p>
          <Link className="secondary" href={mechanic ? "/track" : "/mechanic"}>
            {t(mechanic ? "track" : "mechanicLink")}
            <ArrowRight size={15} />
          </Link>
          <hr />
          {confirmReset ? (
            <div
              className="confirmBar"
              role="group"
              aria-label={t("resetConfirm")}
            >
              <span>{t("resetConfirm")}</span>
              <div className="confirmBtns">
                <button
                  type="button"
                  disabled={busy}
                  className="primary"
                  onClick={() => void perform(startFresh)}
                >
                  {t("confirmAction")}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="secondary"
                  onClick={() => setConfirmReset(false)}
                >
                  {t("keepAction")}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              className="textBtn"
              onClick={() => setConfirmReset(true)}
            >
              {t("newDemo")}
            </button>
          )}
        </aside>
      </div>
      <DemoNote />
    </>
  );
}
