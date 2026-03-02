import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase.js";

// ─── Map DB rows to app format ────────────────────────────────────────────────
function toStat(row) {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.date,
    goals: row.goals ?? 0,
    assists: row.assists ?? 0,
    shotAttempts: row.shot_attempts ?? 0,
    wristShots: row.wrist_shots ?? 0,
    slapShots: row.slap_shots ?? 0,
    backhandShots: row.backhand_shots ?? 0,
    opponent: row.opponent ?? "",
  };
}

function toUser(profile, email = "") {
  return {
    id: profile.id,
    name: profile.name ?? "Player",
    email,
    number: profile.number ?? 0,
  };
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0a1628;
    --navy2: #112040;
    --navy3: #1a3060;
    --navy4: #243a6e;
    --white: #ffffff;
    --offwhite: #f4f6fb;
    --border: #dce3f0;
    --border-dark: #1e3460;
    --text: #0a1628;
    --muted: #6b7fa8;
    --gold: #f0b429;
    --radius: 10px;
    --shadow: 0 2px 12px rgba(10,22,40,0.08);
    --shadow-lg: 0 8px 32px rgba(10,22,40,0.14);
  }

  body { background: var(--offwhite); color: var(--text); font-family: 'Inter', sans-serif; min-height: 100vh; }

  /* ─── LOGIN ─────────────────────────────────────────────── */
  .login-page {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .login-left {
    background: var(--navy);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 60px 48px;
    position: relative;
    overflow: hidden;
  }

  .login-left::before {
    content: '';
    position: absolute;
    width: 500px; height: 500px;
    border-radius: 50%;
    border: 60px solid rgba(255,255,255,0.03);
    top: -150px; right: -150px;
  }
  .login-left::after {
    content: '';
    position: absolute;
    width: 400px; height: 400px;
    border-radius: 50%;
    border: 40px solid rgba(255,255,255,0.04);
    bottom: -100px; left: -120px;
  }

  .team-badge {
    width: 110px; height: 110px;
    border-radius: 50%;
    background: var(--white);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-bottom: 28px;
    position: relative;
    z-index: 1;
    box-shadow: 0 0 0 8px rgba(255,255,255,0.08);
  }

  .team-badge-star { font-size: 28px; line-height: 1; }
  .team-badge-name {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 22px;
    letter-spacing: 3px;
    color: var(--navy);
    line-height: 1;
    margin-top: 2px;
  }

  .login-headline {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 52px;
    letter-spacing: 4px;
    color: var(--white);
    text-align: center;
    line-height: 1;
    position: relative;
    z-index: 1;
  }

  .login-tagline {
    color: rgba(255,255,255,0.4);
    font-size: 13px;
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-top: 10px;
    position: relative;
    z-index: 1;
  }

  .login-divider {
    width: 40px; height: 3px;
    background: var(--gold);
    margin: 24px 0;
    position: relative;
    z-index: 1;
  }

  .login-stat-row {
    display: flex;
    gap: 32px;
    position: relative;
    z-index: 1;
  }

  .login-stat { text-align: center; }
  .login-stat-num { font-family: 'Bebas Neue', sans-serif; font-size: 36px; color: var(--white); line-height: 1; }
  .login-stat-label { font-size: 10px; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }

  .login-right {
    background: var(--white);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 60px 48px;
  }

  .login-form-wrap { width: 100%; max-width: 380px; }

  .login-form-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 32px;
    letter-spacing: 2px;
    color: var(--navy);
    margin-bottom: 4px;
  }

  .login-form-sub { font-size: 13px; color: var(--muted); margin-bottom: 36px; }

  .field { margin-bottom: 18px; }
  .field label { display: block; font-size: 11px; font-weight: 600; color: var(--muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .field input {
    width: 100%;
    background: var(--offwhite);
    border: 1.5px solid var(--border);
    border-radius: var(--radius);
    color: var(--text);
    padding: 12px 14px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: border-color 0.2s, background 0.2s;
  }
  .field input:focus { border-color: var(--navy3); background: var(--white); }

  .btn-login {
    width: 100%;
    background: var(--navy);
    color: var(--white);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    letter-spacing: 2px;
    border: none;
    border-radius: var(--radius);
    padding: 14px;
    cursor: pointer;
    margin-top: 8px;
    transition: background 0.2s, transform 0.1s;
  }
  .btn-login:hover { background: var(--navy3); }
  .btn-login:active { transform: scale(0.98); }

  .login-hint { font-size: 12px; color: var(--muted); margin-top: 16px; text-align: center; }
  .login-hint span { color: var(--navy); font-weight: 600; }
  .login-hint .toggle-link { color: var(--navy3); cursor: pointer; text-decoration: underline; }

  .error-msg {
    background: #fff0f0;
    border: 1.5px solid #fca5a5;
    color: #c0392b;
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 13px;
    margin-bottom: 16px;
  }

  /* ─── DASHBOARD ──────────────────────────────────────────── */
  .app { display: flex; min-height: 100vh; background: var(--offwhite); }

  .sidebar {
    width: 240px;
    background: var(--navy);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    position: sticky;
    top: 0;
    height: 100vh;
  }

  .sidebar-header {
    padding: 28px 24px 20px;
    border-bottom: 1px solid var(--border-dark);
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .sidebar-badge {
    width: 42px; height: 42px;
    border-radius: 50%;
    background: var(--white);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .sidebar-badge-inner {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 16px;
    letter-spacing: 1px;
    color: var(--navy);
    line-height: 1;
  }

  .sidebar-team-name {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 24px;
    letter-spacing: 3px;
    color: var(--white);
    line-height: 1;
  }

  .sidebar-team-sub {
    font-size: 10px;
    color: rgba(255,255,255,0.35);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-top: 1px;
  }

  .nav { margin-top: 12px; flex: 1; padding: 0 12px; }

  .nav-section-label {
    font-size: 10px;
    font-weight: 600;
    color: rgba(255,255,255,0.25);
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 16px 12px 6px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 12px;
    font-size: 14px;
    font-weight: 500;
    color: rgba(255,255,255,0.55);
    cursor: pointer;
    border-radius: 8px;
    transition: all 0.15s;
    margin-bottom: 2px;
  }
  .nav-item:hover { background: rgba(255,255,255,0.06); color: var(--white); }
  .nav-item.active { background: rgba(255,255,255,0.1); color: var(--white); }
  .nav-item.active .nav-dot { background: var(--gold); }

  .nav-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: transparent;
    margin-left: auto;
    transition: background 0.15s;
  }

  .sidebar-user {
    padding: 16px;
    border-top: 1px solid var(--border-dark);
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .avatar {
    width: 36px; height: 36px;
    border-radius: 50%;
    background: var(--white);
    color: var(--navy);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 14px;
    letter-spacing: 1px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    font-weight: 700;
  }
  .avatar.sm { width: 30px; height: 30px; font-size: 12px; }
  .avatar.a2 { background: var(--gold); color: var(--navy); }
  .avatar.a3 { background: var(--navy3); color: var(--white); border: 2px solid rgba(255,255,255,0.15); }

  .user-name { font-size: 13px; font-weight: 600; color: var(--white); }
  .user-role { font-size: 11px; color: rgba(255,255,255,0.35); }

  .logout-btn {
    margin-left: auto;
    background: none;
    border: none;
    color: rgba(255,255,255,0.3);
    cursor: pointer;
    font-size: 14px;
    padding: 6px;
    border-radius: 6px;
    transition: color 0.15s;
    flex-shrink: 0;
  }
  .logout-btn:hover { color: rgba(255,255,255,0.7); }

  /* ─── MAIN ───────────────────────────────────────────────── */
  .main { flex: 1; padding: 36px; overflow-y: auto; }

  .topbar {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .page-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 38px;
    letter-spacing: 2px;
    color: var(--navy);
    line-height: 1;
  }

  .page-sub { font-size: 13px; color: var(--muted); margin-top: 4px; }

  .date-badge {
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: 8px;
    padding: 8px 14px;
    font-size: 12px;
    color: var(--muted);
    font-weight: 500;
  }

  /* ─── STAT CARDS ─────────────────────────────────────────── */
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }

  .kpi-card {
    background: var(--white);
    border-radius: 12px;
    padding: 22px 24px;
    box-shadow: var(--shadow);
    border: 1.5px solid var(--border);
    position: relative;
    overflow: hidden;
  }

  .kpi-card.featured { background: var(--navy); border-color: var(--navy); }

  .kpi-card::after {
    content: '';
    position: absolute;
    bottom: 0; right: 0;
    width: 60px; height: 60px;
    border-radius: 50% 0 0 0;
    opacity: 0.05;
  }

  .kpi-card.c-navy::after { background: var(--navy); opacity: 0.06; }
  .kpi-card.c-gold::after { background: var(--gold); opacity: 0.15; }

  .kpi-icon {
    width: 32px; height: 32px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
    margin-bottom: 14px;
  }
  .kpi-icon.navy { background: rgba(10,22,40,0.07); }
  .kpi-icon.gold { background: rgba(240,180,41,0.15); }
  .kpi-icon.red { background: rgba(220,38,38,0.08); }
  .kpi-icon.green { background: rgba(34,197,94,0.1); }

  .kpi-label { font-size: 11px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
  .kpi-label.on-dark { color: rgba(255,255,255,0.5); }

  .kpi-value {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 44px;
    color: var(--navy);
    line-height: 1;
    letter-spacing: 1px;
  }
  .kpi-value.on-dark { color: var(--white); }
  .kpi-value.gold { color: var(--gold); }

  /* ─── SECTION ────────────────────────────────────────────── */
  .section-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
  }

  .section-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    letter-spacing: 1.5px;
    color: var(--navy);
  }

  .section-line { flex: 1; height: 1.5px; background: var(--border); }

  /* ─── TABLE ──────────────────────────────────────────────── */
  .card {
    background: var(--white);
    border-radius: 12px;
    box-shadow: var(--shadow);
    border: 1.5px solid var(--border);
    overflow: hidden;
    margin-bottom: 28px;
  }

  table { width: 100%; border-collapse: collapse; }

  thead th {
    padding: 12px 18px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--muted);
    text-align: left;
    background: var(--offwhite);
    border-bottom: 1.5px solid var(--border);
  }

  tbody td {
    padding: 14px 18px;
    font-size: 13px;
    border-bottom: 1px solid var(--border);
  }

  tbody tr:last-child td { border-bottom: none; }
  tbody tr:hover td { background: rgba(10,22,40,0.02); }

  .rank-num {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 18px;
    color: var(--muted);
    width: 30px;
    display: inline-block;
    text-align: center;
  }

  .rank-num.top { color: var(--navy); }

  .player-cell { display: flex; align-items: center; gap: 12px; }
  .player-number {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 12px;
    color: var(--muted);
    min-width: 20px;
  }
  .player-name { font-weight: 600; font-size: 14px; }
  .you-tag {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--navy3);
    background: rgba(10,22,40,0.07);
    padding: 2px 7px;
    border-radius: 100px;
  }

  .stat-num {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    color: var(--navy);
  }

  .stat-num.gold { color: var(--gold); }

  .pill {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 100px;
    font-size: 12px;
    font-weight: 600;
  }

  .pill-navy { background: var(--navy); color: var(--white); }
  .pill-gold { background: rgba(240,180,41,0.15); color: #b07d00; }
  .pill-blue { background: rgba(10,22,40,0.07); color: var(--navy3); }

  /* ─── SHOT BAR ───────────────────────────────────────────── */
  .shot-bars { display: flex; gap: 6px; align-items: center; }
  .shot-bar-wrap { display: flex; flex-direction: column; align-items: center; gap: 3px; }
  .shot-bar-track {
    width: 10px; height: 32px;
    background: var(--offwhite);
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    align-items: flex-end;
    border: 1px solid var(--border);
  }
  .shot-bar-fill { width: 100%; border-radius: 4px; transition: height 0.4s ease; }
  .shot-bar-fill.w { background: var(--navy); }
  .shot-bar-fill.s { background: var(--gold); }
  .shot-bar-fill.b { background: #94a3b8; }
  .shot-bar-label { font-size: 9px; color: var(--muted); font-weight: 600; }

  /* ─── FORM ───────────────────────────────────────────────── */
  .form-section { padding: 24px; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .form-field label {
    display: block;
    font-size: 11px;
    font-weight: 600;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 7px;
  }
  .form-field input {
    width: 100%;
    background: var(--offwhite);
    border: 1.5px solid var(--border);
    border-radius: 8px;
    color: var(--text);
    padding: 11px 13px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: border-color 0.2s, background 0.2s;
  }
  .form-field input:focus { border-color: var(--navy3); background: var(--white); }
  .form-divider {
    grid-column: 1 / -1;
    border: none;
    border-top: 1.5px solid var(--border);
    margin: 4px 0;
  }
  .form-subsection-label {
    grid-column: 1 / -1;
    font-size: 11px;
    font-weight: 700;
    color: var(--navy);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .form-3col { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 18px; }

  .btn-submit {
    grid-column: 1 / -1;
    background: var(--navy);
    color: var(--white);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    letter-spacing: 2px;
    border: none;
    border-radius: var(--radius);
    padding: 14px 32px;
    cursor: pointer;
    width: fit-content;
    transition: background 0.2s, transform 0.1s;
  }
  .btn-submit:hover { background: var(--navy3); }
  .btn-submit:active { transform: scale(0.98); }

  .success-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    background: #f0fdf4;
    border: 1.5px solid #86efac;
    color: #166534;
    border-radius: 8px;
    padding: 12px 16px;
    font-size: 13px;
    font-weight: 500;
    margin: 0 24px 20px;
  }

  /* ─── EMPTY ──────────────────────────────────────────────── */
  .empty-state {
    padding: 48px;
    text-align: center;
    color: var(--muted);
    font-size: 13px;
  }
  .empty-state-icon { font-size: 32px; margin-bottom: 12px; }
  .empty-state-title { font-family: 'Bebas Neue', sans-serif; font-size: 20px; letter-spacing: 1px; color: var(--navy); margin-bottom: 4px; }

  /* ─── RESPONSIVE ─────────────────────────────────────────── */
  @media (max-width: 768px) {
    .login-page { grid-template-columns: 1fr; }
    .login-left { display: none; }
    .kpi-row { grid-template-columns: 1fr 1fr; }
  }
`;

// ─── Shot mini-bar ────────────────────────────────────────────────────────────
function ShotBars({ wrist, slap, backhand }) {
  const max = Math.max(wrist, slap, backhand, 1);
  return (
    <div className="shot-bars">
      {[["W", wrist, "w"], ["S", slap, "s"], ["B", backhand, "b"]].map(([label, val, cls]) => (
        <div key={label} className="shot-bar-wrap">
          <div className="shot-bar-track">
            <div className={`shot-bar-fill ${cls}`} style={{ height: `${(val / max) * 100}%` }} />
          </div>
          <span className="shot-bar-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState([]);
  const [tab, setTab] = useState("dashboard");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [signupMode, setSignupMode] = useState(false);
  const [signupName, setSignupName] = useState("");
  const [signupNumber, setSignupNumber] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    date: today,
    opponent: "",
    goals: 0,
    assists: 0,
    shotAttempts: 0,
    wristShots: 0,
    slapShots: 0,
    backhandShots: 0,
  });

  const loadData = async () => {
    const { data: profiles } = await supabase.from("profiles").select("*");
    const { data: gameStats } = await supabase.from("game_stats").select("*");
    setUsers((profiles ?? []).map((p) => toUser(p)));
    setStats((gameStats ?? []).map(toStat));
  };

  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        setCurrentUser(toUser(profile ?? { id: session.user.id, name: "Player", number: 0 }, session.user.email ?? ""));
        await loadData();
        setView("dashboard");
      }
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        setCurrentUser(toUser(profile ?? { id: session.user.id, name: "Player", number: 0 }, session.user.email ?? ""));
        await loadData();
        setView("dashboard");
      } else if (event === "SIGNED_OUT") {
        setCurrentUser(null);
        setUsers([]);
        setStats([]);
        setView("login");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const goToDashboard = async (session) => {
    if (!session?.user) return;
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();
    setCurrentUser(toUser(profile ?? { id: session.user.id, name: "Player", number: 0 }, session.user.email ?? ""));
    await loadData();
    setTab("dashboard");
    setView("dashboard");
  };

  const handleLogin = async () => {
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const url = import.meta.env.VITE_SUPABASE_URL || "";
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
      if (!url || !key || url.includes("your-project") || key.includes("your_anon")) {
        setLoginError("Supabase not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env and restart the dev server.");
        setIsLoggingIn(false);
        return;
      }
      if (signupMode) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: pass,
          options: {
            data: { name: signupName.trim() || email.split("@")[0], number: +signupNumber || 0 },
          },
        });
        if (error) {
          setLoginError(error.message);
          setIsLoggingIn(false);
          return;
        }
        if (data.user && !data.session) {
          setLoginError("Check your email to confirm signup, then sign in.");
          setIsLoggingIn(false);
          return;
        }
        if (data.session) {
          await goToDashboard(data.session);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: pass,
        });
        if (error) {
          setLoginError(error.message);
          setIsLoggingIn(false);
          return;
        }
        if (data.session) {
          await goToDashboard(data.session);
        }
      }
    } catch (err) {
      setLoginError(err?.message || "Something went wrong. Check the browser console.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setEmail("");
    setPass("");
    setLoginError("");
  };

  const handleAdd = async () => {
    const { error } = await supabase.from("game_stats").insert({
      user_id: currentUser.id,
      date: form.date,
      opponent: form.opponent || null,
      goals: +form.goals,
      assists: +form.assists,
      shot_attempts: +form.shotAttempts,
      wrist_shots: +form.wristShots,
      slap_shots: +form.slapShots,
      backhand_shots: +form.backhandShots,
    });
    if (error) {
      setLoginError(error.message);
      return;
    }
    await loadData();
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 4000);
    setForm({
      date: today,
      opponent: "",
      goals: 0,
      assists: 0,
      shotAttempts: 0,
      wristShots: 0,
      slapShots: 0,
      backhandShots: 0,
    });
  };

  // Aggregates
  const userTotals = users
    .map((u) => {
      const us = stats.filter((s) => s.userId === u.id);
      const g = us.reduce((a, s) => a + s.goals, 0);
      const sh = us.reduce((a, s) => a + s.shotAttempts, 0);
      return {
        ...u,
        games: us.length,
        goals: g,
        assists: us.reduce((a, s) => a + s.assists, 0),
        shots: sh,
        pct: sh ? Math.round((g / sh) * 100) : 0,
      };
    })
    .sort((a, b) => b.goals + b.assists - (a.goals + a.assists));

  const myHistory = stats
    .filter((s) => s.userId === currentUser?.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const teamGoals = stats.reduce((a, s) => a + s.goals, 0);
  const teamAssists = stats.reduce((a, s) => a + s.assists, 0);
  const teamShots = stats.reduce((a, s) => a + s.shotAttempts, 0);
  const teamPct = teamShots ? Math.round((teamGoals / teamShots) * 100) : 0;

  const myTotals = userTotals.find((u) => u.id === currentUser?.id);

  const getInitials = (name) =>
    (name ?? "")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";
  const avatarClass = (idx) => ["", "a2", "a3"][idx % 3];

  if (loading)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          background: "#0a1628",
        }}
      >
        <div style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: 28, letterSpacing: 4, color: "#fff" }}>
          NOVA
        </div>
      </div>
    );

  return (
    <>
      <style>{css}</style>

      {/* ─── LOGIN ──────────────────────────────────────────── */}
      {view === "login" && (
        <div className="login-page">
          <div className="login-left">
            <div className="team-badge">
              <span className="team-badge-star">★</span>
              <span className="team-badge-name">NOVA</span>
            </div>
            <div className="login-headline">
              NOVA
              <br />
              FLOORBALL
            </div>
            <div className="login-tagline">Member Statistics Portal</div>
            <div className="login-divider" />
            <div className="login-stat-row">
              <div className="login-stat">
                <div className="login-stat-num">{teamGoals}</div>
                <div className="login-stat-label">Goals</div>
              </div>
              <div className="login-stat">
                <div className="login-stat-num">{teamShots}</div>
                <div className="login-stat-label">Shots</div>
              </div>
              <div className="login-stat">
                <div className="login-stat-num">{users.length}</div>
                <div className="login-stat-label">Players</div>
              </div>
            </div>
          </div>

          <div className="login-right">
            <div className="login-form-wrap">
              <div className="login-form-title">{signupMode ? "CREATE ACCOUNT" : "SIGN IN"}</div>
              <div className="login-form-sub">
                {signupMode ? "Join the team statistics portal" : "Access your team statistics dashboard"}
              </div>
              {loginError && <div className="error-msg">{loginError}</div>}
              {signupMode && (
                <>
                  <div className="field">
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Alex Lindgren"
                    />
                  </div>
                  <div className="field">
                    <label>Jersey Number</label>
                    <input
                      type="number"
                      min="0"
                      value={signupNumber}
                      onChange={(e) => setSignupNumber(e.target.value)}
                      placeholder="7"
                    />
                  </div>
                </>
              )}
              <div className="field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@nova.com"
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
              </div>
              <div className="field">
                <label>Password</label>
                <input
                  type="password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="••••••••"
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
              </div>
              <button type="button" className="btn-login" onClick={handleLogin} disabled={isLoggingIn}>
                {isLoggingIn ? "Signing in…" : signupMode ? "SIGN UP →" : "SIGN IN →"}
              </button>
              <div className="login-hint">
                {signupMode ? (
                  <>
                    Already have an account?{" "}
                    <span className="toggle-link" onClick={() => { setSignupMode(false); setLoginError(""); }}>Sign in</span>
                  </>
                ) : (
                  <>
                    New player?{" "}
                    <span className="toggle-link" onClick={() => { setSignupMode(true); setLoginError(""); }}>Create account</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── DASHBOARD ──────────────────────────────────────── */}
      {view === "dashboard" && currentUser && (
        <div className="app">
          <aside className="sidebar">
            <div className="sidebar-header">
              <div className="sidebar-badge">
                <div className="sidebar-badge-inner">★N</div>
              </div>
              <div>
                <div className="sidebar-team-name">NOVA</div>
                <div className="sidebar-team-sub">Floorball</div>
              </div>
            </div>

            <nav className="nav">
              <div className="nav-section-label">Menu</div>
              {[
                ["dashboard", "▦", "Dashboard"],
                ["my-stats", "◎", "My Stats"],
                ["add", "＋", "Add Entry"],
              ].map(([id, icon, label]) => (
                <div
                  key={id}
                  className={`nav-item ${tab === id ? "active" : ""}`}
                  onClick={() => setTab(id)}
                >
                  <span style={{ fontSize: 16 }}>{icon}</span>
                  <span>{label}</span>
                  <div className="nav-dot" />
                </div>
              ))}
            </nav>

            <div className="sidebar-user">
              <div className="avatar">{getInitials(currentUser.name)}</div>
              <div>
                <div className="user-name">{currentUser.name.split(" ")[0]}</div>
                <div className="user-role">#{currentUser.number}</div>
              </div>
              <button className="logout-btn" title="Sign out" onClick={handleLogout}>
                ⏻
              </button>
            </div>
          </aside>

          <main className="main">
            {tab === "dashboard" && (
              <>
                <div className="topbar">
                  <div>
                    <div className="page-title">TEAM DASHBOARD</div>
                    <div className="page-sub">Season overview · All players</div>
                  </div>
                  <div className="date-badge">
                    {new Date().toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                </div>

                <div className="kpi-row">
                  <div className="kpi-card c-gold">
                    <div className="kpi-icon gold">🥅</div>
                    <div className="kpi-label">Team Goals</div>
                    <div className="kpi-value gold">{teamGoals}</div>
                  </div>
                  <div className="kpi-card c-navy">
                    <div className="kpi-icon navy">🏒</div>
                    <div className="kpi-label">Total Shots</div>
                    <div className="kpi-value">{teamShots}</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-icon green">🤝</div>
                    <div className="kpi-label">Assists</div>
                    <div className="kpi-value">{teamAssists}</div>
                  </div>
                  <div className="kpi-card featured">
                    <div
                      className="kpi-icon"
                      style={{ background: "rgba(255,255,255,0.1)", fontSize: 16, marginBottom: 14 }}
                    >
                      📈
                    </div>
                    <div className="kpi-label on-dark">Shot %</div>
                    <div className="kpi-value on-dark">{teamPct}%</div>
                  </div>
                </div>

                <div className="section-header">
                  <div className="section-title">PLAYER STANDINGS</div>
                  <div className="section-line" />
                </div>

                <div className="card">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Player</th>
                        <th>GP</th>
                        <th>Goals</th>
                        <th>Assists</th>
                        <th>Points</th>
                        <th>Shots</th>
                        <th>Shot %</th>
                        <th>Shot Types</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userTotals.map((u, i) => {
                        const us = stats.filter((s) => s.userId === u.id);
                        const totalW = us.reduce((a, s) => a + s.wristShots, 0);
                        const totalS = us.reduce((a, s) => a + s.slapShots, 0);
                        const totalB = us.reduce((a, s) => a + s.backhandShots, 0);
                        return (
                          <tr key={u.id}>
                            <td>
                              <span className={`rank-num ${i < 3 ? "top" : ""}`}>{i + 1}</span>
                            </td>
                            <td>
                              <div className="player-cell">
                                <div className={`avatar sm ${avatarClass(i)}`}>{getInitials(u.name)}</div>
                                <div>
                                  <div className="player-name">{u.name}</div>
                                </div>
                                {u.id === currentUser.id && <span className="you-tag">You</span>}
                              </div>
                            </td>
                            <td style={{ color: "var(--muted)", fontWeight: 500 }}>{u.games}</td>
                            <td>
                              <span className="pill pill-gold">{u.goals}</span>
                            </td>
                            <td className="stat-num">{u.assists}</td>
                            <td>
                              <span className="pill pill-navy">{u.goals + u.assists}</span>
                            </td>
                            <td className="stat-num">{u.shots}</td>
                            <td
                              className="stat-num"
                              style={{ color: u.pct >= 30 ? "#15803d" : "var(--navy)" }}
                            >
                              {u.pct}%
                            </td>
                            <td>
                              <ShotBars wrist={totalW} slap={totalS} backhand={totalB} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === "my-stats" && myTotals && (
              <>
                <div className="topbar">
                  <div>
                    <div className="page-title">MY STATS</div>
                    <div className="page-sub">
                      {currentUser.name} · #{currentUser.number}
                    </div>
                  </div>
                </div>

                <div className="kpi-row">
                  <div className="kpi-card c-gold">
                    <div className="kpi-icon gold">🥅</div>
                    <div className="kpi-label">Goals</div>
                    <div className="kpi-value gold">{myTotals.goals}</div>
                  </div>
                  <div className="kpi-card c-navy">
                    <div className="kpi-icon navy">🤝</div>
                    <div className="kpi-label">Assists</div>
                    <div className="kpi-value">{myTotals.assists}</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: "rgba(10,22,40,0.07)", fontSize: 16 }}>
                      🏒
                    </div>
                    <div className="kpi-label">Shots</div>
                    <div className="kpi-value">{myTotals.shots}</div>
                  </div>
                  <div className="kpi-card featured">
                    <div
                      className="kpi-icon"
                      style={{ background: "rgba(255,255,255,0.1)", fontSize: 16 }}
                    >
                      📈
                    </div>
                    <div className="kpi-label on-dark">Shot %</div>
                    <div className="kpi-value on-dark">{myTotals.pct}%</div>
                  </div>
                </div>

                <div className="section-header">
                  <div className="section-title">GAME LOG</div>
                  <div className="section-line" />
                </div>

                <div className="card">
                  {myHistory.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-icon">🏒</div>
                      <div className="empty-state-title">No entries yet</div>
                      <div>Head to "Add Entry" to log your first game!</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Opponent</th>
                          <th>Goals</th>
                          <th>Assists</th>
                          <th>Shots</th>
                          <th>Wrist</th>
                          <th>Slap</th>
                          <th>Backhand</th>
                          <th>Shot %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myHistory.map((s) => (
                          <tr key={s.id}>
                            <td style={{ color: "var(--muted)", fontWeight: 500 }}>{s.date}</td>
                            <td style={{ fontWeight: 600 }}>{s.opponent || "—"}</td>
                            <td>
                              <span className="pill pill-gold">{s.goals}</span>
                            </td>
                            <td className="stat-num">{s.assists}</td>
                            <td>
                              <span className="pill pill-blue">{s.shotAttempts}</span>
                            </td>
                            <td className="stat-num" style={{ color: "var(--navy3)" }}>
                              {s.wristShots}
                            </td>
                            <td className="stat-num" style={{ color: "var(--navy3)" }}>
                              {s.slapShots}
                            </td>
                            <td className="stat-num" style={{ color: "var(--navy3)" }}>
                              {s.backhandShots}
                            </td>
                            <td style={{ fontWeight: 600, color: "var(--navy)" }}>
                              {s.shotAttempts ? Math.round((s.goals / s.shotAttempts) * 100) : 0}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            )}

            {tab === "add" && (
              <>
                <div className="topbar">
                  <div>
                    <div className="page-title">ADD GAME ENTRY</div>
                    <div className="page-sub">Log your stats for a match</div>
                  </div>
                </div>

                <div className="card">
                  {formSuccess && (
                    <div className="success-banner">
                      <span>✓</span> Game stats saved! Head to "My Stats" to see your updated log.
                    </div>
                  )}
                  <div className="form-section">
                    <div className="form-grid">
                      <div className="form-field">
                        <label>Match Date</label>
                        <input
                          type="date"
                          value={form.date}
                          onChange={(e) => setForm({ ...form, date: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label>Opponent</label>
                        <input
                          type="text"
                          value={form.opponent}
                          onChange={(e) => setForm({ ...form, opponent: e.target.value })}
                          placeholder="e.g. Panthers"
                        />
                      </div>

                      <hr className="form-divider" />
                      <div className="form-subsection-label">Scoring</div>
                      <div className="form-field">
                        <label>Goals</label>
                        <input
                          type="number"
                          min="0"
                          value={form.goals}
                          onChange={(e) => setForm({ ...form, goals: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label>Assists</label>
                        <input
                          type="number"
                          min="0"
                          value={form.assists}
                          onChange={(e) => setForm({ ...form, assists: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label>Total Shot Attempts</label>
                        <input
                          type="number"
                          min="0"
                          value={form.shotAttempts}
                          onChange={(e) => setForm({ ...form, shotAttempts: e.target.value })}
                        />
                      </div>

                      <hr className="form-divider" />
                      <div className="form-subsection-label">Shot Breakdown</div>
                      <div className="form-3col">
                        <div className="form-field">
                          <label>Wrist Shots</label>
                          <input
                            type="number"
                            min="0"
                            value={form.wristShots}
                            onChange={(e) => setForm({ ...form, wristShots: e.target.value })}
                          />
                        </div>
                        <div className="form-field">
                          <label>Slap Shots</label>
                          <input
                            type="number"
                            min="0"
                            value={form.slapShots}
                            onChange={(e) => setForm({ ...form, slapShots: e.target.value })}
                          />
                        </div>
                        <div className="form-field">
                          <label>Backhand Shots</label>
                          <input
                            type="number"
                            min="0"
                            value={form.backhandShots}
                            onChange={(e) => setForm({ ...form, backhandShots: e.target.value })}
                          />
                        </div>
                      </div>

                      <button className="btn-submit" onClick={handleAdd}>
                        SAVE ENTRY →
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      )}
    </>
  );
}
