import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Construction } from "lucide-react";

const TITLES = {
  "/dashboard/environmental-risk": "Environmental Risk Mapping & Smart Safety Zone System",
  "/dashboard/cardiovascular": "PPG & Cardiovascular Monitoring System",
  "/dashboard/alerts": "Smart Alert System"
};

export default function ComingSoon() {
  const navigate = useNavigate();
  const location = useLocation();
  const title = TITLES[location.pathname] || "This module";

  return (
    <div className="min-h-screen flex items-center justify-center bg-mist px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div className="w-16 h-16 rounded-2xl bg-azure/10 text-azure flex items-center justify-center mx-auto">
          <Construction size={26} />
        </div>
        <h1 className="mt-6 font-display text-2xl font-semibold text-ink">{title}</h1>
        <p className="mt-3 text-sm text-slate leading-relaxed">
          This module belongs to a teammate and hasn't been connected yet.
          Once their component is ready, it plugs into this same route.
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-azure hover:text-azure-dark"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </button>
      </motion.div>
    </div>
  );
}
