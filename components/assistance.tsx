"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LocateFixed,
  MapPin,
  ArrowRight,
  Clock3,
  Wrench,
  ChevronLeft,
} from "lucide-react";
import { areas, type Area, type Category, type Mechanic } from "../lib/domain";
import { api, errorKey } from "../lib/client";
import type { Key } from "../lib/copy";
import { useLang } from "./language";
import { Title, DemoNote, SafetyCard, rupees } from "./ui";
export const providerKey = (name: string): Key =>
  name === "Demo Road Crew"
    ? "demoRoad"
    : name === "Demo Pit Stop"
      ? "demoPit"
      : "demoVan";
export function AssistanceDesk({ category }: { category: Category }) {
  const { t } = useLang();
  const router = useRouter();
  const [area, setArea] = useState<Area | "">("");
  const [rows, setRows] = useState<Mechanic[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [gps, setGps] = useState<Key | null>(null);
  const [error, setError] = useState<Key | null>(null);
  const locationAttempt = useRef(0);
  function locate() {
    const attempt = ++locationAttempt.current;
    setGps("gpsWait");
    if (!navigator.geolocation) {
      setGps("gpsDenied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (attempt !== locationAttempt.current) return;
        const centers: [Area, number, number][] = [
          ["KGRCET", 17.33556, 78.2893],
          ["Moinabad", 17.3274, 78.2754],
          ["Aziz Nagar", 17.3431, 78.3384],
        ];
        const distances = centers
          .map(([a, lat, lon]) => ({
            a,
            km: Math.hypot(
              (lat - coords.latitude) * 111,
              (lon - coords.longitude) * 106,
            ),
          }))
          .sort((a, b) => a.km - b.km);
        if (distances[0].km <= 8) {
          setArea(distances[0].a);
          setGps("gpsDone");
        } else setGps("gpsFar");
      },
      () => { if (attempt === locationAttempt.current) setGps("gpsDenied"); },
      { timeout: 8000, maximumAge: 60000, enableHighAccuracy: false },
    );
  }
  async function find() {
    locationAttempt.current++;
    setGps(null);
    setBusy(true);
    setError(null);
    try {
      const list = await api<Mechanic[]>("mechanics");
      setRows(
        list.filter((m) => m.area === area && m.services.includes(category)),
      );
    } catch (e) {
      setError(errorKey(e));
    } finally {
      setBusy(false);
    }
  }
  async function request(id: number) {
    setBusy(true);
    setError(null);
    try {
      await api("session", {});
      await api("requests", { mechanicId: id, category, area });
      router.push("/track");
    } catch (e) {
      setError(errorKey(e));
      setBusy(false);
    }
  }
  return (
    <>
      <Title kicker="rider" title="assistance" subtitle="areaInfo" />
      <div className="workGrid">
        <section className="panel">
          <div className="summary">
            <Wrench size={17} />
            {t(category)}
            <Link href="/">{t("otherLocation")}</Link>
          </div>
          {rows === null ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void find();
              }}
            >
              <h2>{t("selectArea")}</h2>
              <p>{t("gpsPrivacy")}</p>
              <button
                className="secondary"
                type="button"
                disabled={gps === "gpsWait" || busy}
                onClick={locate}
              >
                <LocateFixed size={17} />
                {t(gps === "gpsWait" ? "gpsWait" : "gps")}
              </button>
              {gps && gps !== "gpsWait" && <p role="status">{t(gps)}</p>}
              <label>
                {t("manual")}
                <select
                  aria-label={t("manual")}
                  required
                  value={area}
                  disabled={busy}
                  onChange={(e) => {
                    locationAttempt.current++;
                    setGps(null);
                    setArea(e.target.value as Area | "");
                  }}
                >
                  <option value="">{t("areaPlaceholder")}</option>
                  {areas.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
              <button className="primary" disabled={!area || busy}>
                {t(busy ? "loading" : "find")}
                <ArrowRight size={17} />
              </button>
            </form>
          ) : (
            <>
              <div className="row">
                <h2>{t("matches")}</h2>
                <button
                  type="button"
                  className="textBtn"
                  onClick={() => {
                    setRows(null);
                    setError(null);
                  }}
                  disabled={busy}
                >
                  <ChevronLeft size={15} />
                  {t("changeArea")}
                </button>
              </div>
              <p className="inline">
                <MapPin size={16} />
                {area}
              </p>
              <p>{t("illustrative")}</p>
              {!rows.some((m) => m.available) && (
                <div className="emptyNotice" role="status">
                  <h3>{t("noMatches")}</h3>
                  <p>{t("noMatchesText")}</p>
                  <Link className="secondary" href="/safety">
                    {t("openSafety")}
                  </Link>
                </div>
              )}
              {rows.map((m) => (
                <article className="provider" key={m.id}>
                  <div className="row">
                    <h3>{t(providerKey(m.name))}</h3>
                    <span className={"pill " + (m.available ? "green" : "")}>
                      {t(m.available ? "available" : "unavailableLabel")}
                    </span>
                  </div>
                  <p>
                    {t("supported")} · {m.services.map((c) => t(c)).join(", ")}
                  </p>
                  <div className="metrics">
                    <span>
                      {t("distance")}
                      <b>
                        {m.name === "Demo Pit Stop"
                          ? "1.5"
                          : m.name === "Demo Road Crew"
                            ? "3"
                            : "4.5"}{" "}
                        km
                      </b>
                    </span>
                    <span>
                      {t("fee")}
                      <b>{rupees(m.fee_paise)}</b>
                    </span>
                    <span>
                      {t("eta")}
                      <b>
                        <Clock3 size={15} />
                        {m.eta_minutes} {t("min")}
                      </b>
                    </span>
                  </div>
                  <button
                    type="button"
                    className={m.available ? "primary" : "secondary"}
                    disabled={busy || !m.available}
                    onClick={() => request(m.id)}
                  >
                    {t(
                      !m.available
                        ? "unavailableLabel"
                        : busy
                          ? "waiting"
                          : "request",
                    )}
                  </button>
                </article>
              ))}
            </>
          )}
          {error && (
            <p role="alert" className="alert">
              {t(error)} <Link href="/track">{t("track")}</Link>
            </p>
          )}
        </section>
        <SafetyCard />
      </div>
      <DemoNote />
    </>
  );
}
