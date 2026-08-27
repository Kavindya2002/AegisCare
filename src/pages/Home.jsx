import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Activity,
  MapPin,
  HeartPulse,
  BellRing,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import Waveform from "../components/Waveform.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.6, ease: "easeOut" }
  })
};

const MODULES = [
  {
    icon: Activity,
    title: "Context-Aware Activity Recognition",
    subtitle: "Elderly Fall Risk Detection",
    owner: "Member 1 — Kavindya Chathuri"
  },
  {
    icon: MapPin,
    title: "Environmental Risk Mapping",
    subtitle: "& Smart Safety Zone System",
    owner: "Member 2"
  },
  {
    icon: HeartPulse,
    title: "PPG & Cardiovascular Monitoring",
    subtitle: "Continuous vitals tracking",
    owner: "Member 3 - Hirushi Divyanjalie"
  },
  {
    icon: BellRing,
    title: "Smart Alert System",
    subtitle: "Real-time caregiver notification",
    owner: "Member 4"
  }
];

export default function Home() {
  return (
    <>
      {/* ───────────────────── HERO ───────────────────── */}
      <section id="home" className="relative pt-32 md:pt-40 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-grid-glow pointer-events-none" />
        <div className="container-xl relative grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
           

            <h1 className="mt-6 font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.08] text-ink">
              A multimodal system that watches over{" "}
              <span className="text-gradient">every fall risk</span> before it happens.
            </h1>

            <p className="mt-6 text-base md:text-lg text-slate leading-relaxed max-w-xl">
              AegisCare fuses four independent monitoring subsystems — activity
              recognition, environmental risk mapping, cardiovascular signals,
              and smart alerting — into a single intelligent platform built
              for elderly care homes and hospitals.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-ink text-white font-semibold text-sm px-6 py-3.5 rounded-full hover:bg-azure transition-colors"
              >
                Enter Dashboard <ArrowRight size={16} />
              </Link>
              <a
                href="#about"
                className="inline-flex items-center gap-2 border border-slate-light/50 text-ink font-semibold text-sm px-6 py-3.5 rounded-full hover:border-azure hover:text-azure transition-colors"
              >
                Explore the system
              </a>
            </div>
          </motion.div>

          {/* Live-style monitor mockup — echoes the actual Analyzer dashboard */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <div className="glass-dark rounded-3xl p-6 md:p-8 text-white shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-mono text-signal-soft tracking-wider">
                  LIVE FALL DETECTION · RF MODEL
                </span>
                <span className="flex items-center gap-1.5 text-xs text-signal">
                  <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" />
                  Connected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-[11px] text-white/50 uppercase tracking-wide">
                    Stability Score
                  </p>
                  <p className="font-mono text-3xl font-semibold mt-1">94%</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-[11px] text-white/50 uppercase tracking-wide">
                    Movement Magnitude
                  </p>
                  <p className="font-mono text-3xl font-semibold mt-1">1.02</p>
                </div>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-[11px] text-white/50 uppercase tracking-wide mb-2">
                  Live Prediction
                </p>
                <p className="font-display font-semibold text-signal">Standing Still</p>
                <div className="w-full h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "88%" }}
                    transition={{ duration: 1.2, delay: 0.6 }}
                    className="h-full bg-gradient-to-r from-azure to-signal"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-16">
          <Waveform className="opacity-70" />
        </div>
      </section>

      {/* ───────────────────── ABOUT ───────────────────── */}
      <section id="about" className="py-24 bg-white">
        <div className="container-xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
            className="max-w-2xl"
          >
            <span className="text-xs font-semibold tracking-widest text-azure uppercase">
              About the system
            </span>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-semibold text-ink">
              Four subsystems. One protective signal.
            </h2>
            <p className="mt-5 text-slate leading-relaxed">
              Most fall-detection tools only react after a fall happens. AegisCare
              is built to understand risk before it occurs — combining wearable
              motion data, environmental hazards, cardiovascular signals, and
              instant alerting into one coordinated system, designed for real
              deployment in elderly care facilities.
            </p>
          </motion.div>

          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MODULES.map((m, i) => (
              <motion.div
                key={m.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                className="card-surface p-6"
              >
                <span className="font-mono text-xs text-slate-light">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="w-10 h-10 rounded-lg bg-azure/10 text-azure flex items-center justify-center mt-4">
                  <m.icon size={18} />
                </div>
                <h3 className="font-display font-semibold text-ink mt-4 leading-snug">
                  {m.title}
                </h3>
                <p className="text-sm text-slate mt-1">{m.subtitle}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────── TEAM ───────────────────── */}
      <section id="team" className="py-24 bg-mist">
        <div className="container-xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <span className="text-xs font-semibold tracking-widest text-azure uppercase">
              The team
            </span>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-semibold text-ink">
              R26_IT_051
            </h2>
          </motion.div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MODULES.map((m, i) => (
              <motion.div
                key={m.owner}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                className="card-surface p-6 text-center"
              >
                <div className="w-14 h-14 rounded-full bg-ink text-white flex items-center justify-center mx-auto font-display font-semibold">
                  {m.owner.includes("—") ? "KC" : `M${i + 1}`}
                </div>
                <h3 className="font-display font-semibold text-ink mt-4">
                  {m.owner.split("—")[1]?.trim() || `Team Member ${i + 1}`}
                </h3>
                <p className="text-xs text-slate mt-1 leading-relaxed">{m.title}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────── CONTACT ───────────────────── */}
      <section id="contact" className="py-24 bg-ink text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-glow opacity-40 pointer-events-none" />
        <div className="container-xl relative grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <span className="text-xs font-semibold tracking-widest text-signal uppercase">
              Get in touch
            </span>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-semibold">
              Interested for your care home or hospital?
            </h2>
            <p className="mt-4 text-white/60 leading-relaxed max-w-md">
              We're building AegisCare for real deployment in elderly care
              facilities. Reach out for a walkthrough of the system.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
            custom={1}
            className="glass-dark rounded-2xl p-8 space-y-5"
          >
            <a
              href="mailto:kavindyamallawa@gmail.com"
              className="flex items-center gap-4 group"
            >
              <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-signal group-hover:bg-signal group-hover:text-ink transition-colors">
                <Mail size={18} />
              </span>
              <div>
                <p className="text-xs text-white/50">Email</p>
                <p className="text-sm font-medium">kavindyamallawa@gmail.com</p>
              </div>
            </a>
            <a href="tel:+94776032717" className="flex items-center gap-4 group">
              <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-signal group-hover:bg-signal group-hover:text-ink transition-colors">
                <Phone size={18} />
              </span>
              <div>
                <p className="text-xs text-white/50">Phone</p>
                <p className="text-sm font-medium">+94 77 603 2717</p>
              </div>
            </a>
          </motion.div>
        </div>
      </section>
    </>
  );
}
