import {
  Compass,
  Lightbulb,
  Users,
  Flag,
  Target,
  GraduationCap,
} from "lucide-react";
export const metadata = { title: "Academic project" };
const themes = [
  {
    icon: Users,
    title: "The roadside problem",
    text: "A two-wheeler rider stranded on a semi-urban or remote road may struggle to locate a suitable mechanic. The original project identified uncertain availability, long waits, unclear pricing, trust and safety concerns, weak connectivity and low-end phone limitations. Research locations were KGRCET, Moinabad and Aziz Nagar.",
  },
  {
    icon: Lightbulb,
    title: "The proposed solution",
    text: "Riders choose a breakdown and area, compare illustrative call-out charges and approve a quote before work proceeds. Mechanics receive the issue and area, respond with an estimate and communicate progress. Both roles are simulated in one anonymous browser session.",
  },
  {
    icon: Compass,
    title: "Design Thinking methodology",
    text: "Empathize with stranded riders and local mechanics. Define the gap between a breakdown and finding appropriate help. Ideate around area selection and transparent quotes. Prototype the two desks. Test both roles against the proposed criteria below.",
  },
  {
    icon: GraduationCap,
    title: "Why a progressive web app?",
    text: "A link opens the prototype on a low-end phone without an app-store installation. Manual area selection works without GPS. A cached safety page supports repeat visitors with patchy connectivity. Live requests require a connection.",
  },
  {
    icon: Flag,
    title: "Social innovation and the SDGs",
    text: "The primary alignment is SDG 11, Sustainable Cities and Communities, through more accessible roadside support. SDG 9 concerns the digital link between riders and service providers. SDG 3 concerns safer waiting and access to official emergency guidance.",
  },
  {
    icon: Target,
    title: "Prototype limitations",
    text: "All providers and quotes are demonstration data. Actual service coverage, availability, pricing and arrival times need field validation. No real dispatch, payment, mechanic partnership or identity verification is provided.",
  },
];
export default function About() {
  return (
    <article lang="en">
      <div className="pageTitle">
        <small>
          <i />
          Academic project · KGRCET
        </small>
        <h1>About RideSafe</h1>
        <p>Design Thinking and Social Innovation · Team 5 — Change Makers</p>
      </div>
      <div className="aboutGrid">
        {themes.map(({ icon: Icon, title, text }) => (
          <section className="panel" key={title}>
            <span className="iconTile">
              <Icon size={21} />
            </span>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
      <section className="panel">
        <h2>Proposed evaluation targets</h2>
        <p>
          The following targets are for future pilot testing. Field results have
          yet to be measured.
        </p>
        <ul className="targets">
          {[
            "Find appropriate assistance within 60 seconds.",
            "At least 95% independent task completion in a usability test.",
            "User satisfaction of at least 4 out of 5.",
            "Coverage of 90% of selected pilot route test points.",
            "A 30-minute arrival ambition, subject to provider availability.",
            "Essential data transfer of 1 MB or less.",
          ].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
