import { useState, useEffect, useRef } from "react";

const PROVIDERS = [
  { id:1, name:"Arjun Selvam", role:"Electrician", cat:"electrical", dist:0.4, rating:4.9, reviews:134, available:true, eta:"10 min", price:"₹350/hr", phone:"+91 98400 11111", jobs:312, bio:"Expert in wiring, MCB, inverters & AC repair. 8 yrs exp.", avatar:"AS", color:"#0F6E56", bg:"#E1F5EE", featured:true },
  { id:2, name:"Priya Nair", role:"Maths & Science Tutor", cat:"tutor", dist:0.7, rating:4.8, reviews:87, available:true, eta:"20 min", price:"₹400/hr", phone:"+91 98400 22222", jobs:198, bio:"IIT grad. Teaches Class 8–12, JEE foundation. Home & online.", avatar:"PN", color:"#185FA5", bg:"#E6F1FB", featured:false },
  { id:3, name:"Suresh Kumar", role:"Plumber", cat:"plumbing", dist:1.1, rating:4.7, reviews:212, available:true, eta:"15 min", price:"₹300/hr", phone:"+91 98400 33333", jobs:540, bio:"Pipes, leaks, bathroom fittings, water heaters. Fast & clean.", avatar:"SK", color:"#854F0B", bg:"#FAEEDA", featured:false },
  { id:4, name:"Meena Devi", role:"Deep Cleaning", cat:"cleaning", dist:0.9, rating:4.6, reviews:58, available:false, eta:"Avail 4 PM", price:"₹500/visit", phone:"+91 98400 44444", jobs:143, bio:"Sofa, kitchen, bathroom deep clean. Eco-friendly products.", avatar:"MD", color:"#534AB7", bg:"#EEEDFE", featured:false },
  { id:5, name:"Karthik Raj", role:"Carpenter", cat:"carpentry", dist:1.4, rating:4.9, reviews:176, available:true, eta:"25 min", price:"₹450/hr", phone:"+91 98400 55555", jobs:289, bio:"Custom furniture, wardrobes, door repair. Precision work.", avatar:"KR", color:"#993C1D", bg:"#FAECE7", featured:true },
  { id:6, name:"Divya Mohan", role:"House Painter", cat:"painting", dist:2.1, rating:4.5, reviews:43, available:true, eta:"30 min", price:"₹280/hr", phone:"+91 98400 66666", jobs:97, bio:"Interior & exterior painting, waterproofing, texture finishes.", avatar:"DM", color:"#185FA5", bg:"#E6F1FB", featured:false },
  { id:7, name:"Ravi Shankar", role:"AC Technician", cat:"electrical", dist:1.8, rating:4.7, reviews:99, available:true, eta:"35 min", price:"₹400/hr", phone:"+91 98400 77777", jobs:221, bio:"AC service, gas refill, installation — all brands.", avatar:"RS", color:"#0F6E56", bg:"#E1F5EE", featured:false },
  { id:8, name:"Lakshmi Priya", role:"Cooking & Catering", cat:"cooking", dist:0.6, rating:4.8, reviews:62, available:false, eta:"Avail 6 PM", price:"₹350/session", phone:"+91 98400 88888", jobs:84, bio:"South Indian, North Indian, baking. Events & daily cooking.", avatar:"LP", color:"#3B6D11", bg:"#EAF3DE", featured:false },
];

const CATEGORIES = [
  { id:"all", label:"All" },
  { id:"electrical", label:"⚡ Electrical" },
  { id:"plumbing", label:"🔧 Plumbing" },
  { id:"tutor", label:"📚 Tutor" },
  { id:"cleaning", label:"🧹 Cleaning" },
  { id:"carpentry", label:"🪚 Carpentry" },
  { id:"painting", label:"🎨 Painting" },
  { id:"cooking", label:"🍳 Cooking" },
];

const STARS = (r) => "★".repeat(Math.floor(r)) + (r % 1 >= 0.5 ? "½" : "");

async function callClaude(messages, system) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system,
      messages,
    }),
  });
  const data = await res.json();
  return data.content?.map(b => b.text || "").join("") || "";
}

export default function App() {
  const [view, setView] = useState("home"); // home | detail | book | chat | confirm
  const [cat, setCat] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("");
  const [bookNote, setBookNote] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [onlineCount, setOnlineCount] = useState(18);
  const [sortBy, setSortBy] = useState("dist");
  const chatEndRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setOnlineCount(Math.floor(Math.random()*5)+16), 7000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const filtered = PROVIDERS.filter(p => {
    const matchCat = cat === "all" || p.cat === cat;
    const q = search.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q) || p.bio.toLowerCase().includes(q);
    return matchCat && matchQ;
  }).sort((a, b) => {
    if (sortBy === "dist") return a.dist - b.dist;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "avail") return (b.available ? 1 : 0) - (a.available ? 1 : 0);
    return 0;
  });

  async function openDetail(provider) {
    setSelected(provider);
    setView("detail");
    setSummaryLoading(true);
    setAiSummary("");
    try {
      const summary = await callClaude(
        [{ role: "user", content: `Summarize this service provider in 2 engaging sentences for a customer looking to hire them: Name: ${provider.name}, Role: ${provider.role}, Rating: ${provider.rating}/5 (${provider.reviews} reviews), Price: ${provider.price}, Jobs done: ${provider.jobs}, Bio: ${provider.bio}` }],
        "You are a helpful assistant for a hyperlocal service marketplace. Write concise, reassuring 2-sentence summaries. No markdown."
      );
      setAiSummary(summary);
    } catch { setAiSummary(""); }
    setSummaryLoading(false);
  }

  async function sendChat() {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = { role: "user", content: chatInput };
    const newMsgs = [...chatMessages, userMsg];
    setChatMessages(newMsgs);
    setChatInput("");
    setChatLoading(true);
    try {
      const reply = await callClaude(
        newMsgs,
        `You are ${selected?.name}, a ${selected?.role} on a hyperlocal service app. Bio: ${selected?.bio}. Price: ${selected?.price}. You are available to answer questions about your services, experience, pricing, and availability. Be friendly, brief, and professional. Do not use markdown.`
      );
      setChatMessages(m => [...m, { role: "assistant", content: reply }]);
    } catch {
      setChatMessages(m => [...m, { role: "assistant", content: "Sorry, I couldn't respond right now. Please try again." }]);
    }
    setChatLoading(false);
  }

  function openChat(provider) {
    setSelected(provider);
    setChatMessages([{ role: "assistant", content: `Hi! I'm ${provider.name}, your ${provider.role}. I'm ${provider.available ? "available now" : "available later today"}. How can I help you?` }]);
    setView("chat");
  }

  function openBook(provider) {
    setSelected(provider);
    setBookDate("");
    setBookTime("");
    setBookNote("");
    setView("book");
  }

  const styles = {
    app: { fontFamily: "'DM Sans', 'Segoe UI', sans-serif", minHeight: "100vh", background: "#F7F6F2", color: "#1A1A1A" },
    container: { maxWidth: 480, margin: "0 auto", background: "#fff", minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative" },
    header: { padding: "18px 20px 14px", background: "#fff", borderBottom: "1px solid #EBEBEB", position: "sticky", top: 0, zIndex: 10 },
    logo: { fontSize: 20, fontWeight: 700, letterSpacing: "-0.5px", marginBottom: 12 },
    logoGreen: { color: "#1D9E75" },
    locRow: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#666", marginBottom: 12 },
    locDot: { width: 8, height: 8, borderRadius: "50%", background: "#1D9E75", animation: "pulse 2s infinite" },
    searchRow: { display: "flex", gap: 8 },
    searchBox: { flex: 1, padding: "9px 14px", borderRadius: 10, border: "1.5px solid #E5E5E5", fontSize: 14, background: "#F9F9F7", outline: "none", fontFamily: "inherit" },
    sortSelect: { padding: "9px 10px", borderRadius: 10, border: "1.5px solid #E5E5E5", fontSize: 13, background: "#F9F9F7", color: "#555", fontFamily: "inherit", cursor: "pointer" },
    cats: { display: "flex", gap: 6, overflowX: "auto", padding: "12px 20px 0", scrollbarWidth: "none" },
    catPill: (active) => ({ flexShrink: 0, padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: active ? 600 : 400, cursor: "pointer", border: "none", background: active ? "#1D9E75" : "#F0F0EC", color: active ? "#fff" : "#555", transition: "all 0.15s" }),
    statsBar: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, padding: "14px 20px" },
    statCard: { background: "#F7F6F2", borderRadius: 10, padding: "10px 12px", textAlign: "center" },
    statVal: { fontSize: 18, fontWeight: 700, color: "#1A1A1A" },
    statLabel: { fontSize: 10, color: "#888", marginTop: 2 },
    provList: { flex: 1, padding: "0 20px 20px", display: "flex", flexDirection: "column", gap: 10 },
    card: (featured) => ({
      background: "#fff", border: featured ? "2px solid #1D9E75" : "1.5px solid #EBEBEB",
      borderRadius: 14, padding: 14, cursor: "pointer", transition: "box-shadow 0.15s",
      position: "relative"
    }),
    featBadge: { position: "absolute", top: -1, right: 12, fontSize: 10, background: "#1D9E75", color: "#fff", padding: "3px 8px", borderRadius: "0 0 6px 6px", fontWeight: 600 },
    cardTop: { display: "flex", gap: 12, alignItems: "flex-start" },
    avatar: (bg, color) => ({ width: 48, height: 48, borderRadius: "50%", background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, flexShrink: 0 }),
    cardInfo: { flex: 1 },
    cardName: { fontSize: 14, fontWeight: 700, marginBottom: 2 },
    cardRole: { fontSize: 12, color: "#888", marginBottom: 4 },
    cardMeta: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, fontSize: 12 },
    ratingChip: { background: "#FFF8EC", color: "#9A6200", padding: "2px 7px", borderRadius: 6, fontWeight: 600, fontSize: 11 },
    distChip: { background: "#F0F0EC", color: "#555", padding: "2px 7px", borderRadius: 6, fontSize: 11 },
    availChip: (a) => ({ background: a ? "#E1F5EE" : "#FEF2F2", color: a ? "#0F6E56" : "#B91C1C", padding: "2px 7px", borderRadius: 6, fontSize: 11, fontWeight: 600 }),
    priceTag: { fontSize: 13, fontWeight: 700, color: "#1A1A1A", marginLeft: "auto" },
    cardActions: { display: "flex", gap: 6, marginTop: 12 },
    btnCall: { flex: 1, padding: "8px 0", borderRadius: 9, border: "none", background: "#1D9E75", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
    btnBook: { flex: 1, padding: "8px 0", borderRadius: 9, border: "1.5px solid #1D9E75", background: "#fff", color: "#1D9E75", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
    btnChat: { padding: "8px 14px", borderRadius: 9, border: "1.5px solid #E5E5E5", background: "#F9F9F7", color: "#555", fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
    // Detail
    detailHeader: { display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid #EBEBEB" },
    backBtn: { width: 34, height: 34, borderRadius: "50%", border: "1.5px solid #E5E5E5", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, fontFamily: "inherit" },
    detailTitle: { fontSize: 16, fontWeight: 700 },
    detailBody: { padding: 20 },
    bigAvatar: (bg, color) => ({ width: 70, height: 70, borderRadius: "50%", background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 24, margin: "0 auto 14px" }),
    detailName: { textAlign: "center", fontSize: 20, fontWeight: 700, marginBottom: 4 },
    detailRole: { textAlign: "center", color: "#888", fontSize: 14, marginBottom: 14 },
    detailChips: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginBottom: 18 },
    chip: (bg, color) => ({ background: bg, color, padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600 }),
    infoBox: { background: "#F7F6F2", borderRadius: 12, padding: 16, marginBottom: 14 },
    infoLabel: { fontSize: 11, color: "#888", marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 },
    infoText: { fontSize: 14, color: "#333", lineHeight: 1.6 },
    aiBox: { background: "linear-gradient(135deg, #E1F5EE 0%, #E6F1FB 100%)", borderRadius: 12, padding: 14, marginBottom: 14, borderLeft: "3px solid #1D9E75" },
    aiLabel: { fontSize: 10, fontWeight: 700, color: "#0F6E56", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 },
    aiText: { fontSize: 13, color: "#333", lineHeight: 1.6 },
    detailActions: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 20 },
    btnPrimary: { padding: "13px 0", borderRadius: 11, border: "none", background: "#1D9E75", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
    btnSecondary: { padding: "13px 0", borderRadius: 11, border: "2px solid #1D9E75", background: "#fff", color: "#1D9E75", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
    btnFull: { width: "100%", padding: "13px 0", borderRadius: 11, border: "none", background: "#F0F0EC", color: "#555", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit", marginTop: 10 },
    // Chat
    chatMessages: { flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10 },
    msgBubble: (isUser) => ({ maxWidth: "80%", padding: "10px 13px", borderRadius: isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px", background: isUser ? "#1D9E75" : "#F0F0EC", color: isUser ? "#fff" : "#1A1A1A", fontSize: 14, lineHeight: 1.5, alignSelf: isUser ? "flex-end" : "flex-start" }),
    chatInput: { display: "flex", gap: 8, padding: "12px 20px", borderTop: "1px solid #EBEBEB", background: "#fff" },
    chatInputBox: { flex: 1, padding: "10px 14px", borderRadius: 22, border: "1.5px solid #E5E5E5", fontSize: 14, fontFamily: "inherit", outline: "none", background: "#F9F9F7" },
    sendBtn: { width: 42, height: 42, borderRadius: "50%", border: "none", background: "#1D9E75", color: "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
    // Book
    bookForm: { padding: 20 },
    formLabel: { fontSize: 12, fontWeight: 600, color: "#666", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
    formInput: { width: "100%", padding: "11px 14px", borderRadius: 10, border: "1.5px solid #E5E5E5", fontSize: 14, fontFamily: "inherit", outline: "none", marginBottom: 16, boxSizing: "border-box", background: "#F9F9F7" },
    formTextarea: { width: "100%", padding: "11px 14px", borderRadius: 10, border: "1.5px solid #E5E5E5", fontSize: 14, fontFamily: "inherit", outline: "none", marginBottom: 16, boxSizing: "border-box", minHeight: 80, resize: "vertical", background: "#F9F9F7" },
    // Confirm
    confirmBox: { display: "flex", flexDirection: "column", alignItems: "center", padding: "60px 30px", textAlign: "center", flex: 1 },
    checkCircle: { width: 72, height: 72, borderRadius: "50%", background: "#1D9E75", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, marginBottom: 20 },
    confirmTitle: { fontSize: 22, fontWeight: 700, marginBottom: 10 },
    confirmSub: { fontSize: 14, color: "#888", lineHeight: 1.7, marginBottom: 30 },
    // Bottom nav
    bottomNav: { display: "flex", justifyContent: "space-around", padding: "10px 0 14px", borderTop: "1px solid #EBEBEB", background: "#fff", position: "sticky", bottom: 0 },
    navItem: (active) => ({ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer", opacity: active ? 1 : 0.4, transition: "opacity 0.15s" }),
    navLabel: (active) => ({ fontSize: 10, color: active ? "#1D9E75" : "#888", fontWeight: active ? 700 : 400 }),
  };

  const isHome = ["home"].includes(view);

  return (
    <div style={styles.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&display=swap');
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        * { box-sizing: border-box; }
        input:focus, select:focus, textarea:focus { border-color: #1D9E75 !important; }
        ::-webkit-scrollbar { display: none; }
      `}</style>

      <div style={styles.container}>

        {/* HOME */}
        {view === "home" && <>
          <div style={styles.header}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={styles.logo}>near<span style={styles.logoGreen}>fix</span></span>
              <span style={{ fontSize: 12, background: "#E1F5EE", color: "#0F6E56", padding: "4px 10px", borderRadius: 20, fontWeight: 700 }}>● {onlineCount} live</span>
            </div>
            <div style={styles.locRow}>
              <span style={styles.locDot}></span>
              Anna Nagar, Chennai · Detecting location...
            </div>
            <div style={styles.searchRow}>
              <input style={styles.searchBox} placeholder="Search electrician, plumber, tutor..." value={search} onChange={e => setSearch(e.target.value)} />
              <select style={styles.sortSelect} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="dist">Nearest</option>
                <option value="rating">Top rated</option>
                <option value="avail">Available</option>
              </select>
            </div>
          </div>

          <div style={styles.cats}>
            {CATEGORIES.map(c => (
              <button key={c.id} style={styles.catPill(cat === c.id)} onClick={() => setCat(c.id)}>{c.label}</button>
            ))}
          </div>

          <div style={styles.statsBar}>
            <div style={styles.statCard}><div style={{ ...styles.statVal, color: "#1D9E75" }}>{filtered.filter(p=>p.available).length}</div><div style={styles.statLabel}>available now</div></div>
            <div style={styles.statCard}><div style={styles.statVal}>{filtered.length > 0 ? (filtered.reduce((a,p)=>a+p.dist,0)/filtered.length).toFixed(1) : 0} km</div><div style={styles.statLabel}>avg distance</div></div>
            <div style={styles.statCard}><div style={styles.statVal}>~15 min</div><div style={styles.statLabel}>avg response</div></div>
          </div>

          <div style={styles.provList}>
            {filtered.length === 0 && <div style={{ textAlign: "center", color: "#aaa", padding: "40px 0", fontSize: 14 }}>No providers found. Try a different search.</div>}
            {filtered.map(p => (
              <div key={p.id} style={styles.card(p.featured)} onClick={() => openDetail(p)}>
                {p.featured && <div style={styles.featBadge}>⭐ TOP PRO</div>}
                <div style={styles.cardTop}>
                  <div style={styles.avatar(p.bg, p.color)}>{p.avatar}</div>
                  <div style={styles.cardInfo}>
                    <div style={styles.cardName}>{p.name}</div>
                    <div style={styles.cardRole}>{p.role}</div>
                    <div style={styles.cardMeta}>
                      <span style={styles.ratingChip}>★ {p.rating} ({p.reviews})</span>
                      <span style={styles.distChip}>📍 {p.dist} km</span>
                      <span style={styles.availChip(p.available)}>{p.available ? "● Available" : "Busy"}</span>
                      <span style={styles.priceTag}>{p.price}</span>
                    </div>
                  </div>
                </div>
                <div style={styles.cardActions}>
                  <button style={styles.btnCall} onClick={e => { e.stopPropagation(); window.open(`tel:${p.phone}`); }}>📞 Call</button>
                  <button style={styles.btnBook} onClick={e => { e.stopPropagation(); openBook(p); }}>Book Now</button>
                  <button style={styles.btnChat} onClick={e => { e.stopPropagation(); openChat(p); }}>💬</button>
                </div>
              </div>
            ))}
          </div>
        </>}

        {/* DETAIL */}
        {view === "detail" && selected && <>
          <div style={styles.detailHeader}>
            <button style={styles.backBtn} onClick={() => setView("home")}>←</button>
            <span style={styles.detailTitle}>Provider Profile</span>
          </div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            <div style={styles.detailBody}>
              <div style={styles.bigAvatar(selected.bg, selected.color)}>{selected.avatar}</div>
              <div style={styles.detailName}>{selected.name}</div>
              <div style={styles.detailRole}>{selected.role}</div>
              <div style={styles.detailChips}>
                <span style={styles.chip("#FFF8EC", "#9A6200")}>★ {selected.rating} ({selected.reviews} reviews)</span>
                <span style={styles.chip("#F0F0EC", "#555")}>📍 {selected.dist} km away</span>
                <span style={styles.chip(selected.available ? "#E1F5EE" : "#FEF2F2", selected.available ? "#0F6E56" : "#B91C1C")}>{selected.available ? "● Available now" : `⏰ ${selected.eta}`}</span>
              </div>

              {/* AI Summary */}
              <div style={styles.aiBox}>
                <div style={styles.aiLabel}>✦ AI Match Summary</div>
                {summaryLoading
                  ? <div style={{ ...styles.aiText, color: "#888" }}>Analyzing provider profile...</div>
                  : <div style={styles.aiText}>{aiSummary || selected.bio}</div>
                }
              </div>

              <div style={styles.infoBox}>
                <div style={styles.infoLabel}>About</div>
                <div style={styles.infoText}>{selected.bio}</div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                <div style={styles.infoBox}><div style={styles.infoLabel}>Price</div><div style={{ fontSize: 16, fontWeight: 700 }}>{selected.price}</div></div>
                <div style={styles.infoBox}><div style={styles.infoLabel}>Jobs Done</div><div style={{ fontSize: 16, fontWeight: 700 }}>{selected.jobs}+</div></div>
                <div style={styles.infoBox}><div style={styles.infoLabel}>ETA</div><div style={{ fontSize: 14, fontWeight: 600, color: selected.available ? "#0F6E56" : "#B91C1C" }}>{selected.eta}</div></div>
                <div style={styles.infoBox}><div style={styles.infoLabel}>Contact</div><div style={{ fontSize: 13, fontWeight: 600 }}>{selected.phone}</div></div>
              </div>

              <div style={styles.detailActions}>
                <button style={styles.btnPrimary} onClick={() => openBook(selected)}>Book Now</button>
                <button style={styles.btnSecondary} onClick={() => openChat(selected)}>💬 Chat</button>
              </div>
              <button style={styles.btnFull} onClick={() => window.open(`tel:${selected.phone}`)}>📞 Call {selected.name.split(" ")[0]}</button>
            </div>
          </div>
        </>}

        {/* CHAT */}
        {view === "chat" && selected && <>
          <div style={styles.detailHeader}>
            <button style={styles.backBtn} onClick={() => setView("home")}>←</button>
            <div style={{ ...styles.avatar(selected.bg, selected.color), width: 34, height: 34, fontSize: 12 }}>{selected.avatar}</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{selected.name}</div>
              <div style={{ fontSize: 11, color: "#1D9E75" }}>{selected.available ? "● Online" : "● Away"}</div>
            </div>
          </div>
          <div style={styles.chatMessages}>
            {chatMessages.map((m, i) => (
              <div key={i} style={styles.msgBubble(m.role === "user")}>{m.content}</div>
            ))}
            {chatLoading && <div style={{ ...styles.msgBubble(false), color: "#aaa" }}>Typing...</div>}
            <div ref={chatEndRef} />
          </div>
          <div style={styles.chatInput}>
            <input style={styles.chatInputBox} placeholder={`Ask ${selected.name.split(" ")[0]} anything...`} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendChat()} />
            <button style={styles.sendBtn} onClick={sendChat}>↑</button>
          </div>
        </>}

        {/* BOOK */}
        {view === "book" && selected && <>
          <div style={styles.detailHeader}>
            <button style={styles.backBtn} onClick={() => setView(selected ? "detail" : "home")}>←</button>
            <span style={styles.detailTitle}>Book {selected.name.split(" ")[0]}</span>
          </div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            <div style={styles.bookForm}>
              <div style={{ ...styles.infoBox, marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={styles.avatar(selected.bg, selected.color)}>{selected.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{selected.name}</div>
                    <div style={{ fontSize: 12, color: "#888" }}>{selected.role} · {selected.price}</div>
                  </div>
                </div>
              </div>

              <div style={styles.formLabel}>Preferred Date</div>
              <input type="date" style={styles.formInput} value={bookDate} onChange={e => setBookDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />

              <div style={styles.formLabel}>Preferred Time</div>
              <input type="time" style={styles.formInput} value={bookTime} onChange={e => setBookTime(e.target.value)} />

              <div style={styles.formLabel}>Address</div>
              <input type="text" style={styles.formInput} placeholder="Flat 4B, 12th Main Rd, Anna Nagar" />

              <div style={styles.formLabel}>Notes for {selected.name.split(" ")[0]}</div>
              <textarea style={styles.formTextarea} placeholder="Describe the work needed..." value={bookNote} onChange={e => setBookNote(e.target.value)} />

              <div style={{ background: "#F7F6F2", borderRadius: 10, padding: 14, marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#666", marginBottom: 6 }}><span>Service fee</span><span>{selected.price}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#666", marginBottom: 6 }}><span>Platform fee</span><span>₹25</span></div>
                <div style={{ borderTop: "1px dashed #DDD", paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 15 }}><span>Pay on service</span><span style={{ color: "#1D9E75" }}>₹{parseInt(selected.price.replace(/[^\d]/g, "")) + 25}</span></div>
              </div>

              <button style={styles.btnPrimary} onClick={() => setView("confirm")}>Confirm Booking</button>
            </div>
          </div>
        </>}

        {/* CONFIRM */}
        {view === "confirm" && <>
          <div style={styles.confirmBox}>
            <div style={styles.checkCircle}>✓</div>
            <div style={styles.confirmTitle}>Booking Confirmed!</div>
            <div style={styles.confirmSub}>
              {selected?.name} will reach you in approximately {selected?.eta}.{"\n"}
              You'll receive an SMS confirmation shortly.
            </div>
            <div style={{ background: "#F7F6F2", borderRadius: 14, padding: "16px 20px", width: "100%", marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>BOOKING REFERENCE</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#1D9E75" }}>NF-{Math.random().toString(36).slice(2,8).toUpperCase()}</div>
            </div>
            <button style={{ ...styles.btnPrimary, width: "100%", padding: "14px 0" }} onClick={() => { setView("home"); setSelected(null); }}>Back to Home</button>
            <button style={{ ...styles.btnFull, background: "none", border: "none" }} onClick={() => window.open(`tel:${selected?.phone}`)}>📞 Call {selected?.name?.split(" ")[0]} directly</button>
          </div>
        </>}

        {/* BOTTOM NAV */}
        <div style={styles.bottomNav}>
          {[
            { id:"home", icon:"🔍", label:"Explore" },
            { id:"bookings", icon:"📋", label:"Bookings" },
            { id:"chat_nav", icon:"💬", label:"Messages" },
            { id:"profile", icon:"👤", label:"Profile" },
          ].map(n => (
            <div key={n.id} style={styles.navItem(isHome && n.id === "home")} onClick={() => n.id === "home" && setView("home")}>
              <span style={{ fontSize: 18 }}>{n.icon}</span>
              <span style={styles.navLabel(isHome && n.id === "home")}>{n.label}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
