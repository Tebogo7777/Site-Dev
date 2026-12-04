"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type Project = { id: string; name: string; slug: string; template: string; updated_at: string };
const templates = [
  { id: "professional", name: "Professional", note: "Trusted and polished", symbol: "▤" },
  { id: "minimal", name: "Minimal", note: "Simple and modern", symbol: "◫" },
  { id: "bold", name: "Bold", note: "Confident and expressive", symbol: "✳" }
];

export default function Home() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("My company website");
  const [template, setTemplate] = useState("professional");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("Sign in to create and save websites to your workspace.");

  async function loadProjects() {
    const response = await fetch("/api/projects");
    if (response.ok) setProjects(await response.json());
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user?.email ?? null);
      if (data.user) loadProjects();
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user.email ?? null);
      if (session?.user) loadProjects(); else setProjects([]);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setNotice(error ? error.message : "Check your email for your secure sign-in link.");
    setBusy(false);
  }

  async function createProject() {
    setBusy(true);
    const response = await fetch("/api/projects", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, template, content: { company: name, headline: "Ideas that move your business forward.", description: "Tell customers what makes your company different.", colour: "#176b4b" } })
    });
    const result = await response.json();
    setNotice(response.ok ? "Your website project has been saved." : (result.error ?? "Could not save project."));
    if (response.ok) { setProjects((current) => [result, ...current]); setName("My next website"); }
    setBusy(false);
  }

  async function signOut() { await supabase.auth.signOut(); setUser(null); setProjects([]); }

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="mark">S</span> StudioSite</a><div className="topright">{user ? <><span className="signed">Workspace · {user}</span><button className="quiet" onClick={signOut}>Sign out</button></> : <span className="signed">Website platform for business</span>}</div></header>
    <section className="hero"><div className="eyebrow">YOUR BUSINESS, ONLINE</div><h1>Build a website that<br/><em>moves business forward.</em></h1><p>Choose a design, shape your brand and manage every company website from one simple workspace.</p><div className="hero-tags"><span>✦ 3 adaptable templates</span><span>◉ Brand colour controls</span><span>↗ Publish-ready projects</span></div></section>
    <section className="content">
      <div className="section-heading"><div><div className="eyebrow">WORKSPACE</div><h2>{user ? "Your websites" : "Get started with StudioSite"}</h2><p>{user ? "Create and organise your company's website projects." : "Sign in securely to save projects to your own account."}</p></div><span className="plan">STARTER WORKSPACE</span></div>
      {!user ? <div className="auth-card"><div className="auth-icon">✉</div><h3>Sign in to your workspace</h3><p>We'll email you a secure, one-time sign-in link. No password required.</p><form onSubmit={signIn}><input type="email" required placeholder="Work email address" value={email} onChange={e => setEmail(e.target.value)}/><button className="primary" disabled={busy}>{busy ? "Sending…" : "Email me a sign-in link"}</button></form><small>{notice}</small></div> :
      <><div className="create-card"><div><div className="eyebrow">NEW PROJECT</div><h3>Start a company website</h3><p>Name your project and select a starting design.</p></div><label className="project-name"><span>Project name</span><input value={name} onChange={e => setName(e.target.value)} maxLength={70}/></label><div className="template-grid">{templates.map(t => <button key={t.id} onClick={() => setTemplate(t.id)} className={"template-card "+(template===t.id?"selected":"")}><span className="template-art">{t.symbol}</span><b>{t.name}</b><small>{t.note}</small></button>)}</div><button className="primary create" onClick={createProject} disabled={busy || !name.trim()}>{busy ? "Saving…" : "＋ Create website project"}</button></div>
      <div className="project-heading"><h3>Saved projects</h3><span>{projects.length} {projects.length===1?"project":"projects"}</span></div>{projects.length ? <div className="project-list">{projects.map(p => <article className="project-row" key={p.id}><div className="project-icon">▧</div><div className="project-info"><b>{p.name}</b><small>{p.template} template · Updated {new Date(p.updated_at).toLocaleDateString()}</small></div><span className="saved">SAVED</span></article>)}</div> : <div className="empty">Your saved websites will appear here after you create your first project.</div>}</>}
      <p className="notice">{notice}</p>
    </section>
    <footer>StudioSite <span>Built for ambitious businesses · South Africa</span></footer>
  </main>;
}