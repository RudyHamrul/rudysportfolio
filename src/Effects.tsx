import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- SOUND (opt-in, generated with Web Audio) ---------- */

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudio() {
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

function getNoise(ctx: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

const NOTES = [523, 659, 784, 880, 1047, 1319];

export function blip(kind: "hover" | "click") {
  const ctx = getAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (kind === "hover") {
    osc.type = "triangle";
    osc.frequency.value = NOTES[Math.floor(Math.random() * NOTES.length)];
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
    return;
  }

  osc.type = "square";
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(900, now + 0.12);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);

  // Short "psst" of spray noise on every click.
  const noise = ctx.createBufferSource();
  noise.buffer = getNoise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 3200;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.05, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  noise.connect(filter).connect(noiseGain).connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.15);
}

function startHiss() {
  const ctx = getAudio();
  if (!ctx) return () => {};
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 5200;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.05, now + 0.04);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
  return () => {
    const end = ctx.currentTime;
    gain.gain.cancelScheduledValues(end);
    gain.gain.setTargetAtTime(0, end, 0.03);
    src.stop(end + 0.2);
  };
}

/* ---------- GLOBAL HOVER FX: tilt, magnets, sound ---------- */

export function useInteractionFX(soundOn: boolean) {
  const soundRef = useRef(soundOn);

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const reduce = prefersReducedMotion();
    let tiltEl: HTMLElement | null = null;
    let magnetEl: HTMLElement | null = null;
    let magnetRect: DOMRect | null = null;
    let hoverEl: Element | null = null;

    const resetTilt = (el: HTMLElement) => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };

    const resetMagnet = (el: HTMLElement) => {
      const from = el.style.translate || "0px 0px";
      el.style.translate = "";
      el.animate?.([{ translate: from }, { translate: "0px 0px" }], {
        duration: 500,
        easing: "cubic-bezier(.2, 1.8, .4, 1)",
      });
    };

    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;

      if (soundRef.current) {
        const interactive = target?.closest("a, button") ?? null;
        if (interactive && interactive !== hoverEl) blip("hover");
        hoverEl = interactive;
      }

      if (reduce || event.pointerType !== "mouse") return;

      const tilt = target?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tiltEl && tiltEl !== tilt) resetTilt(tiltEl);
      tiltEl = tilt;
      if (tilt) {
        const box = tilt.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width;
        const y = (event.clientY - box.top) / box.height;
        tilt.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
        tilt.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
        tilt.style.setProperty("--gx", `${x * 100}%`);
        tilt.style.setProperty("--gy", `${y * 100}%`);
      }

      const magnet = target?.closest<HTMLElement>("[data-magnet]") ?? null;
      if (magnetEl && magnetEl !== magnet) resetMagnet(magnetEl);
      if (magnet && magnet !== magnetEl) {
        magnet.style.translate = "";
        magnetRect = magnet.getBoundingClientRect();
      }
      magnetEl = magnet;
      if (magnet && magnetRect) {
        const dx = event.clientX - (magnetRect.left + magnetRect.width / 2);
        const dy = event.clientY - (magnetRect.top + magnetRect.height / 2);
        magnet.style.translate = `${dx * 0.32}px ${dy * 0.38}px`;
      }
    };

    const onClick = () => {
      if (soundRef.current) blip("click");
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
    };
  }, []);
}

/* ---------- SCRAMBLE TEXT ---------- */

const GLYPHS = "!<>-_/[]{}=+*^?#X01$%&@";

export function ScrambleText({ text, className }: { text: string; className?: string }) {
  const [output, setOutput] = useState(text);
  const frame = useRef(0);

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (prefersReducedMotion()) {
      setOutput(text);
      return;
    }
    let tick = 0;
    const total = Math.min(text.length * 2 + 8, 40);
    const step = () => {
      tick += 1;
      const revealed = Math.floor((tick / total) * text.length);
      setOutput(
        text
          .split("")
          .map((char, index) =>
            index < revealed || char === " " ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          )
          .join(""),
      );
      if (tick < total) frame.current = requestAnimationFrame(step);
      else setOutput(text);
    };
    step();
  }, [text]);

  useEffect(() => {
    run();
    return () => cancelAnimationFrame(frame.current);
  }, [run]);

  return (
    <span className={className} onPointerEnter={run}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{output}</span>
    </span>
  );
}

/* ---------- NEON PARTICLE TRAIL ---------- */

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string };

const TRAIL_COLORS = ["#12d9ff", "#ff19d1", "#aaff00", "#8b3dff"];

export function NeonTrail({ intense }: { intense: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intenseRef = useRef(intense);

  useEffect(() => {
    intenseRef.current = intense;
  }, [intense]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || prefersReducedMotion()) return;

    let particles: Particle[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const loop = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = "lighter";
      particles = particles.filter((p) => p.life < p.max);
      for (const p of particles) {
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.vx *= 0.97;
        const alpha = 1 - p.life / p.max;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = particles.length ? requestAnimationFrame(loop) : 0;
    };

    const spawn = (x: number, y: number, count: number, speed: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * speed;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - speed * 0.25,
          life: 0,
          max: 26 + Math.random() * 30,
          size: 1 + Math.random() * 2.6,
          color: TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)],
        });
      }
      if (particles.length > 450) particles.splice(0, particles.length - 450);
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      spawn(event.clientX, event.clientY, intenseRef.current ? 5 : 2, intenseRef.current ? 2.6 : 1.2);
    };
    const onDown = (event: PointerEvent) => {
      spawn(event.clientX, event.clientY, intenseRef.current ? 60 : 28, intenseRef.current ? 9 : 5.5);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={canvasRef} className="neon-trail" aria-hidden="true" />;
}

/* ---------- BOOT SCREEN ---------- */

const BOOT_LINES = [
  "> BOOTING ALEX.OS v25.0",
  "> LOADING NEON DRIVERS ............ OK",
  "> SHAKING SPRAY CANS .............. OK",
  "> CALIBRATING GOOD VIBES .......... OK",
  "> WARMING UP FOR THE MATCH ........ OK",
  "> INJECTING CREATIVITY ............ 100%",
];

export function BootScreen() {
  const [visible, setVisible] = useState(() => {
    if (prefersReducedMotion()) return false;
    try {
      return !window.sessionStorage.getItem("am-booted");
    } catch {
      return true;
    }
  });
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  const leave = useCallback(() => {
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 650);
  }, []);

  useEffect(() => {
    if (!visible) return;
    try {
      window.sessionStorage.setItem("am-booted", "1");
    } catch {
      /* storage can be unavailable in sandboxed frames */
    }
    const start = performance.now();
    let raf = 0;
    let timer = 0;
    const tick = (now: number) => {
      const value = Math.min(1, (now - start) / 2300);
      setProgress(value);
      if (value < 1) raf = requestAnimationFrame(tick);
      else timer = window.setTimeout(leave, 380);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("keydown", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("keydown", leave);
    };
  }, [visible, leave]);

  if (!visible) return null;

  return (
    <div className={`boot-screen ${leaving ? "is-leaving" : ""}`} onClick={leave} role="presentation">
      <div className="boot-inner">
        <div className="boot-logo" data-text="ALEX.OS">ALEX.OS</div>
        <div className="boot-lines">
          {BOOT_LINES.filter((_, index) => progress >= index / BOOT_LINES.length).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="boot-bar">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        <div className="boot-meta">
          <span>{String(Math.round(progress * 100)).padStart(3, "0")}%</span>
          <span>CLICK OR PRESS ANY KEY TO SKIP</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- HUD + SCROLL METER ---------- */

export function Hud() {
  const coords = useRef<HTMLSpanElement>(null);
  const scroll = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pad = (value: number) => String(Math.round(value)).padStart(4, "0");
    const onMove = (event: PointerEvent) => {
      if (coords.current) coords.current.textContent = `X${pad(event.clientX)} Y${pad(event.clientY)}`;
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${value})`;
      if (scroll.current) scroll.current.textContent = `${String(Math.round(value * 100)).padStart(3, "0")}%`;
    };
    const tick = () => {
      if (clock.current) clock.current.textContent = new Date().toLocaleTimeString("en-GB");
    };
    tick();
    onScroll();
    const interval = window.setInterval(tick, 1000);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div className="scroll-meter" aria-hidden="true"><span ref={bar} /></div>
      <div className="hud" aria-hidden="true">
        <div><i />SIGNAL <b>STRONG</b></div>
        <div>POS <span ref={coords}>X0000 Y0000</span></div>
        <div>DEPTH <span ref={scroll}>000%</span></div>
        <div>NYC <span ref={clock}>00:00:00</span></div>
      </div>
    </>
  );
}

/* ---------- SPRAY WALL ---------- */

const SPRAY_COLORS = [
  { name: "Magenta", value: "#ff19d1" },
  { name: "Cyan", value: "#12d9ff" },
  { name: "Acid", value: "#aaff00" },
  { name: "Ultraviolet", value: "#8b3dff" },
  { name: "Chalk", value: "#f4f1ff" },
];

const NOZZLES = [
  { label: "SKINNY", size: 9 },
  { label: "FAT", size: 24 },
  { label: "MEGA", size: 50 },
];

type Drip = { x: number; y: number; remaining: number; speed: number; width: number; color: string };

const withAlpha = (hex: string, alpha: number) =>
  `${hex}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;

export function SprayWall({ soundOn }: { soundOn: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState(SPRAY_COLORS[0].value);
  const [nozzle, setNozzle] = useState(1);
  const [drips, setDrips] = useState(true);
  const [painted, setPainted] = useState(false);
  const [cans, setCans] = useState(0);
  const [botBusy, setBotBusy] = useState(false);
  const settings = useRef({ color, size: NOZZLES[nozzle].size, drips });
  const stroke = useRef({ down: false, x: 0, y: 0 });
  const dripList = useRef<Drip[]>([]);
  const dripFrame = useRef(0);
  const stopHiss = useRef<null | (() => void)>(null);

  useEffect(() => {
    settings.current = { color, size: NOZZLES[nozzle].size, drips };
  }, [color, nozzle, drips]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const fit = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const copy = document.createElement("canvas");
      copy.width = canvas.width;
      copy.height = canvas.height;
      copy.getContext("2d")?.drawImage(canvas, 0, 0);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(copy, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(dripFrame.current);
      stopHiss.current?.();
    };
  }, []);

  const getCtx = () => canvasRef.current?.getContext("2d") ?? null;

  const sprayDot = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const { color: ink, size } = settings.current;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 1.25);
    glow.addColorStop(0, withAlpha(ink, 0.18));
    glow.addColorStop(1, withAlpha(ink, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, size * 1.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ink;
    const count = Math.round(size * 1.5);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = size * Math.pow(Math.random(), 0.65) * (Math.random() < 0.08 ? 1.8 : 1);
      ctx.globalAlpha = 0.35 + Math.random() * 0.6;
      ctx.beginPath();
      ctx.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, Math.random() * 1.3 + 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const runDrips = () => {
    const ctx = getCtx();
    if (!ctx) return;
    for (const drip of dripList.current) {
      ctx.strokeStyle = drip.color;
      ctx.lineWidth = drip.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(drip.x, drip.y);
      drip.y += drip.speed;
      ctx.lineTo(drip.x + (Math.random() - 0.5) * 0.4, drip.y);
      ctx.stroke();
      drip.remaining -= drip.speed;
      drip.speed *= 0.994;
      if (drip.remaining <= 0) {
        ctx.fillStyle = drip.color;
        ctx.beginPath();
        ctx.arc(drip.x, drip.y, drip.width * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    dripList.current = dripList.current.filter((drip) => drip.remaining > 0);
    dripFrame.current = dripList.current.length ? requestAnimationFrame(runDrips) : 0;
  };

  const addDrip = (x: number, y: number) => {
    const { color: ink, size } = settings.current;
    dripList.current.push({
      x: x + (Math.random() - 0.5) * size * 0.8,
      y: y + size * 0.2,
      remaining: 25 + Math.random() * (60 + size * 2),
      speed: 0.6 + Math.random() * 1.2,
      width: Math.max(1.2, size * 0.09 + Math.random() * 1.5),
      color: ink,
    });
    if (!dripFrame.current) dripFrame.current = requestAnimationFrame(runDrips);
  };

  const paintTo = (x: number, y: number) => {
    const ctx = getCtx();
    if (!ctx) return;
    const { size, drips: dripping } = settings.current;
    const dx = x - stroke.current.x;
    const dy = y - stroke.current.y;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (size * 0.35)));
    for (let i = 1; i <= steps; i++) {
      sprayDot(ctx, stroke.current.x + (dx * i) / steps, stroke.current.y + (dy * i) / steps);
    }
    if (dripping && Math.random() < 0.035 + size / 1500) addDrip(x, y);
    stroke.current.x = x;
    stroke.current.y = y;
  };

  const localPoint = (clientX: number, clientY: number) => {
    const box = canvasRef.current?.getBoundingClientRect();
    return box ? { x: clientX - box.left, y: clientY - box.top } : { x: 0, y: 0 };
  };

  const beginStroke = (x: number, y: number) => {
    const ctx = getCtx();
    if (!ctx) return;
    stroke.current = { down: true, x, y };
    for (let i = 0; i < 3; i++) sprayDot(ctx, x, y);
    setPainted(true);
    setCans((count) => count + 1);
    if (soundOn) stopHiss.current = startHiss();
  };

  const endStroke = () => {
    stroke.current.down = false;
    stopHiss.current?.();
    stopHiss.current = null;
  };

  const clearWall = () => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx) return;
    dripList.current = [];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    setPainted(false);
  };

  const saveTag = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const output = document.createElement("canvas");
    output.width = canvas.width;
    output.height = canvas.height;
    const ctx = output.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0b0419";
    ctx.fillRect(0, 0, output.width, output.height);
    ctx.drawImage(canvas, 0, 0);
    ctx.fillStyle = "#12d9ff";
    ctx.font = `${Math.round(output.width / 70)}px monospace`;
    ctx.fillText("TAGGED ON ALEX MORGAN'S WALL / 2025", 24, output.height - 24);
    const link = document.createElement("a");
    link.download = `alex-wall-tag-${Date.now()}.png`;
    link.href = output.toDataURL("image/png");
    link.click();
  };

  const robotTag = () => {
    const canvas = canvasRef.current;
    if (!canvas || botBusy) return;
    const { width, height } = canvas.getBoundingClientRect();
    const startX = width * (0.15 + Math.random() * 0.15);
    const span = width * (0.5 + Math.random() * 0.2);
    const baseY = height * (0.35 + Math.random() * 0.3);
    const loops = 3 + Math.floor(Math.random() * 3);
    const total = 90;
    let frame = 0;
    setBotBusy(true);
    beginStroke(startX, baseY);
    const draw = () => {
      frame += 1;
      const t = frame / total;
      const x = startX + span * t + Math.cos(t * Math.PI * 2 * loops) * 26;
      const y = baseY + Math.sin(t * Math.PI * 2 * loops) * height * 0.13 + Math.sin(t * 9) * 12;
      paintTo(x, y);
      if (frame < total) requestAnimationFrame(draw);
      else {
        endStroke();
        setBotBusy(false);
      }
    };
    requestAnimationFrame(draw);
  };

  return (
    <section className="spray-wall">
      <div className="lab-heading">
        <div>
          <p className="kicker">INTERACTIVE BREAK / 03</p>
          <h2>TAG THE<br /><em>WALL.</em></h2>
        </div>
        <p>
          Grab a can and leave your mark. Hold down to spray, pick a colour, go fat or skinny, and let it drip.
          Save your piece when you&apos;re proud of it.
        </p>
      </div>

      <div className="wall-frame">
        <div className={`wall-surface ${painted ? "is-painted" : ""}`}>
          <div className="wall-old-tags" aria-hidden="true">
            <span>AM25</span>
            <span>STAY LOUD</span>
            <span>KICK IT</span>
          </div>
          <div className="wall-ghost" aria-hidden="true">
            <strong>SPRAY HERE</strong>
            <small>HOLD + DRAG ANYWHERE ON THE BRICKS</small>
          </div>
          <canvas
            ref={canvasRef}
            aria-label="Spray paint wall. Hold and drag to paint."
            onPointerDown={(event) => {
              event.stopPropagation();
              event.currentTarget.setPointerCapture(event.pointerId);
              const point = localPoint(event.clientX, event.clientY);
              beginStroke(point.x, point.y);
            }}
            onPointerMove={(event) => {
              if (!stroke.current.down) return;
              const point = localPoint(event.clientX, event.clientY);
              paintTo(point.x, point.y);
            }}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
          />
        </div>

        <div className="wall-tools">
          <div className="tool-group">
            <span className="tool-label">01 / INK</span>
            <div className="swatches">
              {SPRAY_COLORS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  className={color === swatch.value ? "active" : ""}
                  style={{ "--swatch": swatch.value } as CSSProperties}
                  onClick={() => setColor(swatch.value)}
                  aria-label={`${swatch.name} paint`}
                  aria-pressed={color === swatch.value}
                />
              ))}
            </div>
          </div>

          <div className="tool-group">
            <span className="tool-label">02 / NOZZLE</span>
            <div className="nozzles">
              {NOZZLES.map((item, index) => (
                <button
                  key={item.label}
                  type="button"
                  className={nozzle === index ? "active" : ""}
                  onClick={() => setNozzle(index)}
                  aria-pressed={nozzle === index}
                >
                  <i style={{ width: 6 + index * 7, height: 6 + index * 7 }} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="tool-group">
            <span className="tool-label">03 / FX</span>
            <button
              type="button"
              className={`tool-toggle ${drips ? "on" : ""}`}
              onClick={() => setDrips(!drips)}
              aria-pressed={drips}
            >
              DRIPS <b>{drips ? "ON" : "OFF"}</b>
            </button>
            <button type="button" className="tool-toggle robot" onClick={robotTag} disabled={botBusy}>
              {botBusy ? "ROBOT TAGGING..." : "LET THE ROBOT TAG"} <b>↯</b>
            </button>
          </div>

          <div className="tool-actions">
            <button type="button" onClick={saveTag} disabled={!painted}>SAVE PIECE ↓</button>
            <button type="button" onClick={clearWall} disabled={!painted}>BUFF WALL ×</button>
          </div>

          <div className="can-counter">
            <span>STROKES SPRAYED</span>
            <strong>{String(cans).padStart(3, "0")}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- SECRET: type GOMUGOMU ---------- */

export function GomuOverlay({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 4800);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const word = "STRETCH!";

  return (
    <div className="gomu-overlay" onClick={onClose} role="dialog" aria-label="Secret unlocked">
      <div className="gomu-coins" aria-hidden="true">
        {Array.from({ length: 22 }, (_, index) => (
          <i
            key={index}
            style={{ "--x": `${(index * 47) % 100}%`, "--d": `${(index * 0.23) % 2.2}s` } as CSSProperties}
          >
            {index % 3 === 0 ? "×" : index % 3 === 1 ? "+" : "◆"}
          </i>
        ))}
      </div>
      <p className="gomu-kicker">SECRET UNLOCKED / GOMU GOMU NO...</p>
      <h2 className="gomu-word" aria-label={word}>
        {word.split("").map((letter, index) => (
          <span key={index} style={{ "--i": index } as CSSProperties} aria-hidden="true">
            {letter}
          </span>
        ))}
      </h2>
      <p className="gomu-note">You found the hidden treasure. Set sail, nakama.</p>
      <span className="gomu-x" aria-hidden="true">×</span>
      <small>CLICK ANYWHERE TO RETURN TO THE GRAND LINE</small>
    </div>
  );
}
