import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  BootScreen,
  GomuOverlay,
  Hud,
  NeonTrail,
  ScrambleText,
  SprayWall,
  useInteractionFX,
} from "./Effects";

type PagePath = "/" | "/projects" | "/certificates" | "/achievements";

const projects = [
  {
    no: "001",
    title: "PACE",
    kind: "PRODUCT / RUN CULTURE",
    year: "2025",
    copy: "A social running platform built around the feeling of showing up, not just finishing first.",
    className: "pace",
    mark: "P/",
  },
  {
    no: "002",
    title: "COMMON GROUND",
    kind: "BRAND / COMMUNITY",
    year: "2024",
    copy: "Identity and digital home for a neighborhood café where people, coffee and good ideas mix.",
    className: "ground",
    mark: "CG",
  },
  {
    no: "003",
    title: "SIDE QUEST",
    kind: "CODE / EXPERIMENT",
    year: "2024",
    copy: "A browser playground made from physics, chance, sound and a refusal to sit still.",
    className: "quest",
    mark: "S+Q",
  },
  {
    no: "004",
    title: "NO FIXED ADDRESS",
    kind: "EDITORIAL / WEB",
    year: "2023",
    copy: "A living archive for independent artists making work between cities, scenes and disciplines.",
    className: "address",
    mark: "NFA",
  },
];

const certificates = [
  {
    code: "CERT—01",
    title: "Google UX Design",
    issuer: "Google / Coursera",
    year: "2025",
    note: "Seven-course professional certificate",
  },
  {
    code: "CERT—02",
    title: "Frontend Developer",
    issuer: "Meta",
    year: "2024",
    note: "Advanced React and interface engineering",
  },
  {
    code: "CERT—03",
    title: "Design Systems",
    issuer: "Interaction Design Foundation",
    year: "2023",
    note: "Scalable foundations and component thinking",
  },
  {
    code: "CERT—04",
    title: "Creative Coding",
    issuer: "UAL Creative Computing",
    year: "2023",
    note: "Generative form, motion and interaction",
  },
];

const achievements = [
  {
    place: "WINNER",
    title: "Best Student Project",
    body: "Awwwards Academy jury selection for a playful urban mobility experience.",
    year: "2024",
    number: "01",
  },
  {
    place: "FINALIST",
    title: "Young Creatives Award",
    body: "Recognised for a community-led visual identity with a distinctly local voice.",
    year: "2024",
    number: "02",
  },
  {
    place: "FEATURED",
    title: "CSS Design Awards",
    body: "Special Kudos for interaction, typography and experimental art direction.",
    year: "2023",
    number: "03",
  },
];

function usePage() {
  const getPath = () => {
    const path = window.location.pathname;
    return ["/", "/projects", "/certificates", "/achievements"].includes(path)
      ? (path as PagePath)
      : "/";
  };
  const [page, setPage] = useState<PagePath>(getPath);

  useEffect(() => {
    const onPopState = () => {
      setPage(getPath());
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const go = (path: PagePath) => {
    if (path !== page) window.history.pushState({}, "", path);
    setPage(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return { page, go };
}

function Link({
  to,
  go,
  children,
  className = "",
  ...rest
}: {
  to: PagePath;
  go: (path: PagePath) => void;
  children: ReactNode;
  className?: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  return (
    <a
      {...rest}
      href={to}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        go(to);
      }}
    >
      {children}
    </a>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19 19 5M8 5h11v11" />
    </svg>
  );
}

function Burst({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return onClick ? (
    <button className="burst burst-button" type="button" onClick={onClick} aria-label="Change the hero mood" data-magnet>
      {children}
    </button>
  ) : (
    <div className="burst">{children}</div>
  );
}

function Header({ page, go }: { page: PagePath; go: (path: PagePath) => void }) {
  return (
    <header className="site-header">
      <Link to="/" go={go} className="logo">
        A/M<span>25</span>
      </Link>
      <nav aria-label="Main navigation">
        <Link to="/projects" go={go} className={page === "/projects" ? "active" : ""} data-magnet>
          <ScrambleText text="Projects" />
        </Link>
        <Link to="/certificates" go={go} className={page === "/certificates" ? "active" : ""} data-magnet>
          <ScrambleText text="Certificates" />
        </Link>
        <Link to="/achievements" go={go} className={page === "/achievements" ? "active" : ""} data-magnet>
          <ScrambleText text="Achievements" />
        </Link>
      </nav>
      <a href="mailto:hello@alexmorgan.design" className="header-contact" data-magnet>
        <span />
        Available
      </a>
    </header>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-tag">DON&apos;T BE A STRANGER</div>
      <h2>LET&apos;S MAKE<br /><em>SOMETHING REAL.</em></h2>
      <a href="mailto:hello@alexmorgan.design" className="footer-mail" data-magnet>
        hello@alexmorgan.design <ArrowIcon />
      </a>
      <div className="footer-line">
        <span>ALEX MORGAN / 2025</span>
        <div><a href="#instagram" data-magnet>IG</a><a href="#linkedin" data-magnet>LI</a><a href="#github" data-magnet>GH</a></div>
        <span>PSST — TYPE &quot;GOMUGOMU&quot; ANYWHERE</span>
      </div>
    </footer>
  );
}

const remixes = [
  { word: "MAKE", sub: "THINGS WITH A PULSE", className: "remix-red" },
  { word: "PLAY", sub: "SERIOUSLY. NOT SAFELY.", className: "remix-blue" },
  { word: "MOVE", sub: "IDEAS INTO THE STREET", className: "remix-acid" },
  { word: "FEEL", sub: "FIRST. POLISH LATER.", className: "remix-grey" },
];

function InteractionLab() {
  const [remix, setRemix] = useState(0);
  const [layers, setLayers] = useState({ grid: true, noise: true, chaos: true });
  const active = remixes[remix];

  const movePoster = (event: PointerEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - 0.5) * 2;
    const y = ((event.clientY - box.top) / box.height - 0.5) * 2;
    event.currentTarget.style.setProperty("--px", x.toFixed(3));
    event.currentTarget.style.setProperty("--py", y.toFixed(3));
    event.currentTarget.style.setProperty("--poster-x", `${x * 22}px`);
    event.currentTarget.style.setProperty("--poster-y", `${y * 22}px`);
    event.currentTarget.style.setProperty("--poster-r", `${x * 4}deg`);
    event.currentTarget.style.setProperty("--orbit-x", `${x * -45}px`);
    event.currentTarget.style.setProperty("--orbit-y", `${y * -45}px`);
    event.currentTarget.style.setProperty("--cross-r", `${15 + x * 20}deg`);
  };

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers((current) => ({ ...current, [layer]: !current[layer] }));
  };

  return (
    <section className="interaction-lab">
      <div className="lab-heading">
        <div>
          <p className="kicker">INTERACTIVE BREAK / 02</p>
          <h2>MAKE SOME<br /><em>NOISE.</em></h2>
        </div>
        <p>
          This page is not precious. Move around, switch the layers and hit the poster until it feels right.
        </p>
      </div>

      <div className="lab-console">
        <div className="lab-controls">
          <div className="control-title"><span>LIVE</span> PRINT CONTROLS</div>
          {(["grid", "noise", "chaos"] as const).map((layer, index) => (
            <button
              type="button"
              key={layer}
              className={layers[layer] ? "on" : ""}
              onClick={() => toggleLayer(layer)}
            >
              <span>0{index + 1}</span>
              {layer}
              <i>{layers[layer] ? "ON" : "OFF"}</i>
            </button>
          ))}
          <div className="ink-key">
            <span style={{ background: "#e4472e" }} />
            <span style={{ background: "#2447d8" }} />
            <span style={{ background: "#d6ee42" }} />
            <small>RISO INKS / 3</small>
          </div>
        </div>

        <button
          className={`remix-poster ${active.className} ${layers.grid ? "has-grid" : ""} ${layers.noise ? "has-noise" : ""} ${layers.chaos ? "has-chaos" : ""}`}
          type="button"
          onClick={() => setRemix((remix + 1) % remixes.length)}
          onPointerMove={movePoster}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty("--px", "0");
            event.currentTarget.style.setProperty("--py", "0");
            event.currentTarget.style.setProperty("--poster-x", "0px");
            event.currentTarget.style.setProperty("--poster-y", "0px");
            event.currentTarget.style.setProperty("--poster-r", "0deg");
            event.currentTarget.style.setProperty("--orbit-x", "0px");
            event.currentTarget.style.setProperty("--orbit-y", "0px");
            event.currentTarget.style.setProperty("--cross-r", "15deg");
          }}
          aria-label="Remix the poster"
        >
          <span className="poster-code">AM—EXP / 00{remix + 1}</span>
          <span className="poster-orbit" />
          <span className="poster-word">{active.word}</span>
          <span className="poster-sub">{active.sub}</span>
          <span className="poster-cross">+</span>
          <span className="poster-ghost">{active.word}</span>
          <span className="poster-prompt">TAP TO REMIX ↗</span>
        </button>

        <div className="lab-readout">
          <span>POINTER X/Y</span>
          <strong>{String(remix + 1).padStart(2, "0")}</strong>
          <p>Every outcome is temporary.<br />That&apos;s the good part.</p>
          <div className="barcode" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

function Home({ go, soundOn }: { go: (path: PagePath) => void; soundOn: boolean }) {
  const moods = [
    ["OPEN", "TO WORK"],
    ["STAY", "CURIOUS"],
    ["MAKE", "A MESS"],
    ["GOOD", "ENERGY"],
  ];
  const [mood, setMood] = useState(0);

  const moveHero = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    event.currentTarget.style.setProperty("--mouse-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--mouse-y", `${y * 100}%`);
    event.currentTarget.style.setProperty("--tilt-x", `${(x - 0.5) * 10}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${(0.5 - y) * 8}deg`);
    event.currentTarget.style.setProperty("--drift-a", `${(x - 0.5) * -18}px`);
    event.currentTarget.style.setProperty("--drift-b", `${(x - 0.5) * 18}px`);
  };

  return (
    <>
      <section
        className="home-hero"
        onPointerMove={moveHero}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty("--tilt-x", "0deg");
          event.currentTarget.style.setProperty("--tilt-y", "0deg");
          event.currentTarget.style.setProperty("--drift-a", "0px");
          event.currentTarget.style.setProperty("--drift-b", "0px");
        }}
      >
        <div className="cursor-halo" aria-hidden="true" />
        <div className="graffiti-tag tag-no-rules" aria-hidden="true">NO RULES</div>
        <div className="graffiti-tag tag-future" aria-hidden="true">FUTURE<br />IS NOW</div>
        <div className="hero-type">
          <svg className="neon-crown" viewBox="0 0 120 84" aria-hidden="true">
            <path d="M8 74 L18 22 L40 56 L60 8 L80 56 L102 22 L112 74 Z" />
            <path d="M18 22 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M60 8 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M102 22 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0" />
          </svg>
          <span className="vertical-note">DESIGNING BETWEEN THE LINES — NYC</span>
          <p className="kicker">MULTIDISCIPLINARY CREATIVE / HUMAN PERSON</p>
          <h1>
            <span>BIG IDEAS.</span>
            <span className="rough-outline">
              ROUGH EDGES.
              <span className="drips" aria-hidden="true"><i /><i /><i /><i /><i /></span>
            </span>
            <span className="flicker">GOOD ENERGY.</span>
          </h1>
          <p className="hero-copy">
            I&apos;m <strong>Alex</strong>, a cheerful designer + coder making digital work that feels
            useful, human and a little unexpected.
          </p>
        </div>
        <div className="hero-collage">
          <div className="tape tape-one" />
          <div className="tape tape-two" />
          <img src="/portrait.png" alt="Alex smiling in a blue jacket" />
          <div className="photo-note">YES, I&apos;M<br />ALWAYS THIS<br />EXCITED.</div>
          <Burst onClick={() => setMood((mood + 1) % moods.length)}>
            {moods[mood][0]}<br />{moods[mood][1]}
          </Burst>
          <span className="scribble">+</span>
        </div>
        <div className="scroll-tag">SCROLL TO WANDER <span>↓</span></div>
      </section>

      <div className="street-ticker">
        <div>
          <span>DESIGN</span><b>+</b><span>CODE</span><b>+</b><span>FOOTBALL</span><b>+</b><span>RUNNING</span><b>+</b>
          <span>DESIGN</span><b>+</b><span>CODE</span><b>+</b><span>FOOTBALL</span><b>+</b><span>RUNNING</span><b>+</b>
        </div>
      </div>

      <section className="manifesto">
        <div className="section-index">ABOUT / 01</div>
        <h2>PASSIONATE ABOUT<br />THE <em>PROCESS,</em><br />NOT PERFECTION.</h2>
        <div className="manifesto-copy">
          <p className="large">
            I like ideas with fingerprints on them — work that is thoughtful, lived-in and full of character.
          </p>
          <div className="two-copy">
            <p>
              My sweet spot is where design, code and culture overlap. I care about clear thinking,
              expressive type and tiny interactions that make people smile.
            </p>
            <p>
              Off-screen, I&apos;m most likely chasing a football, finding a new running route or saying yes
              to a plan before I know what it is.
            </p>
          </div>
        </div>
        <div className="hand-note">made with<br />curiosity<br />&amp; care</div>
      </section>

      <InteractionLab />

      <SprayWall soundOn={soundOn} />

      <section className="doorways">
        <p className="kicker">PICK A POSTER / STAY CURIOUS</p>
        <div className="doorway-grid">
          <Link to="/projects" go={go} className="doorway projects-door" data-tilt>
            <span className="door-no">01 / 04</span>
            <div className="door-mark">P+</div>
            <h3><ScrambleText text="PROJECTS" /></h3>
            <p>Selected things I&apos;ve made, broken and made better.</p>
            <ArrowIcon />
          </Link>
          <Link to="/certificates" go={go} className="doorway certs-door" data-tilt>
            <span className="door-no">02 / 04</span>
            <div className="seal-mark">VERIFIED<br />KNOWLEDGE</div>
            <h3><ScrambleText text="CERTIFICATES" /></h3>
            <p>Receipts for the learning, practice and late nights.</p>
            <ArrowIcon />
          </Link>
          <Link to="/achievements" go={go} className="doorway awards-door" data-tilt>
            <span className="door-no">03 / 04</span>
            <div className="award-mark">1</div>
            <h3><ScrambleText text="ACHIEVEMENTS" /></h3>
            <p>Good moments, kind recognition and reasons to keep going.</p>
            <ArrowIcon />
          </Link>
        </div>
      </section>
    </>
  );
}

function PageIntro({
  label,
  title,
  accent,
  copy,
  count,
}: {
  label: string;
  title: string;
  accent: string;
  copy: string;
  count: string;
}) {
  return (
    <section className="page-intro">
      <TreasureMap />
      <div className="page-label">{label}</div>
      <h1><ScrambleText text={title} /><br /><em><ScrambleText text={accent} /></em></h1>
      <p>{copy}</p>
      <div className="page-count">{count}<small>ARCHIVE<br />ENTRIES</small></div>
      <span className="intro-x">×</span>
    </section>
  );
}

function TreasureMap() {
  const [found, setFound] = useState(false);

  return (
    <div className={`treasure-map ${found ? "found" : ""}`} aria-label="Interactive treasure map">
      <span className="map-island island-one" />
      <span className="map-island island-two" />
      <span className="map-island island-three" />
      <span className="map-route" />
      <span className="map-compass">N<br /><i>+</i></span>
      <button
        className="map-x"
        type="button"
        onClick={() => setFound(!found)}
        aria-expanded={found}
        aria-label="Check the treasure map"
        data-magnet
      >
        ×
      </button>
      <div className="treasure-note">
        <strong>FOUND IT.</strong>
        <span>Turns out the real treasure was the work we made along the way.</span>
        <small>GRAND LINE OF IDEAS / PSST — TYPE GOMUGOMU</small>
      </div>
    </div>
  );
}

function ProjectsPage() {
  const [openProject, setOpenProject] = useState<number | null>(null);

  const moveProject = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--project-x", `${((event.clientX - box.left) / box.width - .5) * 24}px`);
    event.currentTarget.style.setProperty("--project-y", `${((event.clientY - box.top) / box.height - .5) * 24}px`);
  };

  return (
    <>
      <PageIntro
        label="PROJECT ARCHIVE / 2023—2025"
        title="WORK WITH"
        accent="A PULSE."
        copy="Digital products, identities and experiments made for real people in the beautifully messy real world."
        count="04"
      />
      <section className="projects-page">
        {projects.map((project, index) => (
          <article className={`project ${project.className} ${openProject === index ? "project-open" : ""}`} key={project.title}>
            <div className="project-meta">
              <span>{project.no}</span>
              <span>{project.kind}</span>
              <span>{project.year}</span>
            </div>
            <div
              className="project-visual"
              data-tilt
              onPointerMove={moveProject}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty("--project-x", "0px");
                event.currentTarget.style.setProperty("--project-y", "0px");
              }}
            >
              <span className="project-mark">{project.mark}</span>
              <span className="visual-grid" />
              {index === 0 && <div className="running-track"><i /><i /><i /></div>}
              {index === 1 && <div className="cup-shape">GOOD<br />COFFEE</div>}
              {index === 2 && <div className="orbit-shape"><i /><b /></div>}
              {index === 3 && <div className="poster-stack"><i>N</i><i>F</i><i>A</i></div>}
            </div>
            <div className="project-bottom">
              <h2><ScrambleText text={project.title} /></h2>
              <p>{project.copy}</p>
              <button
                type="button"
                aria-label={`${openProject === index ? "Close" : "Open"} ${project.title} field notes`}
                aria-expanded={openProject === index}
                onClick={() => setOpenProject(openProject === index ? null : index)}
                data-magnet
              >
                <ArrowIcon />
              </button>
            </div>
            <div className="project-notes">
              <div><span>ROLE</span><strong>{index % 2 ? "Brand designer" : "Product designer"}</strong></div>
              <div><span>MADE WITH</span><strong>{index % 2 ? "Type, print + code" : "Research, React + motion"}</strong></div>
              <div><span>FIELD NOTE</span><strong>{index % 2 ? "Keep it local. Keep it loud." : "Useful can still feel unexpected."}</strong></div>
              <button type="button" data-magnet>ENTER CASE STUDY <ArrowIcon /></button>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

function CertificatesPage() {
  const [verified, setVerified] = useState<number[]>([]);

  const toggleCertificate = (index: number) => {
    setVerified((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
    );
  };

  const allVerified = verified.length === certificates.length;
  const [stampHits, setStampHits] = useState(0);

  const stampAll = () => {
    setVerified(allVerified ? [] : certificates.map((_, index) => index));
    setStampHits((hits) => hits + 1);
  };

  return (
    <>
      <PageIntro
        label="CERTIFICATE INDEX / ALWAYS LEARNING"
        title="THE PAPER"
        accent="TRAIL."
        copy="Formal proof of informal curiosity — courses, programs and deep dives that sharpened how I think and make."
        count="04"
      />
      <section className="certificate-page">
        <div className="certificate-sidebar">
          <button
            type="button"
            className={`verified-stamp ${allVerified ? "is-slammed" : ""}`}
            key={stampHits}
            onClick={stampAll}
            aria-pressed={allVerified}
            data-magnet
          >
            {allVerified ? <>ALL<br />+<br />VERIFIED</> : <>SLAM TO<br />+<br />VERIFY ALL</>}
          </button>
          <p>
            Learning never really ends. These are just a few milestones along the way.
            <span className="stamp-count">{verified.length} / {certificates.length} STAMPED</span>
          </p>
        </div>
        <div className="certificate-list">
          {certificates.map((certificate, index) => (
            <article key={certificate.code} className={verified.includes(index) ? "cert-verified" : ""}>
              <div className="cert-code">{certificate.code}</div>
              <div className="cert-main">
                <span>{certificate.issuer}</span>
                <h2><ScrambleText text={certificate.title} /></h2>
                <p>{certificate.note}</p>
              </div>
              <div className="cert-year">{certificate.year}</div>
              <div className="row-stamp">VERIFIED</div>
              <button
                aria-label={`${verified.includes(index) ? "Remove" : "Add"} verification stamp for ${certificate.title}`}
                aria-pressed={verified.includes(index)}
                type="button"
                onClick={() => toggleCertificate(index)}
                data-magnet
              >
                {verified.includes(index) ? "×" : <ArrowIcon />}
              </button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function AchievementsPage() {
  const [celebrated, setCelebrated] = useState<number[]>([]);

  const celebrate = (index: number) => {
    setCelebrated((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
    );
  };

  return (
    <>
      <PageIntro
        label="ACHIEVEMENTS / SMALL WINS, BIG GRATITUDE"
        title="MOMENTS OF"
        accent="MOMENTUM."
        copy="Recognition is never the point, but it is a lovely sign that something honest connected with someone."
        count="03"
      />
      <section className="achievements-page">
        {achievements.map((achievement, index) => (
          <article
            key={achievement.title}
            className={`achievement achievement-${index + 1} ${celebrated.includes(index) ? "is-celebrated" : ""}`}
            data-tilt
          >
            <div className="achievement-number">{achievement.number}</div>
            <div className="achievement-place"><ScrambleText text={achievement.place} /></div>
            <h2>{achievement.title}</h2>
            <p>{achievement.body}</p>
            <span className="achievement-year">{achievement.year}</span>
            <div className="laurel" aria-hidden="true">(( + ))</div>
            <button
              className="celebrate-button"
              type="button"
              onClick={() => celebrate(index)}
              aria-pressed={celebrated.includes(index)}
              data-magnet
            >
              {celebrated.includes(index) ? "RESET THE MOMENT" : "MAKE SOME NOISE"}
              <span>+</span>
            </button>
            <div className="celebration-bits" aria-hidden="true">
              <i>+</i><i>×</i><i>01</i><i>!</i><i>+</i><i>×</i>
            </div>
          </article>
        ))}
        <div className="achievement-note">
          KEEP<br />GOING
          <span>↓</span>
        </div>
      </section>
    </>
  );
}

export default function App() {
  const { page, go } = usePage();
  const [chaos, setChaos] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [secret, setSecret] = useState(false);
  const typed = useRef("");
  const [clickMarks, setClickMarks] = useState<{ id: number; x: number; y: number }[]>([]);

  useInteractionFX(soundOn);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "c") setChaos((current) => !current);
      if (key.length === 1) {
        typed.current = (typed.current + key).slice(-8);
        if (typed.current === "gomugomu") {
          typed.current = "";
          setSecret(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeSecret = useCallback(() => setSecret(false), []);

  const moveCursor = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--cursor-x", `${event.clientX}px`);
    event.currentTarget.style.setProperty("--cursor-y", `${event.clientY}px`);
  };

  const leaveClickMark = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const mark = { id: Date.now(), x: event.clientX, y: event.clientY };
    setClickMarks((current) => [...current.slice(-7), mark]);
    window.setTimeout(() => {
      setClickMarks((current) => current.filter((item) => item.id !== mark.id));
    }, 850);
  };

  return (
    <main
      className={`${chaos ? "chaos-mode" : ""} ${secret ? "secret-mode" : ""}`}
      onPointerMove={moveCursor}
      onPointerDown={leaveClickMark}
    >
      <BootScreen />
      <div className="neon-world" aria-hidden="true">
        <span className="neon-blob blob-one" />
        <span className="neon-blob blob-two" />
        <span className="neon-blob blob-three" />
        <span className="graffiti-loop loop-one" />
        <span className="graffiti-loop loop-two" />
        <span className="cyber-floor" />
      </div>
      <div className="cyber-overlay" aria-hidden="true" />
      <div className="spray-field" aria-hidden="true">
        <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
      </div>
      <NeonTrail intense={chaos} />
      <div className="cursor-dot" aria-hidden="true" />
      <div className="cursor-ring" aria-hidden="true"><span>+</span></div>
      <div className="click-marks" aria-hidden="true">
        {clickMarks.map((mark) => (
          <span
            key={mark.id}
            style={{ left: mark.x, top: mark.y } as CSSProperties}
          >
            <i /><i /><i /><i /><b>+</b>
          </span>
        ))}
      </div>
      <div className="registration-mark reg-one" aria-hidden="true">+</div>
      <div className="registration-mark reg-two" aria-hidden="true">+</div>
      <div className="side-spec" aria-hidden="true">
        <span>AM—25</span><i /><span>ROUGHLY PRECISE</span><i /><span>1000M COOL</span>
      </div>
      <Hud />
      <button
        className={`sound-switch ${soundOn ? "on" : ""}`}
        type="button"
        onClick={() => setSoundOn(!soundOn)}
        aria-pressed={soundOn}
        data-magnet
      >
        <span className="eq" aria-hidden="true"><i /><i /><i /><i /></span>
        SOUND {soundOn ? "ON" : "OFF"}
      </button>
      <button
        className="chaos-switch"
        type="button"
        onClick={() => setChaos(!chaos)}
        aria-pressed={chaos}
        data-magnet
      >
        <span className="switch-light" />
        <span>{chaos ? "NEON OVERDRIVE: ON" : "ENGAGE OVERDRIVE"}</span>
        <strong>{chaos ? "SYSTEM // UNSTABLE" : "PRESS C"}</strong>
      </button>
      <Header page={page} go={go} />
      <div className="route-wipe" key={`wipe-${page}`} aria-hidden="true" />
      <div className="page-stage" key={page}>
        {page === "/" && <Home go={go} soundOn={soundOn} />}
        {page === "/projects" && <ProjectsPage />}
        {page === "/certificates" && <CertificatesPage />}
        {page === "/achievements" && <AchievementsPage />}
      </div>
      <Footer />
      {secret && <GomuOverlay onClose={closeSecret} />}
    </main>
  );
}
