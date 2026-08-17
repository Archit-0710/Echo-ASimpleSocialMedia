import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ImagePlus, LogOut, MoreHorizontal, Play, Plus, RefreshCw, Send, Sparkles, Trash2, X } from "lucide-react";
import { api } from "./api";

const initials = (email = "") => email.slice(0, 2).toUpperCase() || "LU";
const displayName = (email = "") => email.split("@")[0].replace(/[._-]/g, " ");
const timeAgo = (date) => {
  const seconds = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(date));
};

function Logo() { return <a className="logo" href="#top"><span>✦</span> Echo</a>; }

function Auth({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      if (mode === "register") { await api.register(email, password); }
      const result = await api.login(email, password);
      onAuth(result.access_token, email);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return <main className="auth-page">
    <section className="auth-art"><Logo /><div className="orb orb-one" /><div className="orb orb-two" /><div className="art-content"><p className="eyebrow"><Sparkles size={15} /> A space for your moments</p><h1>See life in<br /><em>full color.</em></h1><p>Share the frames, stories, and fleeting things that move you.</p></div><div className="art-card"><div className="art-image" /><span>the little things</span><i>✦</i></div></section>
    <section className="auth-panel"><div className="auth-mobile-logo"><Logo /></div><div className="form-wrap"><p className="eyebrow purple">WELCOME TO ECHO</p><h2>{mode === "login" ? "Welcome back." : "Create your world."}</h2><p className="form-intro">{mode === "login" ? "Sign in to catch up with your community." : "Join a community built around what inspires you."}</p><form onSubmit={submit}><label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength="8" required /></label>{error && <p className="form-error">{error}</p>}<button className="primary-btn" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}<ArrowUpRight size={18} /></button></form><p className="switch-copy">{mode === "login" ? "New to Echo?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p></div></section>
  </main>;
}

function Composer({ token, onPosted, onClose }) {
  const [file, setFile] = useState(null); const [caption, setCaption] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const input = useRef(); const preview = useMemo(() => file && URL.createObjectURL(file), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const submit = async (event) => { event.preventDefault(); if (!file) return setError("Choose an image or video to share."); setBusy(true); setError(""); try { const post = await api.upload(file, caption, token); onPosted(post); onClose(); } catch (err) { setError(err.message); } finally { setBusy(false); } };
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="composer" onMouseDown={(e) => e.stopPropagation()}><header><div><p className="eyebrow purple">NEW POST</p><h2>Share a moment</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X /></button></header><form onSubmit={submit}><button type="button" className={`dropzone ${preview ? "has-preview" : ""}`} onClick={() => input.current.click()}>{preview ? file.type.startsWith("video/") ? <video src={preview} /> : <img src={preview} alt="Selected preview" /> : <><ImagePlus size={31} /><strong>Choose a photo or video</strong><span>JPG, PNG, GIF, MP4 and more</span></>}</button><input ref={input} type="file" accept="image/*,video/*" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} /><label>Caption<textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Give your moment some context…" maxLength="1000" /></label>{error && <p className="form-error">{error}</p>}<button className="primary-btn" disabled={busy}>{busy ? "Sharing…" : "Share to Echo"}<Send size={17} /></button></form></section></div>;
}

function Feed({ token, email, onLogout }) {
  const [posts, setPosts] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [composer, setComposer] = useState(false);
  const load = async () => { setLoading(true); setError(""); try { const data = await api.feed(token); setPosts(data.posts); } catch (err) { setError(err.message); if (/credentials|token|authorized/i.test(err.message)) onLogout(); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const addPost = (post) => setPosts((current) => [{ ...post, email, is_owner: true }, ...current]);
  const removePost = async (id) => { if (!window.confirm("Remove this post permanently?")) return; try { await api.deletePost(id, token); setPosts((current) => current.filter((post) => post.id !== id)); } catch (err) { setError(err.message); } };
  return <div className="app-shell" id="top"><nav><Logo /><div className="nav-actions"><button className="new-post" onClick={() => setComposer(true)}><Plus size={18} /> <span>New post</span></button><button className="profile-chip" title={email}><b>{initials(email)}</b><span>{displayName(email)}</span></button><button className="logout-btn" onClick={onLogout} title="Sign out"><LogOut size={19} /></button></div></nav><main className="feed"><section className="feed-intro"><div><p className="eyebrow purple">YOUR COMMUNITY</p><h1>Good to see you,<br /><em>{displayName(email)}.</em></h1></div><button className="round-add" onClick={() => setComposer(true)} aria-label="Create post"><Plus /></button></section>{error && <div className="notice"><span>{error}</span><button onClick={load}><RefreshCw size={16} /> Try again</button></div>}{loading ? <div className="loading-grid">{[1,2,3].map((x) => <div className="skeleton" key={x} />)}</div> : posts.length ? <section className="post-grid">{posts.map((post) => <article className="post-card" key={post.id}><div className="post-media">{post.file_type === "video" ? <><video src={post.url} controls preload="metadata" /><span className="video-badge"><Play size={14} fill="currentColor" /> Video</span></> : <img src={post.url} alt={post.caption || "Shared post"} loading="lazy" />}</div><div className="post-body"><div className="post-meta"><div className="avatar">{initials(post.email)}</div><div><strong>{displayName(post.email)}</strong><span>{timeAgo(post.created_at)}</span></div>{post.is_owner ? <button className="delete-btn" onClick={() => removePost(post.id)} aria-label="Delete post"><Trash2 size={17} /></button> : <button className="more-btn" aria-label="More options"><MoreHorizontal size={20} /></button>}</div>{post.caption && <p className="caption">{post.caption}</p>}</div></article>)}</section> : <section className="empty"><div>✦</div><h2>Your feed is ready for a first spark.</h2><p>Share a photo or video to start your story.</p><button className="primary-btn" onClick={() => setComposer(true)}>Create a post <Plus size={17} /></button></section>}</main>{composer && <Composer token={token} onPosted={addPost} onClose={() => setComposer(false)} />}</div>;
}

export default function App() {
  const [session, setSession] = useState(() => ({ token: localStorage.getItem("echo_token"), email: localStorage.getItem("echo_email") }));
  const login = (token, email) => { localStorage.setItem("echo_token", token); localStorage.setItem("echo_email", email); setSession({ token, email }); };
  const logout = () => { localStorage.removeItem("echo_token"); localStorage.removeItem("echo_email"); setSession({ token: null, email: null }); };
  return session.token ? <Feed token={session.token} email={session.email} onLogout={logout} /> : <Auth onAuth={login} />;
}
