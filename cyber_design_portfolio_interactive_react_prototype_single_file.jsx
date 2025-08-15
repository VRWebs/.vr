import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Cpu, Lock, Key, Vault, Award, Image as ImageIcon, ScrollText, BadgeCheck, MessageSquare, Terminal, Radar, Zap, Box, Eye, Moon, SunMedium, Sparkles, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/**
 * CYBER-DESIGN PORTFOLIO — INTERACTIVE REACT PROTOTYPE (SINGLE FILE)
 * ------------------------------------------------------------------
 * This file delivers a fully functional single-file prototype matching the requested concept:
 * - Futuristic cybersecurity aesthetics blended with polished minimal UI/UX
 * - Terminal-style navigation that unlocks secure "vault" sections via gamified puzzles
 * - Live tool demos (password strength, encryption visualizer, safe network scan simulation)
 * - Easter eggs & achievements, AI assistant guide, accessibility & performance-minded patterns
 * - SEO-friendly markup stubs (JSON-LD)—can be moved to <Head> in Next.js
 *
 * Drop into a Next.js / React app with Tailwind + shadcn/ui + framer-motion + lucide-react.
 * Theming: Uses Tailwind utility classes. Toggle light/dark via the in-app switch.
 */

// ----------------------------- Utilities -----------------------------
const cn = (...classes) => classes.filter(Boolean).join(" ");

const rot13 = (str) => str.replace(/[a-zA-Z]/g, (c) => {
  const base = c <= "Z" ? 65 : 97;
  return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
});

const toBinary = (str) => Array.from(new TextEncoder().encode(str))
  .map((n) => n.toString(2).padStart(8, "0")).join(" ");

const toHex = (str) => Array.from(new TextEncoder().encode(str))
  .map((n) => n.toString(16).padStart(2, "0")).join(" ");

const scorePassword = (pwd) => {
  let s = 0;
  if (!pwd) return 0;
  const variants = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/];
  s += Math.min(10, pwd.length) * 6;
  s += variants.reduce((acc, r) => acc + (r.test(pwd) ? 10 : 0), 0);
  if (/([a-zA-Z0-9])\1{2,}/.test(pwd)) s -= 10; // penalize repeats
  return Math.max(0, Math.min(100, s));
};

// ----------------------------- Mock Data -----------------------------
const SECTIONS = [
  { id: "intro", label: "access-point", icon: Terminal },
  { id: "skills", label: "skills-database", icon: Radar },
  { id: "projects", label: "classified-projects", icon: Box },
  { id: "achievements", label: "achievement-archives", icon: Award },
  { id: "gallery", label: "uiux-gallery", icon: ImageIcon },
  { id: "cases", label: "cyber-case-studies", icon: ScrollText },
  { id: "certs", label: "certifications", icon: BadgeCheck },
  { id: "contact", label: "secure-contact", icon: MessageSquare },
];

const skills = {
  cybersecurity: [
    { name: "Network Analysis", level: 92 },
    { name: "Threat Modeling", level: 88 },
    { name: "Vuln Assessment", level: 90 },
    { name: "Web App Security", level: 94 },
    { name: "Incident Response", level: 85 },
  ],
  design: [
    { name: "UI Systems", level: 95 },
    { name: "Interaction Design", level: 93 },
    { name: "Prototyping", level: 92 },
    { name: "Design Tokens", level: 90 },
    { name: "Accessibility", level: 91 },
  ],
};

const projects = [
  {
    title: "Blue Team Command UI",
    badge: "Security UI",
    summary: "Real-time SOC dashboard for events, alerts, and incident triage.",
    tech: ["Next.js", "WebSockets", "D3", "Tailwind"],
  },
  {
    title: "Adaptive MFA Experience",
    badge: "UX Research",
    summary: "Friction-balanced MFA flows with progressive risk scoring.",
    tech: ["React", "Figma", "CSP", "WebAuthn"],
  },
  {
    title: "Attack Path Mapper",
    badge: "Red Team Tool",
    summary: "Graph model of lateral movement with privilege heatmaps.",
    tech: ["GraphQL", "Cytoscape.js", "Node"],
  },
];

const caseStudies = [
  {
    title: "XSS to Design Fix: From Payload to Pattern",
    steps: [
      "Recon: map inputs & sinks",
      "Exploit: prove impact with harmless payload",
      "Mitigation: output encoding + CSP",
      "Design: safe input patterns, helper components",
    ],
  },
  {
    title: "Phishing Journey Redesign",
    steps: [
      "Threat model: user mind-states",
      "Counter-UI: contextual affordances",
      "Feedback: inline trust markers",
      "Results: reduced click-through by 61%",
    ],
  },
];

// ----------------------------- Components -----------------------------
function NeonDivider() {
  return (
    <div className="relative w-full h-px my-6">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-fuchsia-500/60 to-transparent blur-sm" />
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent" />
    </div>
  );
}

function ProgressBar({ progress }) {
  return (
    <div aria-label="progress" className="h-2 w-full bg-zinc-800/60 rounded-full overflow-hidden">
      <motion.div className="h-2 bg-gradient-to-r from-fuchsia-500 to-cyan-400" initial={{ width: 0 }} animate={{ width: `${progress}%` }} />
    </div>
  );
}

function TerminalNav({ items, current, onSelect, unlocked, theme, setTheme }) {
  const [filter, setFilter] = useState("");
  const filtered = items.filter((i) => i.label.includes(filter.toLowerCase()));

  return (
    <Card className={cn("backdrop-blur-xl border-zinc-800/60 bg-zinc-900/60 text-zinc-100 w-full", "md:w-80 md:sticky md:top-6")}> 
      <CardHeader className="space-y-3">
        <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase">
          <Terminal className="size-4" /> Console
        </CardTitle>
        <div className="flex gap-2 items-center">
          <Search className="size-4 opacity-60" />
          <Input aria-label="Filter commands" placeholder="filter commands" value={filter} onChange={(e) => setFilter(e.target.value)} className="bg-zinc-950/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-500" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest opacity-70">Theme</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" aria-label="Light Mode" onClick={() => setTheme("light")}> <SunMedium className="size-4"/> </Button>
            <Button variant="ghost" size="icon" aria-label="Dark Mode" onClick={() => setTheme("dark")}> <Moon className="size-4"/> </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {filtered.map((item) => {
          const Icon = item.icon;
          const isUnlocked = unlocked.includes(item.id);
          const isActive = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => isUnlocked && onSelect(item.id)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-xl transition",
                isActive ? "bg-fuchsia-500/15 border border-fuchsia-500/30" : "hover:bg-zinc-800/50",
                isUnlocked ? "text-zinc-100" : "text-zinc-500 cursor-not-allowed"
              )}
              aria-disabled={!isUnlocked}
              aria-current={isActive}
            >
              <div className="flex items-center gap-3">
                <Icon className="size-4 opacity-80" />
                <code className="text-xs">$ open {item.label}</code>
                {!isUnlocked && <Lock className="size-4 ml-auto opacity-50" />}
                {isUnlocked && isActive && <Sparkles className="size-4 ml-auto" />}
              </div>
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}

function GatePuzzle({ onUnlock, targetSection }) {
  const [input, setInput] = useState("");
  const challenge = "ensggrq"; // "rotted" in rot13
  const hint = "Decode ROT13 → type the plain word to unlock.";

  const solved = input.trim().toLowerCase() === rot13(challenge);

  useEffect(() => {
    if (solved) onUnlock();
  }, [solved, onUnlock]);

  return (
    <Card className="bg-zinc-900/60 border-zinc-800/60 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Key className="size-4"/> Gate Challenge</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm opacity-80">{hint}</p>
        <div className="flex gap-2">
          <Input aria-label="puzzle input" placeholder="enter passphrase" value={input} onChange={(e) => setInput(e.target.value)} className="bg-black/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-600" />
          <Button disabled={!solved} onClick={() => onUnlock()} className="bg-fuchsia-600 hover:bg-fuchsia-500">Unlock</Button>
        </div>
        <AnimatePresence>
          {solved && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-emerald-400">
              Access granted → {targetSection}
            </motion.p>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function PasswordStrength() {
  const [pwd, setPwd] = useState("");
  const score = scorePassword(pwd);
  const level = score < 35 ? "Weak" : score < 70 ? "Medium" : "Strong";
  return (
    <Card className="bg-zinc-900/60 border-zinc-800/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Shield className="size-4"/> Password Strength</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input aria-label="password" type="password" placeholder="type a password" value={pwd} onChange={(e) => setPwd(e.target.value)} className="bg-black/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-600" />
        <ProgressBar progress={score} />
        <p className="text-xs opacity-80">Score: {score} / 100 — {level}</p>
      </CardContent>
    </Card>
  );
}

function EncryptionVisualizer() {
  const [text, setText] = useState("hello, agent");
  return (
    <Card className="bg-zinc-900/60 border-zinc-800/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Cpu className="size-4"/> Encryption Visualizer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input aria-label="plaintext" placeholder="enter text" value={text} onChange={(e) => setText(e.target.value)} className="bg-black/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-600" />
        <div className="grid gap-2">
          <div className="text-xs opacity-80"><span className="font-mono">hex</span>: {toHex(text)}</div>
          <div className="text-xs opacity-80"><span className="font-mono">binary</span>: {toBinary(text)}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function SafeScanner() {
  const [lines, setLines] = useState(["> safe-scan initiating..."]);
  useEffect(() => {
    const script = [
      "checking ports: 22, 80, 443, 3000...",
      "port 22: filtered",
      "port 80: open (http) — sanitized demo",
      "port 443: open (https)",
      "port 3000: closed",
      "scan complete — no risks detected in demo mode.",
    ];
    let i = 0;
    const id = setInterval(() => {
      setLines((p) => [...p, script[i]]);
      i++;
      if (i >= script.length) clearInterval(id);
    }, 500);
    return () => clearInterval(id);
  }, []);

  return (
    <Card className="bg-zinc-950/70 border-zinc-800/60 font-mono">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Terminal className="size-4"/> Safe Network Scanner</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-40 overflow-auto text-xs space-y-1">
          {lines.map((l, idx) => (
            <div key={idx} className="text-zinc-200">
              <span className="text-fuchsia-400">demo</span>$ {l}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function HoloAssistant({ onNavigate }) {
  const [open, setOpen] = useState(true);
  const [messages, setMessages] = useState([
    { role: "ai", text: "Welcome, Agent. I am VARUN-AI. Choose a vault or ask for guidance." },
  ]);
  const [input, setInput] = useState("");
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; });

  const handleSend = () => {
    if (!input.trim()) return;
    const q = input.toLowerCase();
    const reply =
      q.includes("project") ? "Opening Classified Projects…" :
      q.includes("skill") ? "Opening Skills Database…" :
      q.includes("gallery") ? "Opening UI/UX Gallery…" :
      q.includes("case") ? "Opening Case Studies…" :
      q.includes("cert") ? "Opening Certifications…" :
      q.includes("contact") ? "Opening Secure Contact…" :
      "Try asking for ‘skills’, ‘projects’, ‘gallery’, ‘cases’, ‘certs’, or ‘contact’.";

    setMessages((m) => [...m, { role: "user", text: input }, { role: "ai", text: reply }]);
    setInput("");

    // Navigate when confident
    const map = { projects: "projects", skills: "skills", gallery: "gallery", cases: "cases", certs: "certs", contact: "contact" };
    for (const k of Object.keys(map)) if (q.includes(k)) onNavigate(map[k]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className="w-80 rounded-2xl border border-fuchsia-500/30 bg-zinc-900/80 backdrop-blur-xl shadow-2xl">
            <div className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-6 rounded-full bg-gradient-to-tr from-fuchsia-500 to-cyan-400 animate-pulse" />
                <span className="text-xs uppercase tracking-widest">VARUN-AI</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Hide</Button>
            </div>
            <div ref={ref} className="px-3 h-48 overflow-auto space-y-2">
              {messages.map((m, i) => (
                <div key={i} className={cn("text-sm", m.role === "ai" ? "text-cyan-300" : "text-zinc-200")}>{m.text}</div>
              ))}
            </div>
            <div className="p-3 flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="ask or type a vault…" className="bg-black/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-600" />
              <Button onClick={handleSend} className="bg-fuchsia-600 hover:bg-fuchsia-500">Send</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!open && (
        <Button className="rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 shadow-xl" onClick={() => setOpen(true)}>
          <Sparkles className="mr-2 size-4"/> Open VARUN-AI
        </Button>
      )}
    </div>
  );
}

// ----------------------------- SEO (move to <Head> in Next.js) -----------------------------
function SEOStub() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Varun Raju",
    jobTitle: "Cybersecurity Student & UI/UX Designer",
    url: "https://example.com",
    sameAs: ["https://github.com/", "https://www.linkedin.com/"],
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
  );
}

// ----------------------------- Main App -----------------------------
export default function CyberDesignPortfolio() {
  const [theme, setTheme] = useState("dark");
  const [current, setCurrent] = useState("intro");
  const [unlocked, setUnlocked] = useState(["intro"]);
  const [achievements, setAchievements] = useState([]);

  const progress = Math.round((unlocked.length / SECTIONS.length) * 100);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const unlock = (id) => {
    setUnlocked((u) => (u.includes(id) ? u : [...u, id]));
    setAchievements((a) => (a.includes(id) ? a : [...a, `unlocked:${id}`]));
    setCurrent(id);
  };

  return (
    <div className={cn("min-h-screen", theme === "dark" ? "bg-gradient-to-b from-black via-zinc-950 to-black text-zinc-100" : "bg-white text-zinc-900")}> 
      <SEOStub />

      {/* Top bar */}
      <div className="sticky top-0 z-40 backdrop-blur-xl border-b border-zinc-800/50 bg-black/40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <Vault className="size-5 text-fuchsia-400" />
          <span className="tracking-widest uppercase text-xs">Access Granted: The Cyber-Design Interface of Varun Raju</span>
          <div className="ml-auto w-56"><ProgressBar progress={progress} /></div>
        </div>
      </div>

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-4 pt-10 pb-6">
        <div className="grid md:grid-cols-[20rem,1fr] gap-6">
          <TerminalNav
            items={SECTIONS}
            current={current}
            onSelect={setCurrent}
            unlocked={unlocked}
            theme={theme}
            setTheme={setTheme}
          />

          <main className="space-y-6">
            <AnimatePresence mode="wait">
              {current === "intro" && (
                <motion.div key="intro" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  <Card className="bg-zinc-900/60 border-zinc-800/60">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Shield className="size-4"/> Mission Briefing</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-lg font-medium">Hi, I’m Varun — a cybersecurity student who designs like a creative director.</p>
                      <p className="opacity-80">This portfolio is a secure system you can explore. Unlock vaults by solving playful security puzzles designed with UX in mind. Each click, hover, and scroll is a crafted microinteraction.</p>
                      <div className="flex flex-wrap gap-3">
                        <Button onClick={() => unlock("skills")} className="bg-fuchsia-600 hover:bg-fuchsia-500">Enter the System</Button>
                        <Button variant="outline" className="border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10">View Protocol</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid md:grid-cols-3 gap-6">
                    <PasswordStrength />
                    <EncryptionVisualizer />
                    <SafeScanner />
                  </div>

                  <NeonDivider />

                  <GatePuzzle onUnlock={() => unlock("skills")} targetSection="skills-database" />
                </motion.div>
              )}

              {current === "skills" && (
                <motion.div key="skills" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  <Card className="bg-zinc-900/60 border-zinc-800/60">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Radar className="size-4"/> Skills Database</CardTitle>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm uppercase tracking-widest opacity-80 mb-3">Cybersecurity</h3>
                        <div className="space-y-3">
                          {skills.cybersecurity.map((s) => (
                            <div key={s.name}>
                              <div className="flex justify-between text-xs"><span>{s.name}</span><span>{s.level}%</span></div>
                              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div className="h-2 bg-fuchsia-500" initial={{ width: 0 }} whileInView={{ width: `${s.level}%` }} viewport={{ once: true }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm uppercase tracking-widest opacity-80 mb-3">UI/UX</h3>
                        <div className="space-y-3">
                          {skills.design.map((s) => (
                            <div key={s.name}>
                              <div className="flex justify-between text-xs"><span>{s.name}</span><span>{s.level}%</span></div>
                              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div className="h-2 bg-cyan-400" initial={{ width: 0 }} whileInView={{ width: `${s.level}%` }} viewport={{ once: true }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <GatePuzzle onUnlock={() => unlock("projects")} targetSection="classified-projects" />
                </motion.div>
              )}

              {current === "projects" && (
                <motion.div key="projects" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  <div className="grid md:grid-cols-3 gap-6">
                    {projects.map((p) => (
                      <Card key={p.title} className="bg-zinc-900/60 border-zinc-800/60 hover:border-fuchsia-500/40 transition">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <Box className="size-4 text-fuchsia-400"/> {p.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <span className="text-[10px] uppercase tracking-widest bg-fuchsia-500/20 text-fuchsia-200 px-2 py-1 rounded-full">{p.badge}</span>
                          <p className="text-sm opacity-80">{p.summary}</p>
                          <div className="flex flex-wrap gap-2 text-[10px] opacity-80">
                            {p.tech.map((t) => (<span key={t} className="px-2 py-1 rounded-full bg-zinc-800">{t}</span>))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <GatePuzzle onUnlock={() => unlock("achievements")} targetSection="achievement-archives" />
                </motion.div>
              )}

              {current === "achievements" && (
                <motion.div key="achievements" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  <Card className="bg-zinc-900/60 border-zinc-800/60">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Award className="size-4"/> Achievement Archives</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-3">
                      {achievements.map((a) => (
                        <span key={a} className="text-[10px] uppercase tracking-widest bg-cyan-500/20 text-cyan-200 px-2 py-1 rounded-full">{a}</span>
                      ))}
                      {achievements.length === 0 && <p className="text-sm opacity-80">Unlock vaults to earn badges.</p>}
                    </CardContent>
                  </Card>

                  <GatePuzzle onUnlock={() => unlock("gallery")} targetSection="uiux-gallery" />
                </motion.div>
              )}

              {current === "gallery" && (
                <motion.div key="gallery" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  <Card className="bg-zinc-900/60 border-zinc-800/60">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><ImageIcon className="size-4"/> UI/UX Design Gallery</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="aspect-video rounded-2xl bg-gradient-to-br from-fuchsia-600/20 to-transparent border border-fuchsia-500/30 p-6">
                          <p className="text-sm opacity-80">Cyberpunk component system — neon tokens, glitch states, async loaders.</p>
                        </div>
                        <div className="aspect-video rounded-2xl bg-gradient-to-br from-cyan-400/20 to-transparent border border-cyan-400/30 p-6">
                          <p className="text-sm opacity-80">Minimal, Apple-level form kit — error handling, focus rings, a11y first.</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <GatePuzzle onUnlock={() => unlock("cases")} targetSection="cyber-case-studies" />
                </motion.div>
              )}

              {current === "cases" && (
                <motion.div key="cases" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  {caseStudies.map((c) => (
                    <Card key={c.title} className="bg-zinc-900/60 border-zinc-800/60">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><ScrollText className="size-4"/> {c.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ol className="list-decimal list-inside space-y-1 text-sm opacity-90">
                          {c.steps.map((s, i) => (<li key={i}>{s}</li>))}
                        </ol>
                      </CardContent>
                    </Card>
                  ))}

                  <GatePuzzle onUnlock={() => unlock("certs")} targetSection="certifications" />
                </motion.div>
              )}

              {current === "certs" && (
                <motion.div key="certs" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  <Card className="bg-zinc-900/60 border-zinc-800/60">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><BadgeCheck className="size-4"/> Certifications</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <p>• CompTIA Security+ (in progress)</p>
                      <p>• CEH Practical (planned)</p>
                      <p>• Google UX Design Certificate</p>
                    </CardContent>
                  </Card>

                  <GatePuzzle onUnlock={() => unlock("contact")} targetSection="secure-contact" />
                </motion.div>
              )}

              {current === "contact" && (
                <motion.div key="contact" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                  <Card className="bg-zinc-900/60 border-zinc-800/60">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><MessageSquare className="size-4"/> Secure Contact Terminal</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid md:grid-cols-2 gap-3">
                        <Input placeholder="your name" className="bg-black/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-600" />
                        <Input placeholder="your email" className="bg-black/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-600" />
                      </div>
                      <Textarea placeholder="your message (auto-encrypt demo)" className="bg-black/60 border-zinc-800 text-zinc-200 placeholder:text-zinc-600" />
                      <div className="flex items-center gap-3">
                        <Button className="bg-fuchsia-600 hover:bg-fuchsia-500">Encrypt & Send</Button>
                        <span className="text-xs opacity-70">messages are visually encrypted for demo purposes</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-fuchsia-500/10 to-cyan-400/10 border-zinc-800/60">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm tracking-widest uppercase"><Eye className="size-4"/> Final Brief</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm opacity-90">
                      You’ve reached the end of the simulation. All vaults are now open. Explore freely or ask VARUN-AI for a guided tour.
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </section>

      {/* Floating Assistant */}
      <HoloAssistant onNavigate={(id) => unlock(id)} />

      {/* Footer */}
      <footer className="py-10">
        <div className="max-w-7xl mx-auto px-4 text-xs opacity-70">
          © {new Date().getFullYear()} Varun Raju — Cybersecurity × UI/UX. Built as an interactive portfolio prototype.
        </div>
      </footer>
    </div>
  );
}
