// src/pages/TrackerPage.js
import { useState, useEffect } from "react";
import { doc, setDoc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

const WEIGHT_DAYS = [1, 15, 30, 45];
const START_DATE = new Date("2025-03-13");

const TIERS = {
  soft: {
    emoji: "🌿", label: "Soft", color: "#4ade80", darkBg: "#052e1b", border: "#166534", textDark: "#052e1b",
    description: "Perfect for older adults or those easing in. Gentle movement, mindful eating, steady hydration.",
    rules: [
      { label: "💧 Water", value: "6 cups / day" }, { label: "🔥 Calories", value: "Under 2,000" },
      { label: "🏃 Workouts", value: "3x / week" }, { label: "🥗 Clean meals", value: "2 per day" },
      { label: "💪 Min activity", value: "20 min walk" }, { label: "⚖️ Weigh-in", value: "Days 1,15,30,45" },
    ],
  },
  medium: {
    emoji: "🔥", label: "Medium", color: "#fb923c", darkBg: "#2d1500", border: "#9a3412", textDark: "#2d1500",
    description: "For motivated adults ready to push. Consistent workouts, clean eating, solid hydration.",
    rules: [
      { label: "💧 Water", value: "8 cups / day" }, { label: "🔥 Calories", value: "Under 1,700" },
      { label: "🏋️ Workouts", value: "5x / week" }, { label: "🥗 Clean meals", value: "3 per day" },
      { label: "💪 Min workout", value: "30 min" }, { label: "⚖️ Weigh-in", value: "Days 1,15,30,45" },
    ],
  },
  hard: {
    emoji: "💀", label: "Hard", color: "#f43f5e", darkBg: "#2d0011", border: "#9f1239", textDark: "#2d0011",
    description: "No excuses. Maximum commitment. Daily workouts, strict calories, relentless hydration.",
    rules: [
      { label: "💧 Water", value: "10+ cups / day" }, { label: "🔥 Calories", value: "Under 1,400" },
      { label: "🏋️ Workouts", value: "Daily (7x)" }, { label: "🥗 Clean meals", value: "All meals" },
      { label: "💪 Min workout", value: "45 min" }, { label: "⚖️ Weigh-in", value: "Days 1,15,30,45" },
    ],
  },
};

function getCurrentDay() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = new Date(START_DATE); start.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - start) / 86400000) + 1;
  return Math.max(1, Math.min(diff, 45));
}

function getDayDate(day) {
  const d = new Date(START_DATE); d.setDate(d.getDate() + day - 1);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function TrackerPage() {
  const { currentUser, logout } = useAuth();
  const [activeTier, setActiveTier] = useState("soft");
  const [myLogs, setMyLogs] = useState({});
  const [familyLogs, setFamilyLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [selectedDay, setSelectedDay] = useState(getCurrentDay());
  const [form, setForm] = useState({ water: "", calories: "", weight: "", meals: "", workout: "" });
  const [activeTab, setActiveTab] = useState("my"); // "my" or "family"

  const today = getCurrentDay();
  const progress = Math.round((today / 45) * 100);
  const isWeightDay = WEIGHT_DAYS.includes(selectedDay);
  const tier = TIERS[activeTier];

  // Load my logs from Firestore
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const ref = doc(db, "users", currentUser.uid, "tiers", activeTier);
        const snap = await getDoc(ref);
        if (snap.exists()) setMyLogs(snap.data().logs || {});
        else setMyLogs({});
      } catch (e) { console.error(e); }
      setLoading(false);
    }
    load();
  }, [currentUser.uid, activeTier]);

  // Pre-fill form when day/tier changes
  useEffect(() => {
    const log = myLogs[selectedDay];
    if (log) setForm({ water: log.water || "", calories: log.calories || "", weight: log.weight || "", meals: log.meals || "", workout: log.workout || "" });
    else setForm({ water: "", calories: "", weight: "", meals: "", workout: "" });
  }, [selectedDay, myLogs]);

  // Load family logs
  useEffect(() => {
    async function loadFamily() {
      try {
        const usersSnap = await getDocs(collection(db, "users"));
        const all = [];
        for (const userDoc of usersSnap.docs) {
          if (userDoc.id === currentUser.uid) continue;
          const tierRef = doc(db, "users", userDoc.id, "tiers", activeTier);
          const tierSnap = await getDoc(tierRef);
          if (tierSnap.exists()) {
            const logs = tierSnap.data().logs || {};
            const profile = userDoc.data();
            all.push({ name: profile.displayName || "Family Member", uid: userDoc.id, logs });
          }
        }
        setFamilyLogs(all);
      } catch (e) { console.error(e); }
    }
    if (activeTab === "family") loadFamily();
  }, [activeTab, activeTier, currentUser.uid]);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(""), 2800); }

  async function saveLog() {
    if (!form.water && !form.calories && !form.workout) { showToast("Fill in at least one field!"); return; }
    setSaving(true);
    const entry = {
      day: selectedDay, water: form.water || 0, calories: form.calories || 0,
      weight: isWeightDay ? (form.weight || null) : null,
      meals: form.meals || 0, workout: form.workout || "",
      savedAt: new Date().toISOString(),
    };
    const updated = { ...myLogs, [selectedDay]: entry };
    try {
      await setDoc(doc(db, "users", currentUser.uid, "tiers", activeTier), { logs: updated });
      // Save display name to user profile doc for family view
      await setDoc(doc(db, "users", currentUser.uid), { displayName: currentUser.displayName || "Family Member" }, { merge: true });
      setMyLogs(updated);
      showToast(`✅ Day ${selectedDay} saved!`);
    } catch (e) { showToast("❌ Save failed — check connection"); console.error(e); }
    setSaving(false);
  }

  const logList = Object.values(myLogs).sort((a, b) => b.day - a.day);
  const daysDone = logList.length;
  const workouts = logList.filter(l => l.workout?.trim()).length;
  const avgWater = daysDone ? Math.round(logList.reduce((s, l) => s + parseFloat(l.water || 0), 0) / daysDone) : 0;
  const avgCal = daysDone ? Math.round(logList.reduce((s, l) => s + parseFloat(l.calories || 0), 0) / daysDone) : 0;

  const S = {
    page: { background: "#0f0f13", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", color: "#f0f0f5" },
    wrap: { maxWidth: 860, margin: "0 auto", padding: "24px 14px 48px" },
    card: { background: "#1a1a22", border: "1px solid #2e2e3e", borderRadius: 16, padding: "18px 20px", marginBottom: 14 },
    label: { display: "block", fontSize: 10, textTransform: "uppercase", letterSpacing: 2, color: "#555", marginBottom: 5 },
    input: { width: "100%", background: "#22222e", border: "1px solid #2e2e3e", borderRadius: 8, padding: "9px 12px", color: "#f0f0f5", fontSize: 14, outline: "none", fontFamily: "'DM Sans', sans-serif" },
    secTitle: { fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#555", marginBottom: 12, paddingBottom: 8, borderBottom: "1px solid #2e2e3e" },
  };

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        textarea, select { font-family: 'DM Sans', sans-serif; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {toast && (
        <div style={{ position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)", background: "#22222e", border: "1px solid #3e3e4e", borderRadius: 100, padding: "11px 22px", fontSize: 13, fontWeight: 500, zIndex: 999, whiteSpace: "nowrap", boxShadow: "0 8px 32px rgba(0,0,0,0.5)", animation: "fadeUp 0.3s ease" }}>
          {toast}
        </div>
      )}

      <div style={S.wrap}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "#555", marginBottom: 4 }}>Family Fitness Challenge</div>
            <div style={{ fontFamily: "Bebas Neue", fontSize: "clamp(42px,8vw,72px)", lineHeight: 0.9, letterSpacing: 2, background: "linear-gradient(135deg,#4ade80 0%,#fb923c 50%,#f43f5e 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>45 DAYS</div>
            <div style={{ marginTop: 6, fontSize: 12, color: "#555" }}>March 13 – April 26, 2025</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#666", marginBottom: 6 }}>👤 {currentUser.displayName || currentUser.email}</div>
            <button onClick={logout} style={{ background: "none", border: "1px solid #2e2e3e", borderRadius: 8, padding: "6px 12px", color: "#555", fontSize: 11, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>Sign Out</button>
          </div>
        </div>

        {/* Progress */}
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "#555" }}>Challenge Progress</span>
            <span style={{ fontFamily: "Bebas Neue", fontSize: 22 }}>Day {today} / 45</span>
          </div>
          <div style={{ height: 8, background: "#22222e", borderRadius: 100, overflow: "hidden" }}>
            <div style={{ height: "100%", width: progress + "%", background: "linear-gradient(90deg,#4ade80,#fb923c,#f43f5e)", borderRadius: 100, transition: "width 0.6s ease" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
            {[["Start", 0], ["Day 15 ⚖", 15], ["Day 30 ⚖", 30], ["Day 45 ⚖", 45]].map(([lbl, d]) => (
              <div key={d} style={{ textAlign: "center", fontSize: 10, color: today >= d ? "#fb923c" : "#444" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: today >= d ? "#fb923c" : "#2e2e3e", border: `2px solid ${today >= d ? "#fb923c" : "#444"}`, margin: "0 auto 3px" }} />{lbl}
              </div>
            ))}
          </div>
        </div>

        {/* My / Family tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {[["my", "📋 My Tracker"], ["family", "👨‍👩‍👧 Family"]].map(([key, lbl]) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${activeTab === key ? "#4ade80" : "#2e2e3e"}`, background: activeTab === key ? "#052e1b" : "#1a1a22", color: activeTab === key ? "#4ade80" : "#555", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, transition: "all 0.2s" }}>
              {lbl}
            </button>
          ))}
        </div>

        {/* Tier tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {Object.entries(TIERS).map(([key, t]) => (
            <button key={key} onClick={() => setActiveTier(key)} style={{ flex: 1, padding: "10px 6px", borderRadius: 12, border: `1px solid ${activeTier === key ? t.color : "#2e2e3e"}`, background: activeTier === key ? t.darkBg : "#1a1a22", color: activeTier === key ? t.color : "#555", cursor: "pointer", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", transition: "all 0.2s" }}>
              <div style={{ fontSize: 16, marginBottom: 2 }}>{t.emoji}</div>{t.label}
            </button>
          ))}
        </div>

        {/* ── MY TRACKER TAB ── */}
        {activeTab === "my" && (
          <>
            {/* Tier info */}
            <div style={{ background: tier.darkBg, border: `1px solid ${tier.border}`, borderRadius: 16, padding: 20, marginBottom: 14 }}>
              <div style={{ fontFamily: "Bebas Neue", fontSize: 30, color: tier.color, letterSpacing: 2, marginBottom: 4 }}>{tier.emoji} {tier.label} Mode</div>
              <div style={{ fontSize: 12, color: "#777", lineHeight: 1.6, marginBottom: 14 }}>{tier.description}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
                {tier.rules.map((r, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "9px 11px" }}>
                    <div style={{ fontSize: 9, color: "#555", textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>{r.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: tier.color }}>{r.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 14 }}>
              {[["✅", daysDone, "Days Done"], ["🏃", workouts, "Workouts"], ["💧", avgWater, "Avg Cups"], ["🔥", avgCal > 999 ? (avgCal / 1000).toFixed(1) + "k" : avgCal, "Avg Cal"]].map(([icon, val, lbl]) => (
                <div key={lbl} style={{ background: "#1a1a22", border: "1px solid #2e2e3e", borderRadius: 12, padding: "12px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, marginBottom: 3 }}>{icon}</div>
                  <div style={{ fontFamily: "Bebas Neue", fontSize: 24, color: tier.color, lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 9, color: "#444", textTransform: "uppercase", letterSpacing: 1.5, marginTop: 2 }}>{lbl}</div>
                </div>
              ))}
            </div>

            {/* Log form */}
            <div style={S.card}>
              <div style={S.secTitle}>LOG A DAY</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                <label style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2, color: "#555" }}>Day:</label>
                <select value={selectedDay} onChange={e => setSelectedDay(parseInt(e.target.value))} style={{ background: "#22222e", border: "1px solid #2e2e3e", borderRadius: 8, padding: "8px 12px", color: "#f0f0f5", fontSize: 13, outline: "none", cursor: "pointer" }}>
                  {Array.from({ length: 45 }, (_, i) => i + 1).map(d => (
                    <option key={d} value={d}>Day {d} — {getDayDate(d)}{WEIGHT_DAYS.includes(d) ? " ⚖" : ""}</option>
                  ))}
                </select>
              </div>

              <div style={{ fontSize: 11, color: isWeightDay ? "#fb923c" : "#555", background: isWeightDay ? "rgba(251,146,60,0.07)" : "rgba(255,255,255,0.02)", borderLeft: `3px solid ${isWeightDay ? "#fb923c" : "#2e2e3e"}`, borderRadius: "0 8px 8px 0", padding: "8px 12px", marginBottom: 12 }}>
                {isWeightDay ? `⚖️ Day ${selectedDay} is a weigh-in day!` : "⚖️ Weight only logged on Days 1, 15, 30, and 45"}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                {[["💧 Water (cups)", "water"], ["🔥 Calories", "calories"], ["⚖️ Weight (lbs)", "weight"], ["🥗 Clean meals (#)", "meals"]].map(([lbl, field]) => (
                  <div key={field}>
                    <label style={S.label}>{lbl}</label>
                    <input type="number" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} disabled={field === "weight" && !isWeightDay} placeholder={field === "weight" && !isWeightDay ? "Weight day only" : "0"} style={{ ...S.input, color: field === "weight" && !isWeightDay ? "#333" : "#f0f0f5" }} />
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={S.label}>🏃 Workout / Activity</label>
                <textarea value={form.workout} onChange={e => setForm(f => ({ ...f, workout: e.target.value }))} placeholder="e.g. 30 min walk, yoga, HIIT, strength training..." style={{ ...S.input, resize: "none", height: 64 }} />
              </div>

              <button onClick={saveLog} disabled={saving || loading} style={{ width: "100%", padding: 13, border: "none", borderRadius: 10, fontFamily: "Bebas Neue", fontSize: 18, letterSpacing: 2, cursor: saving ? "wait" : "pointer", background: tier.color, color: tier.textDark, opacity: saving ? 0.7 : 1, transition: "all 0.2s" }}>
                {saving ? "SAVING..." : "SAVE DAY"}
              </button>
            </div>

            {/* 45-day grid */}
            <div style={S.secTitle}>45-DAY GRID</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(9,1fr)", gap: 4, marginBottom: 18 }}>
              {Array.from({ length: 45 }, (_, i) => i + 1).map(d => {
                const done = !!myLogs[d], isToday = d === today, isWD = WEIGHT_DAYS.includes(d);
                return (
                  <div key={d} onClick={() => setSelectedDay(d)} style={{ aspectRatio: 1, borderRadius: 6, background: done ? tier.darkBg : "#1a1a22", border: `1px solid ${isToday ? "#f0f0f5" : done ? tier.color : "#2e2e3e"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, color: done ? tier.color : isToday ? "#f0f0f5" : "#444", position: "relative", cursor: "pointer", transition: "all 0.15s", boxShadow: isToday ? "0 0 0 2px #f0f0f5" : "none" }}>
                    {d}
                    {isWD && <span style={{ position: "absolute", bottom: 1, right: 2, fontSize: 6 }}>⚖</span>}
                  </div>
                );
              })}
            </div>

            {/* History */}
            <div style={S.secTitle}>RECENT LOGS</div>
            {loading ? <div style={{ color: "#444", fontSize: 13, padding: 20, textAlign: "center" }}>Loading...</div>
              : logList.length === 0 ? <div style={{ textAlign: "center", padding: 28, color: "#444", fontSize: 13 }}>No entries yet — log your first day! 🚀</div>
              : logList.slice(0, 8).map(l => (
                <div key={l.day} style={{ background: "#1a1a22", border: "1px solid #2e2e3e", borderRadius: 10, padding: "11px 14px", marginBottom: 7, display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ fontFamily: "Bebas Neue", fontSize: 22, color: tier.color, minWidth: 28 }}>{l.day}</div>
                  <div style={{ flex: 1, fontSize: 12, color: "#666", lineHeight: 1.8 }}>
                    <strong style={{ color: "#f0f0f5", fontSize: 13 }}>{getDayDate(l.day)}{WEIGHT_DAYS.includes(l.day) ? " ⚖" : ""}</strong><br />
                    💧 {l.water} cups · 🔥 {l.calories} cal · 🥗 {l.meals} meals
                    {l.weight ? <> · ⚖️ {l.weight} lbs</> : ""}
                    {l.workout ? <><br />🏃 {l.workout}</> : ""}
                  </div>
                </div>
              ))}
          </>
        )}

        {/* ── FAMILY TAB ── */}
        {activeTab === "family" && (
          <>
            <div style={{ fontSize: 13, color: "#555", marginBottom: 16, textAlign: "center" }}>
              Showing <strong style={{ color: tier.color }}>{tier.emoji} {tier.label}</strong> tier · Family members who have logged
            </div>
            {familyLogs.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: "#444", fontSize: 13 }}>
                No family members have logged on this tier yet.<br />
                <span style={{ fontSize: 12, marginTop: 4, display: "block" }}>Share the app link so they can join!</span>
              </div>
            ) : familyLogs.map(member => {
              const mLogs = Object.values(member.logs).sort((a, b) => b.day - a.day);
              const mDays = mLogs.length;
              const mWorkouts = mLogs.filter(l => l.workout?.trim()).length;
              return (
                <div key={member.uid} style={{ background: "#1a1a22", border: `1px solid ${tier.border}`, borderRadius: 16, padding: 18, marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ fontFamily: "Bebas Neue", fontSize: 22, color: tier.color }}>{member.name}</div>
                    <div style={{ fontSize: 12, color: "#555" }}>{mDays} days · {mWorkouts} workouts</div>
                  </div>
                  {/* Mini grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(9,1fr)", gap: 3, marginBottom: 12 }}>
                    {Array.from({ length: 45 }, (_, i) => i + 1).map(d => (
                      <div key={d} style={{ aspectRatio: 1, borderRadius: 4, background: member.logs[d] ? tier.darkBg : "#22222e", border: `1px solid ${member.logs[d] ? tier.color : "#2e2e3e"}`, fontSize: 8, display: "flex", alignItems: "center", justifyContent: "center", color: member.logs[d] ? tier.color : "#333", fontWeight: 600 }}>{d}</div>
                    ))}
                  </div>
                  {mLogs.slice(0, 3).map(l => (
                    <div key={l.day} style={{ fontSize: 11, color: "#555", lineHeight: 1.8, borderTop: "1px solid #2e2e3e", paddingTop: 6, marginTop: 6 }}>
                      <strong style={{ color: "#888" }}>Day {l.day} · {getDayDate(l.day)}</strong> &nbsp;
                      💧{l.water} · 🔥{l.calories} · 🥗{l.meals}
                      {l.workout ? ` · 🏃 ${l.workout}` : ""}
                    </div>
                  ))}
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
