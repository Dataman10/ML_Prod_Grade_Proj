import { useState, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshDistortMaterial, Sparkles } from "@react-three/drei";
import * as THREE from "three";

// ---------- Config ----------
const API = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://127.0.0.1:8000"
    : "https://ml-prod-grade-proj-1.onrender.com")
).replace(/\/+$/, "");

const MAX_SCORE = 10; // change if your model's score uses another scale
const TOP = [
  "USA",
  "India",
  "UK",
  "Canada",
  "Australia",
  "Turkey",
  "Germany",
  "France",
  "Mexico",
];
const PLATFORMS = [
  "Instagram",
  "TikTok",
  "YouTube",
  "WhatsApp",
  "Facebook",
  "Snapchat",
  "Twitter",
  "WeChat",
  "LINE",
  "KakaoTalk",
  "VKontakte",
];
const STEPS = ["About you", "Habits", "Lifestyle"];
const START = {
  Age: 20,
  Gender: "Female",
  Country: "",
  Academic_Level: "Undergraduate",
  Most_Used_Platform: "Instagram",
  Purpose_Of_Use: "Entertainment",
  Avg_Daily_Usage_Hours: 4,
  Daily_Unlocks: 60,
  Study_Hours: 4,
  Physical_Activity_Hours: 1,
  Sleep_Hours_Per_Night: 7,
  Stress_Level: "Medium",
};

// ---------- Helpers ----------
const mouse = { x: 0, y: 0 };
const clamp = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, t) => a + (b - a) * t;
const skyVars = (t) => ({
  "--top": `hsl(${mix(232, 212, t)} ${mix(45, 70, t)}% ${mix(10, 46, t)}%)`,
  "--low": `hsl(${mix(275, 394, t) % 360} ${mix(35, 100, t)}% ${mix(22, 70, t)}%)`,
});

const factorsOf = (f) => [
  ["Sleep", clamp(f.Sleep_Hours_Per_Night / 8), "#7be0a4"],
  ["Movement", clamp(f.Physical_Activity_Hours / 1.5), "#6ec1ff"],
  ["Screen balance", 1 - clamp(f.Avg_Daily_Usage_Hours / 10), "#ff9a5a"],
  [
    "Calm",
    { Low: 1, Medium: 0.65, High: 0.35, "Very High": 0.1 }[f.Stress_Level],
    "#d9a6ff",
  ],
];

const bandOf = (s) => {
  const n = (s / MAX_SCORE) * 10;
  if (n >= 8)
    return ["Clear skies", "Your routine points to strong well-being."];
  if (n >= 6)
    return [
      "Mostly bright",
      "Steady overall, with room to improve a habit or two.",
    ];
  if (n >= 4) return ["Overcast", "A few habits may be weighing on your mood."];
  return [
    "Before dawn",
    "Several habits are working against you. Small changes can help, and so can talking to someone you trust.",
  ];
};

const tipsFor = (f) => {
  const t = [];
  if (f.Sleep_Hours_Per_Night < 6)
    t.push(
      `You sleep ${f.Sleep_Hours_Per_Night}h a night. Getting to 7h is the change most likely to help.`,
    );
  if (f.Avg_Daily_Usage_Hours >= 5)
    t.push(
      `${f.Avg_Daily_Usage_Hours}h on social media is a lot. Try app timers for your busiest hours.`,
    );
  if (f.Daily_Unlocks >= 100)
    t.push(
      `${f.Daily_Unlocks} unlocks a day means constant checking. Mute non-essential notifications.`,
    );
  if (f.Physical_Activity_Hours < 0.5)
    t.push("A 20-minute walk a day is enough to start.");
  if (["High", "Very High"].includes(f.Stress_Level))
    t.push("Stress is high. Plan a short break between study blocks.");
  return t.length
    ? t
    : ["Nothing stands out. Keep your sleep and movement routine steady."];
};

function useCount(target) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (target == null) return setV(0);
    let raf, s;
    const f = (now) => {
      s ??= now;
      const k = Math.min((now - s) / 1800, 1);
      setV(target * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

// ---------- 3D scene ----------
const SUN_START = [0, -3.6, 0];

function Rig() {
  useFrame(({ camera }, dt) => {
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      mouse.x * 0.9,
      2.5,
      dt,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      0.8 + mouse.y * 0.5,
      2.5,
      dt,
    );
    camera.lookAt(0, 0.3, 0);
  });
  return null;
}

function Sun({ t, distort, busy, facs }) {
  const { size } = useThree();
  const sun = useRef();
  const orbit = useRef();
  const x = size.width > 900 ? 2.9 : 0;
  useFrame((_, dt) => {
    const D = THREE.MathUtils.damp;
    sun.current.position.y = D(sun.current.position.y, -3.5 + t * 6.3, 1.6, dt);
    sun.current.position.x = D(sun.current.position.x, x, 3, dt);
    orbit.current.rotation.y += dt * (busy ? 2.4 : 0.35);
  });
  return (
    <group ref={sun} position={SUN_START}>
      <pointLight
        intensity={30 + 120 * t}
        distance={40}
        decay={1.4}
        color="#ffb86b"
      />
      <mesh>
        <sphereGeometry args={[1.15, 64, 64]} />
        <MeshDistortMaterial
          color="#ffb347"
          emissive="#ff8a3d"
          emissiveIntensity={1.1}
          roughness={0.4}
          distort={distort}
          speed={busy ? 5 : 1.6}
        />
      </mesh>
      {[1.5, 2.1].map((s, i) => (
        <mesh key={s} scale={s}>
          <sphereGeometry args={[1.15, 32, 32]} />
          <meshBasicMaterial
            color="#ffb347"
            transparent
            opacity={0.14 - i * 0.07}
            side={THREE.BackSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
      <group rotation={[0.5, 0, 0.2]}>
        <group ref={orbit}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.1, 0.01, 16, 160]} />
            <meshBasicMaterial color="#ffd37a" transparent opacity={0.45} />
          </mesh>
          {facs.map(([n, v, c], i) => {
            const a = (i / facs.length) * Math.PI * 2;
            return (
              <mesh
                key={n}
                position={[Math.cos(a) * 2.1, 0, Math.sin(a) * 2.1]}
              >
                <sphereGeometry args={[0.09 + 0.14 * v, 24, 24]} />
                <meshStandardMaterial
                  color={c}
                  emissive={c}
                  emissiveIntensity={0.7}
                />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
}

function Scene(props) {
  return (
    <Canvas
      className="scene"
      camera={{ position: [0, 0.8, 9], fov: 45 }}
      dpr={[1, 1.75]}
    >
      <ambientLight intensity={0.35} />
      <Rig />
      <Sun {...props} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#12163a" metalness={0.7} roughness={0.3} />
      </mesh>
      <gridHelper
        args={[120, 60, "#3a4070", "#242a5a"]}
        position={[0, -2.19, 0]}
      />
      <Sparkles
        count={90}
        scale={[18, 6, 8]}
        size={2.5}
        speed={0.3}
        color="#ffd37a"
        position={[0, 1, 0]}
      />
    </Canvas>
  );
}

// ---------- Form parts ----------
const Field = ({ label, children }) => (
  <div className="field">
    <div className="row">
      <span>{label}</span>
    </div>
    {children}
  </div>
);
const Chips = ({ options, value, onChange }) => (
  <div className="chips">
    {options.map((o) => (
      <button
        key={o}
        type="button"
        className={"chip" + (value === o ? " on" : "")}
        onClick={() => onChange(o)}
      >
        {o}
      </button>
    ))}
  </div>
);
const Slider = ({ label, value, min, max, step = 1, unit = "", onChange }) => (
  <label className="field">
    <div className="row">
      <span>{label}</span>
      <b>
        {value}
        {unit}
      </b>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ "--p": `${((value - min) / (max - min)) * 100}%` }}
      onChange={(e) => onChange(+e.target.value)}
    />
  </label>
);

// ---------- App ----------
export default function App() {
  const [form, setForm] = useState(START);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(null);
  const panel = useRef();
  const shown = useCount(result);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const stars = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => [
        (i * 619) % 1440,
        (i * 337) % 640,
        0.8 + ((i * 7) % 4) * 0.4,
      ]),
    [],
  );

  useEffect(() => {
    fetch(API + "/")
      .then((r) => setOnline(r.ok))
      .catch(() => setOnline(false));
    const m = (e) => {
      mouse.x = (e.clientX / innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / innerHeight - 0.5) * 2;
      if (panel.current)
        panel.current.style.transform = `perspective(1200px) rotateY(${mouse.x * 2}deg) rotateX(${-mouse.y * 1.5}deg)`;
    };
    addEventListener("mousemove", m);
    return () => removeEventListener("mousemove", m);
  }, []);

  // Sun height doubles as progress, then settles on your score.
  const t = result != null ? clamp(result / MAX_SCORE) : step * 0.1;
  const distort = result != null ? 0.6 - 0.5 * t : 0.3; // calm sun = higher score
  const facs = factorsOf(form);
  const cur = busy ? 2 : step;

  const submit = async () => {
    setBusy(true);
    setError("");
    const country = form.Country.trim();
    const body = {
      ...form,
      Country: country,
      Grouped_Country: TOP.includes(country) ? country : "Other",
    };
    try {
      const [r] = await Promise.all([
        fetch(`${API}/predict`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
        new Promise((res) => setTimeout(res, 1200)),
      ]);
      const d = await r.json();
      if (!r.ok)
        throw new Error(
          Array.isArray(d.detail)
            ? d.detail.map((x) => `${x.loc.at(-1)}: ${x.msg}`).join(", ")
            : d.detail || "The request failed.",
        );
      setResult(d.predicted_mental_health_score);
      setOnline(true);
    } catch (e) {
      const offline = e instanceof TypeError;
      if (offline) setOnline(false);
      setError(
        offline
          ? `Can't reach the API at ${API}. Start your FastAPI server and try again.`
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setResult(null);
    setStep(0);
    setError("");
  };
  const [band, bandText] = result != null ? bandOf(result) : [];

  return (
    <div className="app" style={skyVars(t)}>
      <style>{css}</style>
      <div className="sky" />
      <svg
        className="starfield"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        style={{ opacity: Math.max(0, 1 - t * 1.8) }}
      >
        {stars.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" />
        ))}
      </svg>
      <Scene t={t} distort={distort} busy={busy} facs={facs} />

      <header className="top">
        <span className="brand">Daybreak</span>
        <span className="status">
          <i className={"dot" + (online ? " ok" : "")} />
          {online === null
            ? "Checking API"
            : online
              ? "Model online"
              : "API offline"}
        </span>
      </header>

      <main className="stage">
        <section className="panel" ref={panel}>
          <ol className="steps">
            {STEPS.map((s, i) => {
              const done = result != null || i < cur;
              return (
                <li key={s} className={done ? "done" : i === cur ? "cur" : ""}>
                  <b>{done ? "✓" : i + 1}</b>
                  <span>{s}</span>
                </li>
              );
            })}
          </ol>

          {busy ? (
            <>
              <h2>Reading the sky</h2>
              <p className="lede">
                Sending your answers to the model. This takes a moment.
              </p>
            </>
          ) : result != null ? (
            <>
              <h2>{band}</h2>
              <div className="score">
                <b>{shown.toFixed(1)}</b>
                <span>out of {MAX_SCORE}</span>
              </div>
              <div className="scale">
                <i style={{ left: `${clamp(shown / MAX_SCORE) * 100}%` }} />
              </div>
              <p className="lede">{bandText}</p>
              <p className="sub">Habit snapshot (the orbiting spheres)</p>
              <div className="facs">
                {facs.map(([n, v, c]) => (
                  <div key={n} className="fac">
                    <span>{n}</span>
                    <i>
                      <u style={{ width: `${v * 100}%`, background: c }} />
                    </i>
                  </div>
                ))}
              </div>
              <ul className="tips">
                {tipsFor(form).map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
              <p className="note">
                This is a machine-learning estimate for exploration, not a
                diagnosis. The snapshot and suggestions come from simple rules,
                not from the model. If you're struggling, please talk to a
                mental-health professional or someone you trust.
              </p>
              <button className="btn ghost" onClick={reset}>
                Start over
              </button>
            </>
          ) : (
            <>
              {step === 0 && (
                <>
                  <h2>Tell us about you</h2>
                  <p className="lede">
                    Describe a typical day. We'll estimate a mental-health score
                    and show where your sun lands.
                  </p>
                  <Slider
                    label="Age"
                    min={12}
                    max={60}
                    value={form.Age}
                    onChange={set("Age")}
                  />
                  <Field label="Gender">
                    <Chips
                      options={["Female", "Male"]}
                      value={form.Gender}
                      onChange={set("Gender")}
                    />
                  </Field>
                  <Field label="Academic level">
                    <Chips
                      options={["High School", "Undergraduate", "Postgraduate"]}
                      value={form.Academic_Level}
                      onChange={set("Academic_Level")}
                    />
                  </Field>
                  <Field label="Country">
                    <input
                      type="text"
                      list="countries"
                      placeholder="Start typing, e.g. India"
                      value={form.Country}
                      onChange={(e) => set("Country")(e.target.value)}
                    />
                    <datalist id="countries">
                      {TOP.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </Field>
                </>
              )}
              {step === 1 && (
                <>
                  <h2>Your screen habits</h2>
                  <p className="lede">
                    Pick the platform you open most and what you mainly use it
                    for.
                  </p>
                  <Field label="Most used platform">
                    <Chips
                      options={PLATFORMS}
                      value={form.Most_Used_Platform}
                      onChange={set("Most_Used_Platform")}
                    />
                  </Field>
                  <Field label="Main purpose">
                    <Chips
                      options={[
                        "Entertainment",
                        "Networking",
                        "Education",
                        "News",
                      ]}
                      value={form.Purpose_Of_Use}
                      onChange={set("Purpose_Of_Use")}
                    />
                  </Field>
                  <Slider
                    label="Social media per day"
                    min={0}
                    max={12}
                    step={0.5}
                    unit="h"
                    value={form.Avg_Daily_Usage_Hours}
                    onChange={set("Avg_Daily_Usage_Hours")}
                  />
                  <Slider
                    label="Phone unlocks per day"
                    min={0}
                    max={300}
                    step={5}
                    value={form.Daily_Unlocks}
                    onChange={set("Daily_Unlocks")}
                  />
                </>
              )}
              {step === 2 && (
                <>
                  <h2>Sleep, study and stress</h2>
                  <p className="lede">
                    The last piece: how the rest of your day looks.
                  </p>
                  <Slider
                    label="Study per day"
                    min={0}
                    max={16}
                    step={0.5}
                    unit="h"
                    value={form.Study_Hours}
                    onChange={set("Study_Hours")}
                  />
                  <Slider
                    label="Physical activity per day"
                    min={0}
                    max={6}
                    step={0.5}
                    unit="h"
                    value={form.Physical_Activity_Hours}
                    onChange={set("Physical_Activity_Hours")}
                  />
                  <Slider
                    label="Sleep per night"
                    min={3}
                    max={12}
                    step={0.5}
                    unit="h"
                    value={form.Sleep_Hours_Per_Night}
                    onChange={set("Sleep_Hours_Per_Night")}
                  />
                  <Field label="Stress level">
                    <Chips
                      options={["Low", "Medium", "High", "Very High"]}
                      value={form.Stress_Level}
                      onChange={set("Stress_Level")}
                    />
                  </Field>
                </>
              )}
              {error && (
                <p className="err" role="alert">
                  {error}
                </p>
              )}
              <div className="nav">
                {step > 0 ? (
                  <button
                    className="btn ghost"
                    onClick={() => setStep(step - 1)}
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                {step < 2 ? (
                  <button
                    className="btn"
                    disabled={step === 0 && !form.Country.trim()}
                    onClick={() => setStep(step + 1)}
                  >
                    Next
                  </button>
                ) : (
                  <button className="btn" onClick={submit}>
                    Show my score
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

// ---------- Styles ----------
const css = `
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&family=Figtree:wght@400;500;600&display=swap");
@property --top{syntax:"<color>";inherits:true;initial-value:#0e1230}
@property --low{syntax:"<color>";inherits:true;initial-value:#3a2a5c}
*{box-sizing:border-box}
html,body,#root{margin:0;padding:0;max-width:none;width:100%;display:block;text-align:left}
body{background:#0e1230;font-family:Figtree,system-ui,sans-serif;color:#eceffa}
.app{min-height:100vh;display:flex;flex-direction:column;position:relative;overflow:hidden;transition:--top 2s ease,--low 2s ease}
.sky{position:fixed;inset:0;background:linear-gradient(to top,var(--low),var(--top) 80%)}
.starfield{position:fixed;inset:0;width:100%;height:100%;transition:opacity 2s}
.scene{position:fixed!important;inset:0;width:100%;height:100%}
.top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:20px clamp(16px,6vw,88px);font-size:.85rem;color:#c9cfee}
.brand{font:400 1.5rem Fraunces,Georgia,serif;color:#ffd37a;letter-spacing:.01em}
.status{padding:6px 12px;border-radius:99px;background:rgba(10,12,34,.6)}
.dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;background:#ff7a7a}
.dot.ok{background:#7be0a4;box-shadow:0 0 8px #7be0a4}
.stage{position:relative;z-index:1;flex:1;display:flex;align-items:center;padding:8px clamp(16px,6vw,88px) 40px}
.panel{width:min(520px,100%);padding:clamp(22px,4vw,34px);border-radius:20px;background:rgba(10,12,34,.9);border:1px solid rgba(255,255,255,.08);box-shadow:0 40px 90px rgba(4,5,18,.55),0 0 0 1px rgba(255,211,122,.04);transition:transform .25s ease-out;will-change:transform}
.steps{list-style:none;display:flex;gap:10px;padding:0;margin:0 0 26px}
.steps li{flex:1;display:flex;align-items:center;gap:8px;font-size:.82rem;color:#8087ad;padding-bottom:12px;border-bottom:2px solid #2c3260;transition:border-color .4s,color .4s}
.steps b{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:1px solid #3a4070;font-size:.75rem;font-weight:600}
.steps .cur{color:#fff;border-color:#ffd37a}
.steps .cur b{background:#ffd37a;color:#1a1530;border-color:#ffd37a}
.steps .done{color:#c9cfee;border-color:#ffb347}
.steps .done b{background:#2c3260;color:#ffd37a}
h2{font:300 clamp(1.8rem,5vw,2.3rem)/1.15 Fraunces,Georgia,serif;margin:0 0 8px;letter-spacing:-.01em}
.lede{margin:0 0 24px;color:#b7bddb;line-height:1.55;max-width:44ch}
.sub{margin:0 0 10px;font-size:.85rem;color:#8e95b8}
.field{display:block;margin-bottom:22px}
.row{display:flex;justify-content:space-between;margin-bottom:9px;font-size:.95rem;color:#cfd4ee}
.row b{font-variant-numeric:tabular-nums;color:#ffd37a;font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{font:inherit;font-size:.92rem;padding:8px 14px;border-radius:99px;border:1px solid #3a4070;background:transparent;color:#dfe3f6;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.chip:hover{border-color:#ffd37a}
.chip.on{background:#ffd37a;border-color:#ffd37a;color:#1a1530;font-weight:600}
input[type=text]{width:100%;font:inherit;padding:10px 2px;background:none;border:0;border-bottom:1px solid #3a4070;color:#fff;border-radius:0}
input[type=text]:focus{outline:none;border-color:#ffd37a}
input[type=range]{width:100%;height:4px;-webkit-appearance:none;appearance:none;border-radius:4px;background:linear-gradient(90deg,#ffd37a var(--p),#2c3260 var(--p));cursor:pointer}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#ffd37a;border:3px solid #10132e;box-shadow:0 0 0 1px #ffd37a}
input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#ffd37a;border:3px solid #10132e}
:focus-visible{outline:2px solid #ffd37a;outline-offset:3px}
.nav{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px}
.btn{font:inherit;font-weight:600;padding:12px 26px;border-radius:99px;border:0;background:#ffd37a;color:#1a1530;cursor:pointer;transition:transform .15s,opacity .2s}
.btn:hover:not(:disabled){transform:translateY(-1px)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.btn.ghost{background:transparent;color:#dfe3f6;border:1px solid #3a4070}
.err{color:#ff9a9a;background:rgba(255,122,122,.1);padding:10px 14px;border-radius:8px;font-size:.9rem;margin:0 0 14px}
.score{display:flex;align-items:baseline;gap:10px;margin:4px 0 12px}
.score b{font:300 4.2rem/1 Fraunces,Georgia,serif;color:#ffd37a;font-variant-numeric:tabular-nums}
.score span{color:#a9b0d0}
.scale{position:relative;height:6px;border-radius:6px;margin-bottom:18px;background:linear-gradient(90deg,#ff7a7a,#ffb347,#7be0a4)}
.scale i{position:absolute;top:-5px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#fff;border:3px solid #10132e;box-shadow:0 0 12px rgba(255,255,255,.6)}
.facs{margin-bottom:18px}
.fac{display:grid;grid-template-columns:110px 1fr;align-items:center;gap:10px;font-size:.88rem;color:#cfd4ee;margin-bottom:9px}
.fac i{height:6px;border-radius:6px;background:#2c3260;overflow:hidden}
.fac u{display:block;height:100%;border-radius:6px;transition:width 1.2s cubic-bezier(.2,.7,.2,1)}
.tips{list-style:none;padding:0;margin:0 0 18px}
.tips li{padding:2px 0 2px 14px;border-left:2px solid #ff9a5a;margin-bottom:10px;line-height:1.5;color:#d6daf0;font-size:.93rem}
.note{font-size:.8rem;color:#8e95b8;line-height:1.5;margin:0 0 20px}
@media(max-width:900px){.stage{align-items:flex-end}}
@media(max-width:480px){.steps li span{display:none}.steps li.cur span{display:inline}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}.panel{transform:none!important}}
`;
