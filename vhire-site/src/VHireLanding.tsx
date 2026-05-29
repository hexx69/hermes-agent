import { memo, useEffect, useMemo, useState } from "react";
import "./vhire-landing.css";

const MAIN_SITE_URL = "https://vhire.com/";

const tabs = [
  {
    id: "vault",
    label: "Vault",
    kicker: "PROCTORED ASSESSMENTS",
    title: "Start with proof, not promises.",
    body:
      "Adaptive assessment sessions verify skill, attention, and authorship before a profile enters your hiring motion.",
    proof: "face_presence / gaze_tracking / audio_monitor / audit_log",
  },
  {
    id: "matching",
    label: "Matching",
    kicker: "VERIFIED SHORTLISTS",
    title: "Rank candidates by fit you can defend.",
    body:
      "Validated skill signals, role criteria, and availability converge into ranked shortlists your team can act on quickly.",
    proof: "skill_fit / location_fit / notice_period / confidence_score",
  },
  {
    id: "pipeline",
    label: "Pipeline",
    kicker: "OPERATING SYSTEM",
    title: "Replace fragmented hiring motion.",
    body:
      "Every stage moves through one infrastructure layer, so recruiters, interviewers, and clients work from the same verified record.",
    proof: "source -> assess -> verify -> interview -> offer",
  },
  {
    id: "decisions",
    label: "Decisions",
    kicker: "AUDITABLE OUTCOMES",
    title: "Make final calls with evidence attached.",
    body:
      "Score breakdowns, proctoring trails, and interview inputs stay connected to the decision they influenced.",
    proof: "weighted_score / reviewer_notes / evidence_pack / export",
  },
];

const painItems = [
  "Assessment scores without identity confidence",
  "Shortlists built from self-reported claims",
  "Interview loops that repeat the same checks",
  "Hiring reports no stakeholder can audit later",
];

const faqs = [
  {
    q: "Is VHire an ATS replacement?",
    a:
      "VHire is verified hiring infrastructure. It can sit beside an ATS, but its core job is to verify skill, identity, and decision evidence across the hiring motion.",
  },
  {
    q: "Why start with Vault?",
    a:
      "Vault targets the highest-friction wedge: assessment fraud and unreliable technical screening. Once that signal is trusted, matching, pipeline, and decision workflows become stronger.",
  },
  {
    q: "Can staffing teams use it across clients?",
    a:
      "Yes. The operating model supports multi-client workflows, reusable verified candidate records, and evidence packs that can be shared without losing control.",
  },
  {
    q: "Does this require a sales-led demo first?",
    a:
      "No. The landing flow points to signup as the front door, with a candidate path separated through open roles.",
  },
];

export default function VHireLanding() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeTab, setActiveTab] = useState(0);
  const [pausedUntil, setPausedUntil] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const color = theme === "dark" ? "#06110f" : "#f6f4ee";
    document.documentElement.style.backgroundColor = color;
    document.body.style.backgroundColor = color;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", color);
  }, [theme]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (Date.now() < pausedUntil) return;
      setActiveTab((current) => (current + 1) % tabs.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [pausedUntil]);

  const active = tabs[activeTab];

  const pauseRotation = () => setPausedUntil(Date.now() + 10000);
  const selectTab = (index: number) => {
    pauseRotation();
    setActiveTab(index);
  };

  return (
    <main className="vh-page" data-theme={theme}>
      <TopDock theme={theme} onThemeChange={setTheme} />
      <Hero />

      <section className="vh-section vh-surface" id="pain">
        <div className="vh-wrap vh-pain">
          <p className="vh-eyebrow">THE OLD STACK IS LEAKING SIGNAL</p>
          <h2>You already know hiring is producing unreliable evidence.</h2>
          <div className="vh-pain-grid">
            <p className="vh-pain-lead">
              VHire turns scattered screening activity into verified hiring
              infrastructure: every claim tested, every signal preserved, every
              decision able to hold up.
            </p>
            <div className="vh-pain-list">
              {painItems.map((item) => (
                <div className="vh-pain-row" key={item}>
                  <span />
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="vh-section" id="showcase">
        <div className="vh-wrap">
          <div className="vh-section-head">
            <p className="vh-eyebrow">PLATFORM SHOWCASE</p>
            <h2>Four product surfaces. One verified record.</h2>
          </div>

          <div
            className="vh-tabs"
            onMouseEnter={pauseRotation}
            onFocus={pauseRotation}
          >
            <div className="vh-tabbar" role="tablist" aria-label="VHire product capabilities">
              {tabs.map((tab, index) => (
                <button
                  aria-selected={activeTab === index}
                  className="vh-tab"
                  key={tab.id}
                  onClick={() => selectTab(index)}
                  role="tab"
                  type="button"
                >
                  {tab.label}
                  {activeTab === index && <span className="vh-tab-indicator" />}
                </button>
              ))}
            </div>

            <div className="vh-showcase-card" key={active.id}>
              <ProductVisual tab={active.id} />
              <div className="vh-showcase-copy">
                <p className="vh-eyebrow">{active.kicker}</p>
                <h3>{active.title}</h3>
                <p>{active.body}</p>
                <code>{active.proof}</code>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="vh-section vh-surface" id="trust">
        <div className="vh-wrap">
          <div className="vh-section-head">
            <p className="vh-eyebrow">TRUST & INFRASTRUCTURE</p>
            <h2>Built for evidence-heavy hiring operations.</h2>
          </div>
          <div className="vh-trust-grid">
            <TrustCell title="Proctored sessions" text="Identity, face presence, gaze, and audio signals stay tied to the assessment event." />
            <TrustCell title="Adaptive scoring" text="Question paths adjust to demonstrated skill while preserving reviewer-readable evidence." />
            <TrustCell title="Audit trails" text="Every score, override, reviewer note, and export remains attached to the candidate record." />
            <TrustCell title="Role governance" text="Separate recruiters, interviewers, clients, and admins without fragmenting the workflow." />
          </div>
        </div>
      </section>

      <section className="vh-section vh-enterprise" id="enterprise">
        <div className="vh-wrap vh-enterprise-grid">
          <div>
            <p className="vh-eyebrow">ENTERPRISE OPERATING MODEL</p>
            <h2>Multi-tenant hiring, without multi-version truth.</h2>
          </div>
          <div className="vh-enterprise-copy">
            <p>
              GCCs and staffing teams can run high-volume technical hiring
              across roles, business units, and clients while preserving a
              single verified evidence layer.
            </p>
            <a className="vh-ghost-link" href={MAIN_SITE_URL}>Get Started</a>
          </div>
        </div>
      </section>

      <section className="vh-section vh-surface" id="pricing">
        <div className="vh-wrap vh-pricing">
          <div className="vh-section-head">
            <p className="vh-eyebrow">PRICING</p>
            <h2>Start with Vault, expand across the hiring stack.</h2>
          </div>
          <div className="vh-pricing-grid">
            <article className="vh-price-cell">
              <span>Vault</span>
              <h3>Assessment verification</h3>
              <p>Proctored screening sessions, identity checks, and evidence logs for technical hiring teams.</p>
            </article>
            <article className="vh-price-cell">
              <span>Platform</span>
              <h3>Verified hiring operations</h3>
              <p>Matching, pipeline coordination, decision records, and exports across teams and clients.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="vh-section vh-surface" id="faq">
        <div className="vh-wrap vh-faq">
          <div className="vh-section-head">
            <p className="vh-eyebrow">OBJECTIONS</p>
            <h2>Answers before the handoff.</h2>
          </div>
          <div className="vh-faq-list">
            {faqs.map((item, index) => (
              <button
                aria-expanded={openFaq === index}
                className="vh-faq-item"
                key={item.q}
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                type="button"
              >
                <span>{item.q}</span>
                <b>{openFaq === index ? "-" : "+"}</b>
                <p>{item.a}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="vh-section vh-final" id="start">
        <div className="vh-wrap">
          <p className="vh-eyebrow">UNIFIED HIRING. VERIFIED RESULTS.</p>
          <h2>Replace fragile hiring motion with infrastructure that proves itself.</h2>
          <div className="vh-cta-row">
            <a className="vh-accent-btn" href={MAIN_SITE_URL}>Get Started <span aria-hidden="true">&rarr;</span></a>
            <a className="vh-text-link" href="#showcase">Explore platform</a>
          </div>
        </div>
      </section>
    </main>
  );
}

function TopDock({
  onThemeChange,
  theme,
}: {
  onThemeChange: (theme: "dark" | "light") => void;
  theme: "dark" | "light";
}) {
  return (
    <header className="vh-dock">
      <a className="vh-brand" href="/" aria-label="VHire home">
        <img src="/vhire-mark.svg" alt="" aria-hidden="true" />
        <span>VHire</span>
      </a>
      <nav aria-label="Landing navigation">
        <a href="#showcase">Platform</a>
        <a href="#trust">Trust</a>
        <a href="#enterprise">Enterprise</a>
        <a href="#pricing">Pricing</a>
      </nav>
      <div className="vh-dock-actions">
        <button
          className="vh-theme-toggle"
          onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          type="button"
        >
          {theme === "dark" ? "Light" : "Dark"}
        </button>
        <a className="vh-dock-cta" href={MAIN_SITE_URL}>Get Started</a>
      </div>
    </header>
  );
}

function Hero() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="vh-hero" data-entered={entered} id="hero">
      <div className="vh-spotlight" />
      <HeroAtmosphere />
      <div className="vh-product-shell">
        <ProductFrame />
      </div>
      <div className="vh-hero-content">
        <p className="vh-badge"><span /> VERIFIED HIRING INFRASTRUCTURE</p>
        <h1>
          <span>Unified Hiring.</span>
          <span>Verified Results.</span>
        </h1>
        <p className="vh-descriptor">
          Source, assess, verify, hire. One platform replaces your entire
          hiring stack with decisions that hold up.
        </p>
        <div className="vh-cta-row">
          <a className="vh-accent-btn" href={MAIN_SITE_URL}>Get Started <span aria-hidden="true">&rarr;</span></a>
          <a className="vh-text-link" href="#showcase">Explore platform</a>
        </div>
      </div>
    </section>
  );
}

const signalPaths = [
  "M -80 110 C 190 120, 340 260, 600 400",
  "M 1280 120 C 1000 110, 805 260, 600 400",
  "M -80 430 C 165 392, 340 405, 600 400",
  "M 1280 520 C 1030 525, 820 455, 600 400",
  "M 120 880 C 210 650, 390 510, 600 400",
  "M 590 -80 C 650 90, 675 250, 600 400",
  "M 1120 880 C 990 675, 790 505, 600 400",
];

const particles = [
  [13, 22], [22, 30], [31, 19], [38, 35], [45, 27], [52, 41],
  [58, 31], [64, 48], [70, 38], [76, 56], [18, 46], [28, 58],
  [42, 52], [55, 63], [68, 24], [82, 44],
];

const HeroAtmosphere = memo(function HeroAtmosphere() {
  return (
    <div className="vh-atmosphere" aria-hidden="true">
      <div className="vh-particles">
        {particles.map(([left, top], index) => (
          <i
            key={`${left}-${top}`}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              animationDelay: `${index * 0.45}s`,
            }}
          />
        ))}
      </div>
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="vh-path-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="vh-pulse" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--lp-accent-gradient)" stopOpacity="0.5" />
            <stop offset="65%" stopColor="var(--lp-accent)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--lp-accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="vh-signal-group">
          {signalPaths.map((d, index) => (
            <path
              className={`vh-signal-path vh-signal-${index}`}
              d={d}
              filter="url(#vh-path-glow)"
              key={d}
              pathLength="1"
            />
          ))}
        </g>
        <circle className="vh-conv-pulse" cx="600" cy="400" r="120" fill="url(#vh-pulse)" />
        <circle className="vh-conv-core" cx="600" cy="400" r="2.5" />
      </svg>
    </div>
  );
});

const ProductFrame = memo(function ProductFrame() {
  return (
    <div className="vh-product-frame">
      <div className="vh-window-bar">
        <span /><span /><span />
        <b>vault.session/verified</b>
      </div>
      <div className="vh-dashboard">
        <div className="vh-score">
          <small>Integrity</small>
          <strong>96</strong>
          <em>verified</em>
        </div>
        <div className="vh-dash-lines">
          <span style={{ width: "88%" }} />
          <span style={{ width: "64%" }} />
          <span style={{ width: "74%" }} />
        </div>
        <div className="vh-signal-table">
          {["face_presence", "gaze_tracking", "audio_monitor"].map((item, i) => (
            <p key={item}><span>{item}</span><b>{[99, 94, 91][i]}%</b></p>
          ))}
        </div>
      </div>
    </div>
  );
});

function ProductVisual({ tab }: { tab: string }) {
  const rows = useMemo(() => {
    if (tab === "matching") return ["Aarav S.", "Meera K.", "Rohan P.", "Nisha D."];
    if (tab === "pipeline") return ["Sourced", "Vault", "Interview", "Offer"];
    if (tab === "decisions") return ["Skill", "Integrity", "Role fit", "Interview"];
    return ["face_presence", "gaze_tracking", "audio_monitor", "screen_events"];
  }, [tab]);

  return (
    <div className={`vh-product-visual is-${tab}`} aria-hidden="true">
      <div className="vh-visual-header">
        <span>{tab}.vh</span>
        <b>{tab === "vault" ? "live session" : "verified"}</b>
      </div>
      <div className="vh-visual-body">
        {rows.map((row, index) => (
          <div className="vh-visual-row" key={row}>
            <span>{row}</span>
            <div><i style={{ width: `${92 - index * 11}%` }} /></div>
            <b>{tab === "pipeline" ? [184, 126, 51, 19][index] : `${96 - index * 5}%`}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrustCell({ text, title }: { text: string; title: string }) {
  return (
    <article className="vh-trust-cell">
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}
