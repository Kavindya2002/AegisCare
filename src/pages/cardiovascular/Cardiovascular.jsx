import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import {
  Heart,
  Activity,
  Gauge,
  Cpu,
  CheckCircle2,
  Wifi,
  WifiOff,
  BatteryMedium,
  BatteryWarning,
  Zap,
  TrendingUp,
  CalendarDays,
  PlusCircle,
  Fingerprint,
  ChevronRight
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';
const WS_URL = 'ws://localhost:8000/ws/client';

/*  DESIGN TOKENS    */
const T = {
  bg: '#060a13',
  panel: 'linear-gradient(165deg, #101d31 0%, #0a1424 100%)',
  panelFlat: '#0e1a2c',
  border: 'rgba(148,163,184,0.12)',
  borderStrong: 'rgba(148,163,184,0.22)',
  text: '#eef2f8',
  muted: '#8ba0bd',
  faint: '#5b6d87',
  cyan: '#2dd4f3',
  indigo: '#8b8ff5',
  rose: '#fb5a7e',
  amber: '#fbbf3f',
  green: '#3ddc97',
  slate: '#64748b'
};

const statusColor = (status) => {
  if (status === 'Critical' || status === 'Critical Warning') return T.rose;
  if (status === 'Risky' || status === 'Elevated Risk') return T.amber;
  if (status === 'No Finger' || status === 'No Data') return T.slate;
  return T.green;
};

/*  SHARED UI PRIMITIVES   */
const GlobalStyle = () => (
  <style>{`
    @keyframes pulseDot {
      0% { box-shadow: 0 0 0 0 rgba(61,220,151,0.55); }
      70% { box-shadow: 0 0 0 8px rgba(61,220,151,0); }
      100% { box-shadow: 0 0 0 0 rgba(61,220,151,0); }
    }
    @keyframes pulseDotRed {
      0% { box-shadow: 0 0 0 0 rgba(251,90,126,0.55); }
      70% { box-shadow: 0 0 0 8px rgba(251,90,126,0); }
      100% { box-shadow: 0 0 0 0 rgba(251,90,126,0); }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .aeg-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
    .aeg-scroll::-webkit-scrollbar-track { background: transparent; }
    .aeg-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.25); border-radius: 8px; }
    .aeg-navlink { position: relative; }
    .aeg-navlink:hover { color: #eef2f8 !important; }
    .aeg-card { animation: fadeUp 0.4s ease both; }
    .aeg-input:focus, .aeg-select:focus { outline: none; border-color: #2dd4f3 !important; box-shadow: 0 0 0 3px rgba(45,212,243,0.15); }
  `}</style>
);

const SectionHeading = ({ eyebrow, title, icon: Icon, right }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <div style={{ width: '18px', height: '2px', background: `linear-gradient(90deg, ${T.cyan}, transparent)` }} />
        <span style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.faint, fontWeight: 700 }}>
          {eyebrow}
        </span>
      </div>
      <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 700, color: T.text, display: 'flex', alignItems: 'center', gap: '10px' }}>
        {Icon && (
          <span style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'rgba(45,212,243,0.1)', border: `1px solid rgba(45,212,243,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.cyan }}>
            <Icon size={16} />
          </span>
        )}
        {title}
      </h2>
    </div>
    {right}
  </div>
);

const Card = ({ children, style, className = '' }) => (
  <div
    className={`aeg-card ${className}`}
    style={{
      background: T.panel,
      border: `1px solid ${T.border}`,
      borderRadius: '16px',
      boxShadow: '0 8px 24px -12px rgba(0,0,0,0.5)',
      ...style
    }}
  >
    {children}
  </div>
);

const StatusPill = ({ color, pulse, children }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '7px',
      padding: '6px 13px',
      borderRadius: '999px',
      fontSize: '12.5px',
      fontWeight: 600,
      color: T.text,
      background: 'rgba(255,255,255,0.04)',
      border: `1px solid ${color}55`
    }}
  >
    <span
      style={{
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        background: color,
        animation: pulse ? `${color === T.rose ? 'pulseDotRed' : 'pulseDot'} 1.8s infinite` : 'none'
      }}
    />
    {children}
  </span>
);

const VitalCard = ({ icon: Icon, label, value, unit, accent }) => (
  <Card
    style={{
      padding: '18px 20px',
      position: 'relative',
      overflow: 'hidden'
    }}
  >
    <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '100px', height: '100px', borderRadius: '50%', background: `${accent}18`, filter: 'blur(6px)' }} />
    <div style={{ display: 'flex', alignItems: 'center', gap: '9px', color: accent, fontSize: '13px', fontWeight: 700, letterSpacing: '0.02em', position: 'relative' }}>
      <span style={{ width: '30px', height: '30px', borderRadius: '9px', background: `${accent}1c`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={16} />
      </span>
      {label}
    </div>
    <div style={{ marginTop: '14px', display: 'flex', alignItems: 'baseline', gap: '6px', position: 'relative' }}>
      <span style={{ fontSize: '38px', fontWeight: 800, color: T.text, letterSpacing: '-0.02em' }}>{value}</span>
      <span style={{ fontSize: '12.5px', color: T.muted, fontWeight: 600 }}>{unit}</span>
    </div>
  </Card>
);

const ChartShell = ({ title, icon: Icon, accent, children, height = 230 }) => (
  <Card style={{ padding: '18px 18px 8px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
      <Icon size={15} color={accent} />
      <h4 style={{ margin: 0, fontSize: '14px', color: T.text, fontWeight: 700 }}>{title}</h4>
    </div>
    <div style={{ width: '100%', height }}>{children}</div>
  </Card>
);

const tooltipStyle = { backgroundColor: '#0a1424', borderColor: T.borderStrong, borderRadius: '10px', fontSize: '12px' };

/*  TOP HEADER / NAV      */
const Header = ({ serverUp, deviceUp, patientStatus }) => {

  const links = [
    { id: 'overview', label: 'Overview' },
    { id: 'trends', label: 'Research Trends' },
    { id: 'annotations', label: 'Annotations' }
  ];

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      style={{
        marginTop: 70
      }}>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          backdropFilter: 'blur(14px)',
          background: 'rgba(6,10,19,0.85)',
          borderBottom: `1px solid ${T.border}`
        }}
      >

        <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '14px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: `linear-gradient(135deg, ${T.cyan}, ${T.indigo})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 0 20px ${T.cyan}55`
                }}
              >
                <Activity size={18} color="#061019" strokeWidth={2.5} />
              </div>
              <span style={{ fontSize: '17px', fontWeight: 800, letterSpacing: '-0.01em' }}>
                <span style={{ color: T.text }}>Aegis</span>
                <span style={{ color: T.cyan }}>Care</span>
              </span>
            </div>

            <nav style={{ display: 'flex', gap: '4px' }}>
              {links.map((l) => (
                <button
                  key={l.id}
                  onClick={() => scrollTo(l.id)}
                  className="aeg-navlink"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: T.muted,
                    fontSize: '13.5px',
                    fontWeight: 600,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'color 0.15s ease'
                  }}
                >
                  {l.label}
                </button>
              ))}
            </nav>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <StatusPill color={statusColor(patientStatus)} pulse>
              Patient: {patientStatus || 'Normal'}
            </StatusPill>
            <StatusPill color={serverUp && deviceUp ? T.green : T.rose}>
              {serverUp && deviceUp ? <Wifi size={13} /> : <WifiOff size={13} />}
              {!serverUp ? 'Server Offline' : deviceUp ? 'Device Synced' : 'Device Offline'}
            </StatusPill>
          </div>
        </div>
      </div>
    </div>
  );
};

/*  OVERVIEW SECTION   */
const OverviewSection = ({ latest, connected, espConnected, ppgData, recentLogs }) => {
  const patientStatus = latest?.patient_status || 'Normal';

  return (
    <section id="overview" style={{ scrollMarginTop: '90px', padding: '48px 0 12px' }}>
      <SectionHeading
        eyebrow="Live monitoring"
        title="Cardiorespiratory Overview"
        icon={Heart}
        right={
          <div style={{ display: 'flex', gap: '8px' }}>
            <StatusPill color={latest?.finger_detected ? T.green : T.amber}>
              <Fingerprint size={13} />
              {latest?.finger_detected ? 'Finger Detected' : 'Finger Not Detected'}
            </StatusPill>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 300px) 1fr', gap: '18px', marginBottom: '18px' }}>
        {/* Patient info */}
        <Card style={{ padding: '20px' }}>
          <h4 style={{ margin: '0 0 14px 0', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: T.faint, fontWeight: 700 }}>
            Patient Information
          </h4>
          {[
            ['Name', latest?.user_id || 'Hirushi Divyanjalie'],
            ['Age', latest?.user_age || '24'],
            ['Blood Group', latest?.user_blood_type || 'O+'],
            ['Local Time', new Date().toLocaleTimeString()]
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${T.border}` }}>
              <span style={{ color: T.muted, fontSize: '13px' }}>{k}</span>
              <span style={{ color: T.text, fontSize: '13px', fontWeight: 600, fontFamily: k === 'Local Time' ? 'inherit' : 'monospace' }}>{v}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 0' }}>
            <span style={{ color: T.muted, fontSize: '13px' }}>Status</span>
            <span style={{ color: statusColor(patientStatus), fontSize: '13px', fontWeight: 700 }}>{patientStatus}</span>
          </div>
        </Card>

        {/* Vitals grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px' }}>
          <VitalCard icon={Heart} label="Heart Rate" value={latest.avg_hr ?? 0} unit="BPM" accent={T.rose} />
          <VitalCard icon={Gauge} label="Blood Pressure" value={`${latest.bp_sys ?? 120}/${latest.bp_dia ?? 80}`} unit="mmHg" accent={T.cyan} />
          <VitalCard icon={Activity} label="Pulse Interval" value={latest.pulse_interval ?? 0} unit="ms" accent={T.green} />
        </div>
      </div>

      {/* Two charts, side by side, reduced width each */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '18px' }}>
        <ChartShell title="Real-time PPG Waveform" icon={TrendingUp} accent={T.indigo} height={210}>
          <ResponsiveContainer>
            <LineChart data={ppgData}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="time" interval="preserveStartEnd" minTickGap={40} stroke={T.faint} tick={{ fontSize: 11 }} />
              <YAxis domain={['auto', 'auto']} stroke={T.faint} tick={{ fontSize: 11 }} width={36} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: T.muted }} itemStyle={{ color: T.indigo }} />
              <Line type="monotone" dataKey="ir" stroke={T.indigo} strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell title="Pulse Interval Dynamics" icon={Activity} accent={T.green} height={210}>
          <ResponsiveContainer>
            <LineChart data={ppgData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={T.border} />
              <XAxis dataKey="time" stroke={T.faint} tick={{ fontSize: 11 }} interval="preserveStartEnd" minTickGap={40} />
              <YAxis domain={['auto', 'auto']} stroke={T.faint} tick={{ fontSize: 11 }} unit=" ms" width={46} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: T.muted }} itemStyle={{ color: T.green }} />
              <Line type="monotone" dataKey="pulse_interval" stroke={T.green} strokeWidth={2} dot={{ r: 2.5, fill: T.green }} connectNulls isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartShell>
      </div>

      {/* Recent logs table */}
      <Card style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h4 style={{ margin: 0, fontSize: '14px', color: T.text, fontWeight: 700 }}>Recent Vital Logs</h4>
          <span style={{ fontSize: '11.5px', color: T.cyan, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: T.cyan, animation: 'pulseDot 1.8s infinite' }} />
            Live feed
          </span>
        </div>
        <div className="aeg-scroll" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ color: T.faint, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {['Time', 'HR (BPM)', 'Systolic', 'Diastolic', 'Pulse Int (ms)', 'Status'].map((h) => (
                  <th key={h} style={{ padding: '10px 12px', borderBottom: `1px solid ${T.border}`, fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '26px', color: T.muted }}>No data logs available yet…</td>
                </tr>
              ) : (
                recentLogs.slice(0, 20).map((log, i) => (
                  <tr key={log.id || i} style={{ borderBottom: `1px solid ${T.border}` }}>
                    <td style={{ padding: '10px 12px', color: T.muted, fontFamily: 'monospace', fontSize: '12px' }}>{log.created_at || 'N/A'}</td>
                    <td style={{ padding: '10px 12px', color: T.text, fontWeight: 600 }}>{log.heart_rate}</td>
                    <td style={{ padding: '10px 12px', color: T.text }}>{log.systolic_bp}</td>
                    <td style={{ padding: '10px 12px', color: T.text }}>{log.diastolic_bp}</td>
                    <td style={{ padding: '10px 12px', color: T.text }}>{log.pulse_interval}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11.5px', fontWeight: 700, color: '#061019', background: statusColor(log.patient_status) }}>
                        {log.patient_status || 'Normal'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
};

/*  RESEARCH TRENDS SECTION                                             */
const TrendsSection = ({ realtimeData, deviceUp }) => {
  const [longTermData, setLongTermData] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [timeframe, setTimeframe] = useState('daily');

  const fetchLogsByTimeframe = async (selectedTimeframe) => {
    try {
      const response = await fetch(`${API_BASE}/api/vital-logs/filtered?timeframe=${selectedTimeframe}`);
      const data = await response.json();

      if (Array.isArray(data) && data.length > 0) {
        setRecentLogs(data);
        const formatted = data
          .slice()
          .reverse()
          .map((item) => {
            const dateObj = new Date(item.created_at);
            const nameLabel =
              selectedTimeframe === 'daily' || selectedTimeframe === 'last20'
                ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                : dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
            return {
              name: nameLabel,
              hr: Number(item.heart_rate) || 0,
              sys: Number(item.systolic_bp) || 0,
              dia: Number(item.diastolic_bp) || 0,
              pi: Number(item.pulse_interval) || 0
            };
          });
        setLongTermData(formatted);
      } else {
        setRecentLogs([]);
        setLongTermData([]);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      setRecentLogs([]);
      setLongTermData([]);
    }
  };

  useEffect(() => {
    fetchLogsByTimeframe(timeframe);
    const interval = setInterval(() => fetchLogsByTimeframe(timeframe), 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeframe]);

  const summaryStats = useMemo(() => {
    if (!recentLogs.length) {
      return { hrRange: '0.0 - 0.0', bpRange: '0/0 - 0/0', piRange: '0 - 0', status: 'No Data', statusColor: T.slate };
    }
    const nums = (key) => recentLogs.map((l) => Number(l[key])).filter(Boolean);
    const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    const margin = 10;
    const hrs = nums('heart_rate'), sys = nums('systolic_bp'), dia = nums('diastolic_bp'), pis = nums('pulse_interval');
    const avgHr = avg(hrs), avgSys = avg(sys), avgDia = avg(dia), avgPi = avg(pis);

    const hasCritical = recentLogs.some((l) => l.patient_status === 'Critical');
    const hasRisky = recentLogs.some((l) => l.patient_status === 'Risky');
    const status = hasCritical ? 'Critical Warning' : hasRisky ? 'Elevated Risk' : 'Normal';

    return {
      hrRange: `${Math.max(0, avgHr - margin).toFixed(1)} - ${(avgHr + margin).toFixed(1)}`,
      bpRange: `${Math.max(0, Math.round(avgSys - margin))}/${Math.max(0, Math.round(avgDia - margin))} - ${Math.round(avgSys + margin)}/${Math.round(avgDia + margin)}`,
      piRange: `${Math.max(0, Math.round(avgPi - margin))} - ${Math.round(avgPi + margin)}`,
      status,
      statusColor: statusColor(status)
    };
  }, [recentLogs]);

  return (
    <section id="trends" style={{ scrollMarginTop: '90px', padding: '48px 0 12px' }}>
      <SectionHeading
        eyebrow="Longitudinal analysis"
        title="Research Trends"
        icon={TrendingUp}
        right={
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="aeg-select"
            style={{
              backgroundColor: T.panelFlat,
              color: T.cyan,
              border: `1px solid ${T.borderStrong}`,
              padding: '8px 14px',
              borderRadius: '9px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <option value="last20">Last 20 Records</option>
            <option value="daily">Daily (24h)</option>
            <option value="monthly">Monthly (30d)</option>
            <option value="lifetime">Lifetime</option>
          </select>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.1fr', gap: '18px', marginBottom: '18px' }}>
        <Card style={{ padding: '20px' }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: T.text, fontWeight: 700 }}>
            Vitals Trend <span style={{ color: T.faint, fontWeight: 600 }}>· {timeframe}</span>
          </h4>
          {longTermData.length > 0 ? (
            <div style={{ width: '100%', height: '260px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={longTermData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis dataKey="name" stroke={T.faint} tick={{ fontSize: 11 }} />
                  <YAxis stroke={T.faint} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="hr" stroke={T.rose} name="Heart Rate" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="sys" stroke={T.cyan} name="Systolic" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="dia" stroke={T.indigo} name="Diastolic" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={{ color: T.muted, textAlign: 'center', padding: '60px 0', fontSize: '13px' }}>No historical data for this timeframe.</p>
          )}
        </Card>

        <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h4 style={{ margin: '0 0 14px 0', fontSize: '13px', color: T.text, fontWeight: 700 }}>Vitals Summary Range</h4>
            {[
              ['Heart Rate', summaryStats.hrRange, 'bpm', T.rose],
              ['Blood Pressure', summaryStats.bpRange, 'mmHg', T.cyan],
              ['Pulse Interval', summaryStats.piRange, 'ms', T.green]
            ].map(([label, val, unit, c]) => (
              <div key={label} style={{ marginBottom: '14px' }}>
                <span style={{ color: T.faint, fontSize: '11.5px', display: 'block', marginBottom: '2px' }}>{label}</span>
                <strong style={{ fontSize: '16px', color: c }}>{val}</strong>
                <span style={{ fontSize: '11.5px', color: T.muted, marginLeft: '5px' }}>{unit}</span>
              </div>
            ))}
          </div>
          <div style={{ paddingTop: '12px', borderTop: `1px solid ${T.border}` }}>
            <span style={{ color: T.faint, fontSize: '11.5px', display: 'block' }}>Overall Period Risk</span>
            <strong style={{ fontSize: '15px', color: summaryStats.statusColor }}>{summaryStats.status}</strong>
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '18px' }}>
        <Card style={{ padding: '20px' }}>
          <h4 style={{ margin: '0 0 14px 0', fontSize: '14px', color: T.text, fontWeight: 700 }}>Device & Sensor Diagnostics</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
              <Cpu size={16} color={deviceUp ? T.green : T.rose} />
              ESP32 <span style={{ marginLeft: 'auto', color: deviceUp ? T.green : T.rose, fontWeight: 700 }}>{deviceUp ? 'Active' : 'Offline'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
              <CheckCircle2 size={16} color={deviceUp && realtimeData.status !== 'No Finger Detected' ? T.green : T.amber} />
              MAX30102 <span style={{ marginLeft: 'auto', color: deviceUp && realtimeData.status !== 'No Finger Detected' ? T.green : T.amber, fontWeight: 700 }}>
                {!deviceUp ? 'Offline' : realtimeData.status === 'No Finger Detected' ? 'No Finger' : 'Measuring'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
              {deviceUp && realtimeData.battery_level > 20 ? <BatteryMedium size={16} color={T.green} /> : <BatteryWarning size={16} color={T.rose} />}
              Battery
              <span style={{ marginLeft: 'auto', color: !deviceUp ? T.muted : realtimeData.battery_level > 20 ? T.green : T.rose, fontWeight: 700 }}>
                {!deviceUp ? 'N/A' : `${realtimeData.battery_level ?? 0}%`}
              </span>
              {deviceUp && realtimeData.is_charging && <Zap size={13} color={T.amber} />}
            </div>
          </div>
        </Card>

        <Card style={{ padding: '20px', maxHeight: '340px', overflowY: 'auto' }} className="aeg-scroll">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h4 style={{ margin: 0, fontSize: '14px', color: T.text, fontWeight: 700 }}>Database Records</h4>
            <span style={{ fontSize: '11.5px', color: T.cyan, fontWeight: 700 }}>{recentLogs.length} records</span>
          </div>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ color: T.faint, fontSize: '10.5px', textTransform: 'uppercase', position: 'sticky', top: 0, background: T.panelFlat }}>
                <th style={{ padding: '8px' }}>Time</th>
                <th style={{ padding: '8px' }}>HR</th>
                <th style={{ padding: '8px' }}>BP</th>
                <th style={{ padding: '8px' }}>PI</th>
                <th style={{ padding: '8px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentLogs.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: T.muted }}>No records for this timeframe.</td></tr>
              ) : (
                recentLogs.map((log, i) => (
                  <tr key={log.id || i} style={{ borderBottom: `1px solid ${T.border}` }}>
                    <td style={{ padding: '8px', color: T.muted }}>
                      {timeframe === 'daily' || timeframe === 'last20'
                        ? new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : new Date(log.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </td>
                    <td style={{ padding: '8px', color: T.text, fontWeight: 700 }}>{log.heart_rate}</td>
                    <td style={{ padding: '8px', color: T.text }}>{log.systolic_bp}/{log.diastolic_bp}</td>
                    <td style={{ padding: '8px', color: T.text }}>{log.pulse_interval}</td>
                    <td style={{ padding: '8px', color: statusColor(log.patient_status), fontWeight: 700 }}>{log.patient_status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </div>
    </section>
  );
};


/*  ANNOTATIONS SECTION                                                 */
const AnnotationsSection = () => {
const [selectedDate, setSelectedDate] = useState(
  new Date().toISOString().split('T')[0]
);
const [vitalsData, setVitalsData] = useState([]);
const [eventsData, setEventsData] = useState([]);

// Form State
const [activityType, setActivityType] = useState('Medication');
const [eventTime, setEventTime] = useState('14:02');
const [notes, setNotes] = useState('');

useEffect(() => {
  fetchAnalyticsData(selectedDate);
}, [selectedDate]);



const fetchAnalyticsData = async (date) => {
  try {
    const res = await axios.get(
      `http://localhost:8000/api/patient-activity-analytics?selected_date=${date}`
    );

    const rawVitals = res.data.vitals || [];
    const rawEvents = res.data.events || [];

    // 1. Vitals data map කිරීම (Timestamp comparison සඳහා)
    const formattedVitals = rawVitals.map((v) => ({
      ...v,
      timestampMs: new Date(v.created_at).getTime()
    }));

    const mappedVitals = formattedVitals.map((v) => {
      const matchedEvents = rawEvents.filter((ev) => {
        const evMs = new Date(ev.event_time).getTime();
        return Math.abs(evMs - v.timestampMs) < 60000;
      });

      return {
        ...v,
        events: matchedEvents.length > 0 ? matchedEvents : null
      };
    });

    setVitalsData(mappedVitals);
    setEventsData(rawEvents);
  } catch (err) {
    console.error('Data loading error:', err);
  }
};
const handleAddEvent = async (e) => {
  e.preventDefault();

  const localDateTime = new Date(`${selectedDate}T${eventTime}:00`);
  const fullTimestamp = localDateTime.toISOString();

  try {
    await axios.post('http://localhost:8000/api/patient-events', {
      event_time: fullTimestamp,
      activity_type: activityType,
      notes: notes
    });
    setNotes('');
    fetchAnalyticsData(selectedDate);
  } catch (err) {
    console.error('Event save error:', err);
  }
};

const getActivityColor = (type) => {
  switch (type) {
    case 'Exercise':
      return '#ef4444'; // Red
    case 'Medication':
      return '#3b82f6'; // Blue
    case 'Meditation':
      return '#10b981'; // Green
    case 'Sleep':
      return '#8b5cf6'; // Purple
    default:
      return '#f59e0b'; // Amber
  }
};


// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const dataPoint = payload[0].payload;
    const events = dataPoint.events;

    return (
      <div
        style={{
          backgroundColor: '#0f172a',
          border: '1px solid #334155',
          padding: '12px',
          borderRadius: '8px',
          color: '#fff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          minWidth: '200px'
        }}
      >
        <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#94a3b8' }}>
          ⏰ <strong>Time:</strong>{' '}
          {new Date(label).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px' }}>
          <span style={{ color: '#60a5fa' }}>
            Systolic BP: <strong>{dataPoint.systolic_bp} mmHg</strong>
          </span>
          <span style={{ color: '#38bdf8' }}>
            Diastolic BP: <strong>{dataPoint.diastolic_bp} mmHg</strong>
          </span>
          <span style={{ color: '#f43f5e' }}>
            Heart Rate: <strong>{dataPoint.heart_rate} bpm</strong>
          </span>
        </div>

        {events && events.length > 0 && (
          <div
            style={{
              marginTop: '10px',
              paddingTop: '8px',
              borderTop: '1px solid #334155'
            }}
          >
            {events.map((ev, idx) => (
              <div
                key={ev.id || idx}
                style={{
                  backgroundColor: '#1e293b',
                  padding: '6px 8px',
                  borderRadius: '4px',
                  marginBottom: '4px'
                }}
              >
                <p
                  style={{
                    margin: 0,
                    color: getActivityColor(ev.activity_type),
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }}
                >
                  📌 {ev.activity_type}
                </p>
                {ev.notes && (
                  <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#cbd5e1' }}>
                    {ev.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  return null;
};
return (
  <div style={{ padding: '24px', backgroundColor: '#0f172a', color: '#fff', minHeight: '100vh' }}>
    <h2>Patient Activity & Vitals Dashboard</h2>

    {/* Control Bar */}
    <div
      style={{
        display: 'flex',
        gap: '20px',
        margin: '20px 0',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        padding: '16px',
        borderRadius: '8px',
        flexWrap: 'wrap'
      }}
    >
      <div>
        <label style={{ marginRight: '10px' }}>Select Date:</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff' }}
        />
      </div>

      <form onSubmit={handleAddEvent} style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          value={activityType}
          onChange={(e) => setActivityType(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff' }}
        >
          <option value="Medication">Medication</option>
          <option value="Exercise">Exercise</option>
          <option value="Meditation">Meditation</option>
          <option value="Sleep">Sleep</option>
        </select>
        <input
          type="time"
          value={eventTime}
          onChange={(e) => setEventTime(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff' }}
          required
        />
        <input
          type="text"
          placeholder="Notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff' }}
        />
        <button
          type="submit"
          style={{
            padding: '8px 16px',
            backgroundColor: '#2563eb',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Add Event
        </button>
      </form>
    </div>

    {/* Main Analytics Chart Canvas */}
    <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', height: '480px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={vitalsData} margin={{ top: 25, right: 30, left: 10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="created_at"
            tickFormatter={(timeStr) =>
              new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
            stroke="#94a3b8"
          />
          <YAxis domain={[40, 180]} stroke="#94a3b8" />
          <Tooltip content={<CustomTooltip />} />

          {/* Vitals Data Lines */}
          <Line type="monotone" dataKey="systolic_bp" stroke="#60a5fa" name="Systolic BP" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="diastolic_bp" stroke="#38bdf8" name="Diastolic BP" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="heart_rate" stroke="#f43f5e" name="Heart Rate" strokeWidth={2} dot={false} />

          {/* Vertical Annotations for Events */}
          {vitalsData.length > 0 &&
            eventsData.map((ev) => {
              const evMs = new Date(ev.event_time).getTime();

              
              const matchedPoint = vitalsData.reduce((closest, current) => {
                const currentDiff = Math.abs(current.timestampMs - evMs);
                const closestDiff = Math.abs(closest.timestampMs - evMs);
                return currentDiff < closestDiff ? current : closest;
              }, vitalsData[0]);

              if (!matchedPoint) return null;

              return (
                <ReferenceLine
                  key={ev.id || `${ev.event_time}-${ev.activity_type}`}
                  x={matchedPoint.created_at}
                  stroke={getActivityColor(ev.activity_type)}
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  label={{
                    value: `📌 ${ev.activity_type}`,
                    position: 'top',
                    fill: getActivityColor(ev.activity_type),
                    fontSize: 12,
                    fontWeight: 'bold'
                  }}
                />
              );
            })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
);

}

/*  ROOT COMPONENT — single WebSocket + fetch loop shared across all   */
/*  sections, rendered together on one scrollable page                 */
const AegisCareDashboard = () => {
  const [latest, setLatest] = useState({ avg_hr: 0, bp_sys: 120, bp_dia: 80, pulse_interval: 0 });
  const [connected, setConnected] = useState(false);
  const [espConnected, setEspConnected] = useState(false);
  const [ppgData, setPpgData] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchRecentLogs = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/vital-logs/recent`);
        const data = await response.json();
        const formatted = data.map((log) => {
          const rawDate = log.created_at || log.timestamp;
          let formattedDateTime = 'N/A';
          if (rawDate) {
            const dateObj = new Date(rawDate);
            if (!isNaN(dateObj.getTime())) {
              formattedDateTime = `${dateObj.toLocaleDateString('en-CA')} ${dateObj.toLocaleTimeString('en-US', { hour12: false })}`;
            }
          }
          return { ...log, created_at: formattedDateTime };
        });
        setRecentLogs(formatted);
      } catch (err) {
        console.error('Error receiving data from backend:', err);
      }
    };

    fetchRecentLogs();
    const logInterval = setInterval(fetchRecentLogs, 5000);

    const ws = new WebSocket(WS_URL);
    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      const isFingerDetected = payload.ir && payload.ir > 70000;

      setEspConnected(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setEspConnected(false), 4000);

      const status = !isFingerDetected ? 'No Finger' : payload.db_avg_status || 'Normal';
      setLatest({ ...payload, finger_detected: isFingerDetected, patient_status: status });

      if (isFingerDetected) {
        setPpgData((prev) => {
          const now = new Date();
          const dateTimeString = `${now.toLocaleDateString('en-CA')} ${now.toLocaleTimeString('en-US', { hour12: false })}`;
          const next = [...prev, { time: dateTimeString, ir: payload.ir, pulse_interval: payload.pulse_interval || 0 }];
          if (next.length > 80) next.shift();
          return next;
        });
      }
    };

    return () => {
      ws.close();
      clearInterval(logInterval);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div style={{ background: T.bg, minHeight: '100vh', color: T.text, fontFamily: "'Segoe UI', Inter, Arial, sans-serif" }}>
      <GlobalStyle />
      <Header serverUp={connected} deviceUp={espConnected} patientStatus={latest?.patient_status} />

      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '0 26px' }}>
        <OverviewSection latest={latest} connected={connected} espConnected={espConnected} ppgData={ppgData} recentLogs={recentLogs} />

        <div style={{ height: '1px', background: `linear-gradient(90deg, transparent, ${T.border}, transparent)` }} />

        <TrendsSection realtimeData={latest} deviceUp={espConnected} />

        <div style={{ height: '1px', background: `linear-gradient(90deg, transparent, ${T.border}, transparent)` }} />

        <AnnotationsSection />
      </div>
    </div>
  );
};

export default AegisCareDashboard;
