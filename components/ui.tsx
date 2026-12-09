"use client";
import Link from "next/link";
import { Network } from "./network";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  Wrench,
  ArrowUpRight,
  House,
  Route,
  BookOpen,
  Info,
  Navigation,
  Phone,
  MapPin,
  Disc3,
  KeyRound,
  BatteryCharging,
  Fuel,
  Truck,
  ChevronRight,
} from "lucide-react";
import { useLang } from "./language";
import type { Category } from "../lib/domain";
import type { Key } from "../lib/copy";
export function rupees(paise: number) {
  return paise % 100 === 0
    ? `₹${paise / 100}`
    : `₹${(paise / 100).toFixed(2)}`;
}
export const symbols = {
  puncture: Disc3,
  starting: KeyRound,
  battery: BatteryCharging,
  fuel: Fuel,
  mechanical: Wrench,
  towing: Truck,
};
const links = [
  ["/", "rider", House],
  ["/track", "track", Route],
  ["/safety", "safety", ShieldCheck],
  ["/about", "about", Info],
] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t, toggle } = useLang();
  return (
    <>
      <a className="skipLink" href="#main-content">{t("skip")}</a>
      <header>
        <div className="wrap top">
          <Link className="brand" href="/" aria-label="RideSafe">
            <Brand />
            Ride<span>Safe</span>
          </Link>
          <nav aria-label={t("menu")}>
            {links.map(([url, key, Icon]) => (
              <Link
                key={url}
                aria-current={
                  path === url || (url === "/" && path === "/assistance")
                    ? "page"
                    : undefined
                }
                href={url}
              >
                <Icon size={16} />
                {t(key)}
              </Link>
            ))}
          </nav>
          <div className="headActions">
            {path !== "/about" && (
              <button type="button" className="language" onClick={toggle}>
                {t("language")}
              </button>
            )}
            <Link
              className={"deskButton " + (path === "/mechanic" ? "deskOn" : "")}
              aria-current={path === "/mechanic" ? "page" : undefined}
              href="/mechanic"
            >
              <Wrench size={16} />
              {t("mechanic")}
            </Link>
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="wrap">
        <Network />
        {children}
      </main>
      <footer>
        <div className="wrap">
          <span>{t("team")}</span>
          <span>{t("college")}</span>
          <Link href="/about">
            <BookOpen size={14} />
            {t("about")}
          </Link>
        </div>
      </footer>
    </>
  );
}
export function Brand() {
  return (
    <svg className="brandMark" aria-hidden="true" viewBox="0 0 40 40">
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#f5b942" />
      <path d="M10 29 18 10h12l-3 7-8 3 6 9h-7l-4-7-3 7Z" fill="#0b1728" />
      <path d="m20 14-2 5 7-3 1-2Z" fill="#f5b942" />
    </svg>
  );
}
export function Title({
  kicker,
  title,
  subtitle,
}: {
  kicker: Key;
  title: Key;
  subtitle: Key;
}) {
  const { t } = useLang();
  return (
    <div className="pageTitle">
      <small>
        <i />
        {t(kicker)}
      </small>
      <h1>{t(title)}</h1>
      <p>{t(subtitle)}</p>
    </div>
  );
}
export function DemoNote() {
  const { t } = useLang();
  return (
    <p className="note">
      <Info size={16} />
      {t("demoNote")}
    </p>
  );
}
export function SafetyCard() {
  const { t } = useLang();
  return (
    <aside className="safetyCard">
      <div className="sideKicker">
        <ShieldCheck size={18} />
        {t("safetyFirst")}
      </div>
      <h3>{t("safetyBlurb")}</h3>
      <p>{t("safetyText")}</p>
      <Link href="/safety">
        {t("openSafety")}
        <ArrowUpRight size={16} />
      </Link>
      <div className="emergencyMini">
        <Phone size={16} />
        <span>{t("emergency")}</span>
        <a href="tel:112">{t("emergencyCall")}</a>
      </div>
    </aside>
  );
}
export function PilotDiagram() {
  const { t } = useLang();
  return (
    <div className="diagram" role="img" aria-label={t("schematic")}>
      <svg viewBox="0 0 380 170" aria-hidden="true">
        <defs>
          <pattern
            id="grid"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M22 0H0V22"
              stroke="#ffffff"
              strokeOpacity=".07"
              fill="none"
            />
          </pattern>
        </defs>
        <rect width="380" height="170" fill="url(#grid)" />
        <g fill="none" stroke="#77919a" strokeOpacity=".32" strokeWidth="1.2">
          <path d="m-30 125 110-68 81-7 38 34 135-97M32 187l73-64 75 5 45-36 68 20 97-77M20-30l95 108 32 69 47 35M220-20l6 48 64 61 37 92M-10 82l75-2 80-67M85 171l72-80 87 4 147 65M306-10l-8 39 80 76" />
        </g>
        <path
          d="M47 136 104 92 145 92 196 56 240 68 308 34"
          fill="none"
          stroke="#f5b942"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {[
          [47, 136],
          [196, 56],
          [308, 34],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="10" fill="#f5b942" opacity=".18" />
            <circle
              cx={x}
              cy={y}
              r="4.5"
              fill="#f5b942"
              stroke="#132435"
              strokeWidth="2"
            />
          </g>
        ))}
        <g fill="#eff2e9" fontSize="10" fontFamily="system-ui" fontWeight="600">
          <text x="55" y="154">
            KGRCET
          </text>
          <text x="145" y="42">
            Moinabad
          </text>
          <text x="294" y="57">
            Aziz Nagar
          </text>
        </g>
      </svg>
      <span>
        <Navigation size={11} />
        {t("schematic")}
      </span>
    </div>
  );
}
export function Home() {
  const { t } = useLang();
  return (
    <>
      <section className="hero">
        <div>
          <div className="heroTag">
            <i />
            {t("demo")}
          </div>
          <h1>
            {t("title1")} <em>{t("title2")}</em>
          </h1>
          <p>{t("intro")}</p>
        </div>
        <PilotDiagram />
      </section>
      <div className="homeGrid">
        <section>
          <div className="sectionHeading">
            <div>
              <small>
                <i />
                {t("desk")}
              </small>
              <h2>{t("select")}</h2>
              <p>{t("choose")}</p>
            </div>
          </div>
          <div className="choices">
            {(Object.keys(symbols) as Category[]).map((cat) => {
              const Icon = symbols[cat];
              return (
                <Link
                  prefetch={false}
                  className="choice"
                  href={"/assistance?category=" + cat}
                  key={cat}
                >
                  <div className="tileTop">
                    <span className="iconTile">
                      <Icon size={23} />
                    </span>
                    <ChevronRight size={16} />
                  </div>
                  <strong>{t(cat)}</strong>
                  <span>{t((cat + "Hint") as Key)}</span>
                </Link>
              );
            })}
          </div>
        </section>
        <div className="homeAside">
          <SafetyCard />
          <div className="pilot">
            <MapPin size={17} />
            <div>
              <strong>{t("pilot")}</strong>
              <p>KGRCET · Moinabad · Aziz Nagar</p>
            </div>
          </div>
        </div>
      </div>
      <DemoNote />
    </>
  );
}
export function NotFoundView() {
  const { t } = useLang();
  return (
    <>
      <Title kicker="brand" title="notFound" subtitle="notFoundText" />
      <div className="panel notFoundPanel">
        <Link className="primary" href="/">
          {t("back")}
        </Link>
      </div>
      <DemoNote />
    </>
  );
}
