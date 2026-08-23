export default function Logo({ size = 36, withWordmark = true, dark = false }) {
  return (
    <div className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M32 4 L56 14 V30 C56 46 46 56 32 60 C18 56 8 46 8 30 V14 Z"
          fill={dark ? "#F7FAFC" : "#0B1F33"}
        />
        <path
          d="M32 4 L56 14 V30 C56 46 46 56 32 60 C18 56 8 46 8 30 V14 Z"
          fill="none"
          stroke="#0078D4"
          strokeWidth="2"
        />
        <path
          d="M14 32 H24 L28 22 L34 42 L38 32 H50"
          fill="none"
          stroke="#00C2D1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withWordmark && (
        <span
          className={`font-display font-semibold tracking-tight text-lg ${
            dark ? "text-white" : "text-ink"
          }`}
        >
          Aegis<span className="text-azure">Care</span>
        </span>
      )}
    </div>
  );
}
