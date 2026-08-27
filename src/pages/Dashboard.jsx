import { motion } from "framer-motion";
import { Activity, MapPin, HeartPulse, BellRing } from "lucide-react";
import ModuleCard from "../components/ModuleCard.jsx";

const MODULES = [
  {
    icon: Activity,
    title: "Context-Aware Activity Recognition",
    description: "Live IMU-based fall detection with a Random Forest model and context awareness.",
    owner: "Kavindya Chathuri",
    status: "live",
    path: "/dashboard/activity-recognition"
  },
  {
    icon: MapPin,
    title: "Environmental Risk Mapping",
    description: "Smart safety zones flagging hazardous areas in the care facility.",
    owner: "Member 2",
    status: "soon",
    path: "/dashboard/environmental-risk"
  },
  {
    icon: HeartPulse,
    title: "PPG & Cardiovascular Monitoring",
    description: "Continuous heart-rate and vitals tracking for early warning signs.",
    owner: "Hirushi Divyanjalie",
    status: "live",
    path: "/dashboard/cardiovascular"
  },
  {
    icon: BellRing,
    title: "Smart Alert System",
    description: "Instant caregiver notification the moment a risk is detected.",
    owner: "Member 4",
    status: "soon",
    path: "/dashboard/alerts"
  }
];

export default function Dashboard() {
  return (
    <div className="min-h-screen pt-28 pb-20 bg-mist bg-grid-glow">
      <div className="container-xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-xs font-semibold tracking-widest text-azure uppercase">
            System overview
          </span>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-semibold text-ink">
            Select a monitoring module
          </h1>
          <p className="mt-2 text-slate max-w-lg">
            Each module is owned by a member of R26_IT_051. Only the module
            currently connected to a live device is active.
          </p>
        </motion.div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MODULES.map((m, i) => (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <ModuleCard index={i + 1} {...m} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
