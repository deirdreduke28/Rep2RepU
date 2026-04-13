import { useState, useEffect } from "react";
import { getProfile } from "./utils/storage";
import Onboarding from "./components/Onboarding";
import Dashboard from "./components/Dashboard";
import FoodLog from "./components/FoodLog";
import Workouts from "./components/Workouts";
import Progress from "./components/Progress";
import ProfileView from "./components/ProfileView";

const NAV = [
  { id: "home", label: "Home", icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H15.75a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-4.5a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z" />
    </svg>
  )},
  { id: "food", label: "Food", icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.871c1.355 0 2.697.056 4.024.166C17.155 8.51 18 9.473 18 10.608v2.513M15 21v-3.5a3.5 3.5 0 00-7 0V21M3.75 18h16.5M3 13.5h18" />
    </svg>
  )},
  { id: "workout", label: "Train", icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
    </svg>
  )},
  { id: "progress", label: "Progress", icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
    </svg>
  )},
  { id: "profile", label: "Profile", icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  )},
];

export default function App() {
  const [profile, setProfile] = useState(() => getProfile());
  const [tab, setTab] = useState("home");
  const [refreshKey, setRefreshKey] = useState(0);

  const hasProfile = !!(profile.name || profile.weightKg);

  // Listen for internal update events (e.g. water tracker)
  useEffect(() => {
    const handler = () => setRefreshKey(k => k + 1);
    window.addEventListener("fittrack:update", handler);
    return () => window.removeEventListener("fittrack:update", handler);
  }, []);

  if (!hasProfile) {
    return <Onboarding onDone={(p) => { setProfile(p); }} />;
  }

  return (
    <div className="app-shell">
      <div className="main-content" key={refreshKey}>
        {tab === "home" && <Dashboard profile={profile} onNav={setTab} />}
        {tab === "food" && <FoodLog profile={profile} />}
        {tab === "workout" && <Workouts profile={profile} />}
        {tab === "progress" && <Progress />}
        {tab === "profile" && <ProfileView profile={profile} onUpdate={(p) => setProfile(p)} />}
      </div>

      <nav className="bottom-nav">
        {NAV.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${tab === item.id ? "active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.icon(tab === item.id)}
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
