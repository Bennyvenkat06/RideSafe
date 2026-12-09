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
  terminal,
  transitions,
} from "../lib/domain";
import { api, errorKey } from "../lib/client";
import { type Key } from "../lib/copy";
import { useLang } from "./language";
import { Title, DemoNote } from "./ui";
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
  const actions = (Object.keys(transitions) as Action[]).filter(
    (a) =>
      transitions[a].role === (mechanic ? "mechanic" : "rider") &&
      (transitions[a].from as readonly string[]).includes(r.status),
  );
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
          className={"pill " + (r.status === "COMPLETED" ? "green" : terminal(r.status) ? "" : "amber")}
        >
          {t(r.status)}
        </span>
      </div>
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
            <b>₹{r.quote_paise / 100}</b>
          </span>
          <span>
            {t("eta")}
            <b>
              {r.eta_minutes} {t("min")}
            </b>
          </span>
        </div>
      )}
      <p className="updated">{t("lastUpdated")} · <time dateTime={r.updated_at}>{time(r.updated_at)}</time></p>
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
            <input name="eta" inputMode="numeric" type="number" min="1" max="240" required />
          </label>
          <button disabled={busy} className="primary">
            {t("quote")}
          </button>
        </form>
      )}
      <div className="actions">
        {actions
          .filter((a) => a !== "quote")
          .map((a) => (
            <button
              disabled={busy}
              className={
                ["cancel", "decline", "reject"].includes(a)
                  ? "secondary"
                  : "primary"
              }
              key={a}
              onClick={() => {
                if (
                  !["cancel", "decline", "reject"].includes(a) ||
                  confirm(t("withdraw"))
                )
                  void act(r, a);
              }}
            >
              {t(a)}
            </button>
          ))}
      </div>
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
    function loadDesk(clear: boolean) {
      const current = ++revision.current;
      if (clear) {
        setRows(null);
        setError(null);
        setBusy(false);
        setSelected(0);
      }
      read().then(result => {
        if (current === revision.current) display(result);
      }).catch(e => {
        if (current === revision.current) setError(errorKey(e));
      });
    }
    const first = ++revision.current;
    read().then(result => {
      if (first === revision.current) display(result);
    }).catch(e => {
      if (first === revision.current) setError(errorKey(e));
    });
    const reset = () => loadDesk(true);
    const restored = (e: PageTransitionEvent) => { if (e.persisted) reset(); };
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("ridesafe-demo-reset");
      channel.current.onmessage = reset;
    }
    const storage = (e: StorageEvent) => { if (e.key === "ridesafe-demo-reset") reset(); };
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", restored);
    return () => {
      revision.current++;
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
        setRows(null);
        setError(errorKey(e));
      }
    } finally {
      if (current === revision.current) setBusy(false);
    }
  }
  async function startFresh() {
    await api("session", { fresh: true });
    setRows(null);
    if (channel.current) channel.current.postMessage("reset");
    else {
      try { localStorage.setItem("ridesafe-demo-reset", String(Date.now())); } catch { /* Storage unavailable */ }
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
              className="secondary"
              onClick={() => perform()}
              disabled={busy}
            >
              <RotateCw size={15} />
              {t(busy ? "loading" : "refresh")}
            </button>
          </div>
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
          <button
            disabled={busy}
            className="textBtn"
            onClick={() => {
              if (confirm(t("resetConfirm")))
                void perform(startFresh);
            }}
          >
            {t("newDemo")}
          </button>
        </aside>
      </div>
      <DemoNote />
    </>
  );
}
