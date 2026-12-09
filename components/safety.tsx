"use client";
import { ShieldCheck, Users, MapPin, Phone, ArrowUpRight } from "lucide-react";
import { useLang } from "./language";
import { Title, DemoNote } from "./ui";
export function Safety() {
  const { t } = useLang();
  return (
    <>
      <Title kicker="safetyFirst" title="safety" subtitle="safetyIntro" />
      <div className="workGrid">
        <section className="panel">
          {(
            [
              [ShieldCheck, "safeWait", "safeWaitText"],
              [Users, "trusted", "trustedText"],
              [MapPin, "noProvider", "noProviderText"],
            ] as const
          ).map(([Icon, title, body]) => (
            <article className="guide" key={title}>
              <span className="iconTile">
                <Icon size={23} />
              </span>
              <div>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            </article>
          ))}
        </section>
        <aside className="panel">
          <small>
            <i />
            {t("official")}
          </small>
          <h3>{t("emergency")}</h3>
          <p>{t("emergencyDesc")}</p>
          <a className="call" href="tel:112">
            <Phone size={16} />
            {t("emergencyCall")}
          </a>
          <hr />
          <h3>{t("highway")}</h3>
          <p>{t("highwayDesc")}</p>
          <a className="secondary" href="tel:1033">
            <Phone size={16} />
            {t("highwayCall")}
          </a>
          <p className="fine">{t("realOnly")}</p>
        </aside>
      </div>
      <p className="sources">
        {t("sources")}{" "}
        <a
          href="https://112.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
        >
          112.gov.in <ArrowUpRight size={13} />
        </a>
        <a
          href="https://nhai.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
        >
          NHAI <ArrowUpRight size={13} />
        </a>
      </p>
      <DemoNote />
    </>
  );
}
