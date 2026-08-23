import { Mail, Phone } from "lucide-react";
import Logo from "./Logo.jsx";

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="container-xl py-14 grid md:grid-cols-3 gap-10">
        <div>
          <Logo dark size={30} />
          <p className="mt-4 text-sm text-white/60 leading-relaxed max-w-xs">
            A multimodal intelligent fall monitoring system for elderly care —
            built as a final-year research project for real-world deployment
            in care homes and hospitals.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-wide text-white/80 uppercase mb-4">
            Project
          </h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li>Multimodal Intelligent Fall Monitoring System for Elderly Care</li>
            <li>Team Code — R26_IT_051</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-wide text-white/80 uppercase mb-4">
            Contact
          </h4>
          <ul className="space-y-3 text-sm text-white/60">
            <li className="flex items-center gap-2">
              <Mail size={15} className="text-signal" />
              <a href="mailto:kavindyamallawa@gmail.com" className="hover:text-signal transition-colors">
                kavindyamallawa@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={15} className="text-signal" />
              <a href="tel:+94776032717" className="hover:text-signal transition-colors">
                +94 77 603 2717
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <p className="text-center text-xs text-white/40">
          © {new Date().getFullYear()} AegisCare · SLIIT Final Year Research Project
        </p>
      </div>
    </footer>
  );
}
