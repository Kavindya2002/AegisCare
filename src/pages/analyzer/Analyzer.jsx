import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Wifi,
  WifiOff,
  Server,
  Activity,
  Gauge,
  Compass,
  History,
  AlertTriangle,
  Radio
} from "lucide-react";
import { fallApi, WINDOW_SIZE, PRED_EVERY, POLL_INTERVAL_MS } from "../../lib/fallApi.js";
import { supabase, isDatabaseConfigured } from "../../lib/supabaseClient.js";
import Avatar3D from "../../components/Avatar3D.jsx";

const CLASS_COLORS = {
  forward_fall: "#FF5A5F",
  backward_fall: "#FF5A5F",
  left_fall: "#FF5A5F",
  right_fall: "#FF5A5F",
  normal_walk: "#F5A623",
  standing_still: "#00C2D1",
  uncertain: "#93A3B0"
};

function labelText(label) {
  if (!label) return "—";
  return label.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// ───────────────────────── NAME GATE ─────────────────────────
function NameGate({ onStart }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleStart(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setSaving(true);
    // Log this monitoring session to the database (if configured).
    // See src/lib/supabaseClient.js + README for setup.
    if (supabase) {
      try {
        await supabase.from("monitoring_sessions").insert({
          wearer_name: trimmed,
          started_at: new Date().toISOString()
        });
      } catch (err) {
        console.warn("Could not log session to database:", err.message);
      }
    }
    setSaving(false);
    onStart(trimmed);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink bg-grid-glow px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-dark rounded-3xl p-9 text-white"
      >
        <div className="w-12 h-12 rounded-xl bg-signal/15 text-signal flex items-center justify-center">
          <User size={22} />
        </div>
        <h1 className="mt-6 font-display text-2xl font-semibold">
          Who's wearing the device?
        </h1>
        <p className="mt-2 text-sm text-white/60 leading-relaxed">
          Enter the name of the person currently wearing the fall-detection
          sensor. This links live readings to a session record and keeps
          history separated between different wearers.
        </p>

        <form onSubmit={handleStart} className="mt-7 space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Somasiri Perera"
            autoFocus
            className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-signal transition-colors placeholder:text-white/30"
          />
          <button
            type="submit"
            disabled={!name.trim() || saving}
            className="w-full bg-signal text-ink font-semibold text-sm py-3.5 rounded-xl hover:bg-signal-soft transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? "Starting session…" : "Start Live Monitoring"}
          </button>
        </form>

        {!isDatabaseConfigured && (
          <p className="mt-4 text-[11px] text-white/35 leading-relaxed">
            Database not connected — sessions won't be saved. See README to
            connect Supabase.
          </p>
        )}
      </motion.div>
    </div>
  );
}

// ───────────────────────── PANEL SHELL ─────────────────────────
function Panel({ title, icon: Icon, children, className = "" }) {
  return (
    <div className={`card-surface p-5 ${className}`}>
      <div className="flex items-center gap-2 mb-4">
        <Icon size={15} className="text-azure" />
        <h3 className="text-[11px] font-semibold tracking-widest text-slate uppercase">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

// ───────────────────────── LIVE DASHBOARD ─────────────────────────
function LiveDashboard({ wearerName, onEndSession }) {
  const [serverStatus, setServerStatus] = useState("connecting"); // connecting | ok | offline
  const [classes, setClasses] = useState([]);
  const [sensor, setSensor] = useState({ ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0, mag: 0 });
  const [prediction, setPrediction] = useState(null); // { label, confidence, probabilities, context, human_message }
  const [history, setHistory] = useState([]);

  const bufferRef = useRef([]);
  const sampleCountRef = useRef(0);

  // Poll /health every 4s
  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        const res = await fallApi.health();
        if (!cancelled) {
          setServerStatus("ok");
          setClasses(res.classes || []);
        }
      } catch {
        if (!cancelled) setServerStatus("offline");
      }
    }
    check();
    const id = setInterval(check, 4000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  // Poll /latest every 100ms, build sliding window, call /predict every 10 samples
  useEffect(() => {
    let cancelled = false;

    async function tick() {
      try {
        const data = await fallApi.latest();
        if (cancelled || !data || data.ax === undefined) return;

        setSensor(data);

        bufferRef.current.push(data);
        if (bufferRef.current.length > WINDOW_SIZE) {
          bufferRef.current.shift();
        }
        sampleCountRef.current += 1;

        if (
          bufferRef.current.length === WINDOW_SIZE &&
          sampleCountRef.current % PRED_EVERY === 0
        ) {
          const res = await fallApi.predict(bufferRef.current);
          if (cancelled) return;
          setPrediction(res);
          setHistory((prev) => [
            { ...res, time: new Date().toLocaleTimeString() },
            ...prev.slice(0, 19)
          ]);
        }
      } catch {
        // network hiccup - keep polling silently
      }
    }

    const id = setInterval(tick, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  // Same axis remap the original Analyzer.html / DataCollector.html used,
  // matching how the sensor is physically mounted: x=-az, y=ax, z=ay
  const rx = -(sensor.az || 0);
  const ry = sensor.ax || 0;
  const rz = sensor.ay || 0;
  const pitch = (Math.atan2(rx, Math.sqrt(ry * ry + rz * rz)) * 180) / Math.PI;
  const roll = (Math.atan2(ry, rz) * 180) / Math.PI;
  const sway = Math.abs(sensor.gx || 0) + Math.abs(sensor.gy || 0);
  const stabilityScore = Math.max(0, Math.round(100 - Math.min(sway * 1.5, 100)));
  const magPct = Math.min((sensor.mag || 0) * 8 * 100, 100);
  const isFall = prediction?.label?.includes("fall");
  const accentColor = prediction ? CLASS_COLORS[prediction.label] || "#93A3B0" : "#93A3B0";

  return (
    <div className="min-h-screen bg-mist pb-16">
      {/* Fall alert flash */}
      <AnimatePresence>
        {isFall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.35, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, repeat: 2 }}
            className="fixed inset-0 bg-coral pointer-events-none z-40"
          />
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div className="bg-ink text-white pt-24 pb-8">
        <div className="container-xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={onEndSession}
              className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white mb-3"
            >
              <ArrowLeft size={14} /> End session
            </button>
            <h1 className="font-display text-2xl font-semibold">
              Monitoring <span className="text-signal">{wearerName}</span>
            </h1>
            <p className="text-xs text-white/50 mt-1 font-mono">
              LIVE FALL DETECTION · RF MODEL · WINDOW {WINDOW_SIZE}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
                serverStatus === "ok"
                  ? "bg-signal/15 text-signal"
                  : "bg-coral/15 text-coral"
              }`}
            >
              {serverStatus === "ok" ? <Wifi size={13} /> : <WifiOff size={13} />}
              {serverStatus === "ok" ? "Connected via Flask API" : "Server disconnected"}
            </span>
          </div>
        </div>
      </div>

      <div className="container-xl -mt-4">
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 mt-8">
          {/* MQTT / connectivity status */}
          <Panel title="MQTT Status" icon={Radio}>
            <p className="text-lg font-display font-semibold text-ink">
              {serverStatus === "ok" ? "Connected via Flask API" : "Waiting for server…"}
            </p>
            <p className="text-xs text-slate mt-1">
              server.py bridges HiveMQ MQTT → REST for this dashboard.
            </p>
          </Panel>

          {/* Prediction server */}
          <Panel title="Prediction Server" icon={Server}>
            <p className="text-lg font-display font-semibold text-ink">
              {serverStatus === "ok"
                ? `Server OK · ${classes.length} classes`
                : "Server offline — run server.py"}
            </p>
          </Panel>

          {/* Live Prediction */}
          <Panel title="Live Prediction" icon={Activity} className="xl:row-span-2">
            <p
              className="font-display text-2xl font-semibold"
              style={{ color: accentColor }}
            >
              {labelText(prediction?.label)}
            </p>
            <p className="text-xs text-slate mt-1">
              confidence {prediction ? Math.round(prediction.confidence * 100) : 0}%
            </p>

            <div className="mt-5 space-y-2.5">
              {classes.map((cls) => {
                const p = prediction?.probabilities?.[cls] || 0;
                return (
                  <div key={cls}>
                    <div className="flex justify-between text-[11px] text-slate mb-1">
                      <span>{labelText(cls)}</span>
                      <span className="font-mono">{Math.round(p * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-light/20 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${p * 100}%` }}
                        transition={{ duration: 0.3 }}
                        className="h-full rounded-full"
                        style={{ background: CLASS_COLORS[cls] || "#0078D4" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          {/* Context Awareness */}
          <Panel title="Context Awareness" icon={AlertTriangle}>
            {prediction?.context ? (
              <div className="space-y-2 text-sm">
                <p className="text-ink">
                  <span className="text-slate">Previous activity: </span>
                  {labelText(prediction.context.previous_activity)}
                </p>
                <p className="text-ink">
                  <span className="text-slate">Stability: </span>
                  {labelText(prediction.context.stability)}
                </p>
                <p className="text-ink">
                  <span className="text-slate">Fall direction: </span>
                  {labelText(prediction.context.direction)}
                </p>
                <p className="text-xs text-slate mt-3 italic leading-relaxed">
                  {prediction.human_message}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-light">Waiting for enough data…</p>
            )}
          </Panel>

          {/* Prediction History */}
          <Panel title="Prediction History" icon={History} className="xl:row-span-2">
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {history.length === 0 && (
                <p className="text-sm text-slate-light">No predictions yet.</p>
              )}
              {history.map((h, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-xs border-b border-slate-light/15 pb-2"
                >
                  <span className="font-mono text-slate-light">{h.time}</span>
                  <span
                    className="font-semibold px-2 py-0.5 rounded-full text-[10px]"
                    style={{
                      color: CLASS_COLORS[h.label] || "#93A3B0",
                      background: `${CLASS_COLORS[h.label] || "#93A3B0"}18`
                    }}
                  >
                    {labelText(h.label)}
                  </span>
                  <span className="text-slate-light">{Math.round(h.confidence * 100)}%</span>
                </div>
              ))}
            </div>
          </Panel>

          {/* Movement Magnitude */}
          <Panel title="Movement Magnitude" icon={Gauge}>
            <p className="font-mono text-3xl font-semibold text-ink">
              {(sensor.mag || 0).toFixed(2)}
            </p>
            <div className="w-full h-1.5 bg-slate-light/20 rounded-full mt-3 overflow-hidden">
              <motion.div
                animate={{ width: `${magPct}%` }}
                transition={{ duration: 0.15 }}
                className="h-full bg-gradient-to-r from-azure to-signal"
              />
            </div>
          </Panel>

          {/* Stability Score */}
          <Panel title="Stability Score" icon={Gauge}>
            <p className="font-mono text-3xl font-semibold text-ink">{stabilityScore}%</p>
            <p className="text-xs text-slate-light mt-1">Lower = unstable movement</p>
            <div className="w-full h-1.5 bg-slate-light/20 rounded-full mt-3 overflow-hidden">
              <motion.div
                animate={{ width: `${stabilityScore}%` }}
                transition={{ duration: 0.15 }}
                className="h-full bg-signal"
              />
            </div>
          </Panel>

          {/* Body Orientation — full 3D avatar, ported from the original Analyzer.html */}
          <Panel
            title="Body Orientation"
            icon={Compass}
            className="md:col-span-2 xl:col-span-2 xl:row-span-2"
          >
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-mist rounded-lg p-3 text-center">
                <p className="text-[10px] text-slate-light uppercase">Pitch</p>
                <p className="font-mono text-lg font-semibold text-ink">
                  {pitch.toFixed(1)}°
                </p>
              </div>
              <div className="bg-mist rounded-lg p-3 text-center">
                <p className="text-[10px] text-slate-light uppercase">Roll</p>
                <p className="font-mono text-lg font-semibold text-ink">
                  {roll.toFixed(1)}°
                </p>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-[#080c10] h-72">
              {/* HUD readout, top-left — same style as the original viewer */}
              <div className="absolute top-3 left-3 z-10 font-mono text-[11px] leading-5 text-[#33ff99] pointer-events-none">
                <p>PITCH {pitch.toFixed(1)}°</p>
                <p>ROLL {roll.toFixed(1)}°</p>
                <p>MAG {(sensor.mag || 0).toFixed(2)}</p>
              </div>

              <Avatar3D sensor={sensor} label={prediction?.label} />

              {/* Label + confidence caption, bottom-center — same style as the original viewer */}
              <div className="absolute bottom-4 left-0 right-0 z-10 text-center pointer-events-none">
                <p
                  className="font-display font-semibold tracking-wide text-lg"
                  style={{ color: accentColor }}
                >
                  {labelText(prediction?.label) || "—"}
                </p>
                {prediction && (
                  <p className="text-[11px] text-white/50 mt-0.5">
                    confidence {Math.round(prediction.confidence * 100)}%
                  </p>
                )}
              </div>
            </div>
          </Panel>

          {/* Sensor Data */}
          <Panel title="Sensor Data" icon={Activity}>
            <div className="grid grid-cols-3 gap-2 font-mono text-center">
              {["ax", "ay", "az", "gx", "gy", "gz"].map((k) => (
                <div key={k} className="bg-mist rounded-lg py-2.5">
                  <p className="text-[10px] text-slate-light uppercase">{k}</p>
                  <p className="text-sm font-semibold text-ink">
                    {(sensor[k] ?? 0).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── PAGE ─────────────────────────
export default function Analyzer() {
  const [wearerName, setWearerName] = useState(null);
  const navigate = useNavigate();

  const handleEndSession = useCallback(() => {
    setWearerName(null);
  }, []);

  if (!wearerName) {
    return <NameGate onStart={setWearerName} />;
  }

  return <LiveDashboard wearerName={wearerName} onEndSession={handleEndSession} />;
}
