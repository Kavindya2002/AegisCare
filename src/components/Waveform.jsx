// A looping waveform line — doubles as: (a) the visual signature of the
// brand, echoed from the logo mark, and (b) a literal reference to the
// IMU signal waveforms the system analyzes. Not decorative — the subject
// of this project IS waveform analysis.
export default function Waveform({ className = "", stroke = "#00C2D1", height = 80 }) {
  const path =
    "M0,40 C40,40 40,10 80,10 C120,10 120,70 160,70 C200,70 200,20 240,20 " +
    "C280,20 280,55 320,55 C360,55 360,40 400,40 C440,40 440,10 480,10 " +
    "C520,10 520,65 560,65 C600,65 600,40 640,40 C680,40 680,25 720,25 " +
    "C760,25 760,50 800,50 C840,50 840,40 880,40 C920,40 920,15 960,15 " +
    "C1000,15 1000,45 1040,45 C1080,45 1080,40 1120,40";

  return (
    <svg
      viewBox="0 0 1120 80"
      preserveAspectRatio="none"
      className={className}
      height={height}
      width="100%"
    >
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1000"
        className="animate-pulse-line"
        opacity="0.9"
      />
    </svg>
  );
}
