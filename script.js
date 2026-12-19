"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* 1. Section router: shows one section at a time, driven by the URL hash (#about) */
const views = $$(".view");
const ids = views.map(v => v.id);
const links = $$("#sectionList a");

function show(id) {
  if (!ids.includes(id)) id = ids[0];
  views.forEach(v => v.classList.toggle("active", v.id === id));
  links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
  const i = ids.indexOf(id);
  document.title = views[i].dataset.title + " | Sonal Kulkarni";
  renderPager(i);
  $("#sidebar").classList.remove("open");
  window.scrollTo(0, 0);
}
function renderPager(i) {
  const pager = $("#pager");
  pager.innerHTML = "";
  const make = (j, label) => {
    const b = document.createElement("button");
    b.textContent = label.replace("{t}", views[j].dataset.title);
    b.onclick = () => (location.hash = ids[j]);
    pager.append(b);
  };
  if (i > 0) make(i - 1, "\u2039  {t}"); else pager.append(document.createElement("span"));
  if (i < ids.length - 1) make(i + 1, "{t}  \u203A");
}
window.addEventListener("hashchange", () => show(location.hash.slice(1)));
show(location.hash.slice(1));

/* 2. Live clock */
const clock = $("#clock");
const tick = () => (clock.textContent = new Date().toLocaleTimeString("en-GB"));
tick(); setInterval(tick, 1000);

/* 3. Theme toggle, remembered with localStorage (wrapped in try/catch in case storage is blocked) */
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem("theme") || "dark"; } catch { root.dataset.theme = "dark"; }
$("#themeBtn").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
};

/* 4. Search dialog (Ctrl/Cmd + K) using the native <dialog> element */
const dlg = $("#searchDialog"), input = $("#searchInput"), results = $("#searchResults");
function renderResults(q = "") {
  results.innerHTML = "";
  views.filter(v => v.dataset.title.toLowerCase().includes(q.toLowerCase())).forEach(v => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.href = "#" + v.id; a.textContent = v.dataset.title;
    a.onclick = () => dlg.close();
    li.append(a); results.append(li);
  });
  results.firstChild?.firstChild.classList.add("sel");
}
function openSearch() { input.value = ""; renderResults(); dlg.showModal(); input.focus(); }
$("#searchBtn").onclick = openSearch;
input.oninput = () => renderResults(input.value);
input.onkeydown = e => { if (e.key === "Enter") { $("#searchResults a")?.click(); } };
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
});

/* 5. Project cards: expand / collapse "Learn More..." */
$$("#projectGrid .card").forEach(card => {
  const btn = $(".link-btn", card), more = $(".more", card);
  btn.onclick = () => {
    const open = more.hidden;
    more.hidden = !open;
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Show less" : "Learn More...";
  };
});

/* 6. Ambient sound with the Web Audio API (no audio file needed) */
let ctx, gain;
$("#musicBtn").onclick = e => {
  const btn = e.currentTarget;
  if (!ctx) {
    ctx = new AudioContext(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    [220, 277.18, 329.63].forEach(f => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gain); o.start(); });
  }
  const on = btn.getAttribute("aria-pressed") !== "true";
  btn.setAttribute("aria-pressed", on);
  ctx.resume();
  gain.gain.setTargetAtTime(on ? 0.03 : 0, ctx.currentTime, 0.3);
};

/* 7. Contact form: validate, then open the visitor's mail app with the message filled in */
$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, status = $("#formStatus");
  const name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!name || !emailOk || !msg) {
    status.className = "error";
    status.textContent = !name ? "Please enter your name." : !emailOk ? "Please enter a valid email." : "Please write a message.";
    return;
  }
  const body = encodeURIComponent(`${msg}\n\nFrom: ${name} (${email})`);
  location.href = `mailto:sonal.k2817@gmail.com?subject=${encodeURIComponent("Portfolio message from " + name)}&body=${body}`;
  status.className = "ok"; status.textContent = "Opening your email app...";
});

/* 8. Mobile sidebar toggle */
$("#menuBtn").onclick = () => $("#sidebar").classList.toggle("open");
