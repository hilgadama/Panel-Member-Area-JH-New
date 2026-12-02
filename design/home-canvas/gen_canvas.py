"""Generate Jagoan Panel Home artboards (.dc.html) — Linear-inspired, JH orange hint."""
import os, json

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)

LOGO_LIGHT = "/_blob/0f58592d6cf288fe621911ccb559083b"
LOGO_DARK = "/_blob/d8a6a46e4389fe3960411d7d0f990a64"
MARK = "/_blob/d14c7292716c8834d0b06cbbbdf61414"

# ---------- icons (lucide-style, stroke 1.6) ----------
P = {
 "home": '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 "server": '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
 "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 "cpu": '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
 "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 "sparkles": '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
 "receipt": '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
 "lifebuoy": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
 "plug": '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5"/>',
 "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 "search": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 "plus": '<path d="M12 5v14M5 12h14"/>',
 "panel": '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
 "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 "moon": '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 "monitor": '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 "bell": '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
 "chat": '<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/>',
 "x": '<path d="M6 6l12 12M18 6 6 18"/>',
 "send": '<path d="M4 12 20 4l-6 16-3-7z"/>',
 "chevron": '<path d="m9 6 6 6-6 6"/>',
 "chevdown": '<path d="m6 9 6 6 6-6"/>',
 "updown": '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
 "check": '<path d="m5 12 5 5 9-10"/>',
 "alert": '<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
 "box": '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
 "db": '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 "folder": '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 "upload": '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
 "shield": '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
 "gear": '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 "terminal": '<path d="m4 17 6-5-6-5M12 19h8"/>',
 "link": '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 "menu": '<path d="M4 6h16M4 12h16M4 18h16"/>',
 "book": '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
}
def ic(name, size=16, sw=1.6, extra=""):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"{extra}>{P[name]}</svg>')

# ---------- shared CSS ----------
LIGHT = """--canvas:#F4F2EF;--surface:#FFFFFF;--surface-2:#FAF8F6;--hover:#1f1d1b0d;--line:#ECE8E4;--line-2:#DED8D2;--line-strong:#8C847D;
--ink:#1F1D1B;--ink-2:#4A4541;--muted:#6B6560;--brand:#EC652A;--brand-hover:#DD5A20;--brand-tint:#FDF0E8;--peach:#FADFD0;--brand-dash:#F5C8B0;--brand-ink:#B8461A;--on-brand:#FFFFFF;
--ok:#18723F;--ok-bg:#E8F5ED;--warn:#9A5C00;--warn-bg:#FFF4E0;--warn-line:#F5D79A;--crit:#C42020;--crit-bg:#FDECEC;--info:#2F5FB3;--info-bg:#EAF0FB;--online:#1F9D55;
--ring:#B8461A;--shadow-pop:0 16px 40px -16px #1f1d1b40,0 2px 6px #1f1d1b14;--shadow-btn:0 1px 2px #1f1d1b26,inset 0 1px 0 #ffffff33;--shadow-item:0 1px 2px #1f1d1b0f;color-scheme:light;"""
DARK = """--canvas:#0F0E0D;--surface:#171615;--surface-2:#1E1C1B;--hover:#fff0e60f;--line:#2A2725;--line-2:#36322F;--line-strong:#736B65;
--ink:#EDEAE6;--ink-2:#CFC9C3;--muted:#A39C96;--brand:#F07A45;--brand-hover:#F38A5B;--brand-tint:#2A1A12;--peach:#3D2416;--brand-dash:#6A3A20;--brand-ink:#F59368;--on-brand:#1A120D;
--ok:#5BC98A;--ok-bg:#15291D;--warn:#F2B451;--warn-bg:#2E2412;--warn-line:#5C4520;--crit:#F07272;--crit-bg:#331818;--info:#86A8E8;--info-bg:#1A2235;--online:#4ADE80;
--ring:#F07A45;--shadow-pop:0 16px 40px -16px #000000cc,0 2px 6px #00000080;--shadow-btn:0 1px 2px #00000080,inset 0 1px 0 #ffffff1f;--shadow-item:0 1px 2px #00000066;color-scheme:dark;"""

CSS = """
body{margin:0}
.jh{%s font-family:Karla,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:14px;line-height:20px;color:var(--ink);background:var(--canvas);-webkit-font-smoothing:antialiased}
.jh[data-mode="dark"]{%s}
.jh *{box-sizing:border-box}
.jh a{color:var(--brand-ink)} .jh a:hover{color:var(--brand)}
.jh :focus-visible{outline:2px solid var(--ring);outline-offset:2px}
.jh h1,.jh h2,.jh h3,.jh p{margin:0}
.jh .num{font-variant-numeric:tabular-nums}
.jh .muted{color:var(--muted)}
.jh .logo-dark{display:none}
.jh[data-mode="dark"] .logo-light{display:none}
.jh[data-mode="dark"] .logo-dark{display:block}
/* sidebar */
.jh .sidebar{width:240px;flex:none;display:flex;flex-direction:column;gap:2px;padding:12px 10px 12px;transition:width .2s ease}
.jh .sb-top{display:flex;align-items:center;justify-content:space-between;gap:8px;height:40px;padding:0 4px 0 6px;margin-bottom:6px}
.jh .sb-logo{display:flex;align-items:center;text-decoration:none}
.jh .logo-full{height:26px;width:auto}
.jh .logo-mark{display:none;width:28px;height:28px;border-radius:8px}
.jh .icon-btn{width:32px;height:32px;flex:none;display:grid;place-items:center;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}
.jh .icon-btn:hover{background:var(--hover);color:var(--ink)}
.jh .sb-search{display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--muted);font:inherit;cursor:pointer;text-align:left;margin-bottom:6px}
.jh .sb-search:hover{border-color:var(--line-2)}
.jh .kbd{margin-left:auto;font-size:12px;line-height:16px;color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:0 5px;background:var(--surface-2)}
.jh .sb-cta{display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:10px;background:var(--brand-tint);color:var(--brand-ink);font-weight:700;text-decoration:none;margin-bottom:10px}
.jh .sb-cta:hover{color:var(--brand-ink);filter:brightness(.98)}
.jh .grp{font-size:12px;line-height:16px;font-weight:600;color:var(--muted);padding:14px 10px 6px}
.jh .nav-item{display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:10px;color:var(--ink-2);text-decoration:none;font-weight:500;border:1px solid transparent;white-space:nowrap}
.jh .nav-item:hover{background:var(--hover);color:var(--ink)}
.jh .nav-item svg{flex:none;color:var(--muted)}
.jh .nav-item[aria-current="page"]{background:var(--surface);border-color:var(--line);color:var(--ink);font-weight:600;box-shadow:var(--shadow-item)}
.jh .nav-item[aria-current="page"] svg{color:var(--brand)}
.jh .count{margin-left:auto;font-size:12px;line-height:16px;color:var(--muted)}
.jh .count-alert{margin-left:auto;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--brand);color:var(--on-brand);font-size:12px;line-height:18px;font-weight:700;text-align:center}
.jh .sb-bottom{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 4px 0 6px;border-top:1px solid var(--line)}
.jh .seg{display:flex;gap:2px;padding:2px;border-radius:999px;background:var(--hover)}
.jh .seg button{width:30px;height:26px;border:0;border-radius:999px;background:transparent;color:var(--muted);display:grid;place-items:center;cursor:pointer}
.jh .seg button[aria-pressed="true"]{background:var(--surface);color:var(--ink);box-shadow:var(--shadow-item)}
.jh .theme-cycle{display:none}
.jh[data-nav="collapsed"] .sidebar{width:56px;padding-inline:8px}
.jh[data-nav="collapsed"] .lbl{display:none}
.jh[data-nav="collapsed"] .logo-full{display:none!important}
.jh[data-nav="collapsed"] .logo-mark{display:block}
.jh[data-nav="collapsed"] .sb-top{flex-direction:column;height:auto;gap:6px;padding:0}
.jh[data-nav="collapsed"] .nav-item,.jh[data-nav="collapsed"] .sb-search,.jh[data-nav="collapsed"] .sb-cta{justify-content:center;padding:0;width:40px}
.jh[data-nav="collapsed"] .grp{height:1px;padding:0;margin:10px 6px;background:var(--line);overflow:hidden}
.jh[data-nav="collapsed"] .sb-bottom{flex-direction:column;padding:10px 0 0}
.jh[data-nav="collapsed"] .seg{display:none}
.jh[data-nav="collapsed"] .theme-cycle{display:grid}
/* subnav */
.jh .subnav{width:232px;flex:none;display:flex;flex-direction:column;gap:2px;padding:12px 10px;border-left:1px solid var(--line)}
.jh .switcher{display:flex;align-items:center;gap:10px;width:100%%;padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--surface);font:inherit;color:var(--ink);cursor:pointer;text-align:left;margin-bottom:8px}
.jh .switcher small{display:block;font-size:12px;line-height:16px;color:var(--muted)}
/* panel */
.jh .panel{flex:1;min-width:0;margin:8px 8px 8px 0;background:var(--surface);border:1px solid var(--line);border-radius:14px;display:flex;flex-direction:column}
.jh .topbar{height:52px;flex:none;display:flex;align-items:center;gap:8px;padding:0 12px 0 20px;border-bottom:1px solid var(--line)}
.jh .crumb{display:flex;align-items:center;gap:6px;font-weight:600;color:var(--ink)}
.jh .crumb span{color:var(--muted);font-weight:500}
.jh .avatar{width:28px;height:28px;border-radius:999px;background:var(--brand-tint);color:var(--brand-ink);display:grid;place-items:center;font-size:12px;font-weight:700}
.jh .main{width:100%%;max-width:1120px;margin:0 auto;padding:28px 32px 112px;display:flex;flex-direction:column;gap:24px}
/* type */
.jh .h-page{font-size:20px;line-height:28px;font-weight:700;letter-spacing:-.01em}
.jh .h-sec{font-size:16px;line-height:24px;font-weight:600}
.jh .cap{font-size:12px;line-height:16px}
/* buttons */
.jh .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:10px;border:1px solid transparent;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;white-space:nowrap;transition:background-color .15s ease,border-color .15s ease}
.jh .btn-sm{height:32px;padding:0 12px;border-radius:8px}
.jh .btn-primary{background:var(--brand);color:var(--on-brand);box-shadow:var(--shadow-btn)}
.jh .btn-primary:hover{background:var(--brand-hover);color:var(--on-brand)}
.jh .btn-secondary{background:var(--surface);color:var(--ink);border-color:var(--line-2);box-shadow:var(--shadow-item)}
.jh .btn-secondary:hover{background:var(--surface-2);color:var(--ink);border-color:var(--line-strong)}
.jh .btn-ghost{background:transparent;color:var(--ink-2)}
.jh .btn-ghost:hover{background:var(--hover);color:var(--ink)}
.jh .link{color:var(--brand-ink);font-weight:700;text-decoration:none;display:inline-flex;align-items:center;gap:4px}
/* inputs */
.jh .field{display:flex;align-items:center;gap:8px;height:40px;padding:0 4px 0 12px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface);color:var(--muted)}
.jh .field:focus-within{border-color:var(--brand);box-shadow:0 0 0 3px var(--brand-tint)}
.jh .field input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:var(--ink)}
.jh .field input::placeholder{color:var(--muted)}
/* card */
.jh .card{background:var(--surface);border:1px solid var(--line);border-radius:18px;min-width:0}
.jh .well{margin:8px 8px 0;border-radius:10px;background:var(--surface-2);border:1px solid var(--line);height:164px;display:grid;place-items:center;overflow:hidden}
.jh .well svg{width:100%%;height:100%%}
.jh .card-body{padding:16px 20px 20px;display:flex;flex-direction:column;gap:6px;flex:1}
.jh .card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px}
.jh .row{display:flex;align-items:center;gap:12px;padding:12px 20px;border-top:1px solid var(--line);text-decoration:none;color:var(--ink)}
.jh a.row:hover{background:var(--surface-2);color:var(--ink)}
.jh .tile{width:32px;height:32px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--brand-tint);color:var(--brand)}
.jh .tile-neutral{background:var(--hover);color:var(--muted)}
/* badges */
.jh .badge{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border-radius:999px;font-size:12px;line-height:16px;font-weight:700;white-space:nowrap}
.jh .badge i{width:6px;height:6px;border-radius:50%%;background:currentColor}
.jh .b-ok{background:var(--ok-bg);color:var(--ok)}.jh .b-warn{background:var(--warn-bg);color:var(--warn)}.jh .b-crit{background:var(--crit-bg);color:var(--crit)}.jh .b-info{background:var(--info-bg);color:var(--info)}.jh .b-brand{background:var(--brand-tint);color:var(--brand-ink)}.jh .b-neutral{background:var(--hover);color:var(--ink-2)}
/* tabs */
.jh .tabs{display:flex;gap:2px;padding:2px;border-radius:10px;background:var(--hover);flex-wrap:wrap}
.jh .tabs button{height:28px;padding:0 10px;border:0;border-radius:8px;background:transparent;font:inherit;font-weight:500;color:var(--muted);cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.jh .tabs button[aria-pressed="true"]{background:var(--surface);color:var(--ink);font-weight:600;box-shadow:var(--shadow-item)}
/* progress */
.jh .bar{height:6px;border-radius:999px;background:var(--hover);overflow:hidden}
.jh .bar i{display:block;height:100%%;border-radius:999px;background:var(--brand)}
/* illustration */
.jh .i-surf{fill:var(--surface);stroke:var(--line-2);stroke-width:1.5}
.jh .i-dash{fill:none;stroke:var(--line-2);stroke-width:1.5;stroke-dasharray:5 5}
.jh .i-bdash{fill:var(--surface);stroke:var(--brand-dash);stroke-width:1.5;stroke-dasharray:5 5}
.jh .i-skel{fill:var(--line)}
.jh .i-peach{fill:var(--peach)}
.jh .i-brand{fill:var(--brand)}
.jh .i-white{stroke:var(--surface);stroke-width:2;stroke-linecap:round;fill:none}
.jh .i-bstroke{stroke:var(--brand);stroke-width:2;stroke-linecap:round;fill:none}
/* chat */
.jh .fab{position:fixed;right:24px;bottom:24px;width:52px;height:52px;border-radius:999px;border:0;background:var(--brand);color:var(--on-brand);display:grid;place-items:center;cursor:pointer;z-index:30;box-shadow:0 12px 28px -10px #ec652a99,0 2px 6px #1f1d1b26}
.jh .fab:hover{background:var(--brand-hover)}
.jh .fab .online{position:absolute;top:3px;right:3px;width:12px;height:12px;border-radius:50%%;background:var(--online);border:2px solid var(--surface)}
.jh .chat{position:fixed;right:24px;bottom:88px;width:360px;max-width:calc(100%% - 32px);height:500px;max-height:calc(100vh - 120px);z-index:30;background:var(--surface);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow-pop);display:flex;flex-direction:column;overflow:hidden}
.jh .chat-head{display:flex;align-items:center;gap:10px;padding:14px 12px 14px 16px;border-bottom:1px solid var(--line)}
.jh .chat-body{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:var(--surface-2)}
.jh .msg{max-width:84%%;padding:10px 12px;border-radius:14px;background:var(--surface);border:1px solid var(--line);color:var(--ink)}
.jh .msg-me{align-self:flex-end;background:var(--brand-tint);border-color:transparent;color:var(--ink)}
.jh .chip{height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--line-2);background:var(--surface);font:inherit;font-size:12px;font-weight:600;color:var(--ink-2);cursor:pointer}
.jh .chat-foot{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 14px;border-top:1px solid var(--line)}
.jh .chat-foot input{flex:1;min-width:0;height:40px;border:0;outline:0;background:transparent;font:inherit;color:var(--ink)}
@media (max-width:760px){.jh .sidebar,.jh .subnav{display:none}.jh .panel{margin:0;border-radius:0;border:0}.jh .main{padding:20px 16px 112px}.jh .fab{right:16px;bottom:16px}.jh .chat{right:16px;left:16px;width:auto;max-width:none}}
@media (prefers-reduced-motion:reduce){.jh *{transition:none!important}}
""" % (LIGHT, DARK)

def head(title):
    return f"""<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Karla:wght@400;500;600;700&amp;display=swap">
<style>{CSS}</style>
</helmet>
"""

LOGIC = """class Component extends DCLogic {
  componentDidMount() {
    try {
      this.mq = window.matchMedia('(prefers-color-scheme: dark)');
      this.onMq = () => this.setState({ sysDark: this.mq.matches });
      this.onMq();
      this.mq.addEventListener('change', this.onMq);
    } catch (e) {}
  }
  componentWillUnmount() { try { this.mq.removeEventListener('change', this.onMq); } catch (e) {} }
  renderVals() {
    const s = this.state || {};
    const mode = s.mode || this.props.theme || 'auto';
    const eff = mode === 'auto' ? (s.sysDark ? 'dark' : 'light') : mode;
    const nav = s.nav || this.props.nav || '%(nav)s';
    const order = ['light', 'dark', 'auto'];
    const modeLabel = { light: 'Tema: Terang', dark: 'Tema: Gelap', auto: 'Tema: Auto (ikut sistem)' }[mode];
    %(extra_pre)s
    return {
      effMode: eff, nav, modeLabel,
      isLight: mode === 'light', isDark: mode === 'dark', isAuto: mode === 'auto',
      setLight: () => this.setState({ mode: 'light' }),
      setDark: () => this.setState({ mode: 'dark' }),
      setAuto: () => this.setState({ mode: 'auto' }),
      cycleMode: () => this.setState({ mode: order[(order.indexOf(mode) + 1) %% 3] }),
      navCollapsed: nav === 'collapsed', navOpen: nav !== 'collapsed',
      toggleNav: () => this.setState({ nav: nav === 'collapsed' ? 'expanded' : 'collapsed' }),
      chatOpen: !!s.chat,
      toggleChat: () => this.setState({ chat: !s.chat }),
      closeChat: () => this.setState({ chat: false }),
      %(extra_ret)s
    };
  }
}"""

def foot(props, nav="expanded", extra_pre="", extra_ret=""):
    return ("</x-dc>\n<script type=\"text/x-dc\" data-dc-script data-props='" + json.dumps(props, ensure_ascii=False) + "'>\n"
            + LOGIC % {"nav": nav, "extra_pre": extra_pre, "extra_ret": extra_ret} + "\n</script>\n</body>\n</html>\n")

def props(w, h, nav="expanded"):
    return {"theme": {"editor": "enum", "options": ["auto", "light", "dark"], "default": "auto", "section": "Tampilan"},
            "nav": {"editor": "enum", "options": ["expanded", "collapsed"], "default": nav, "section": "Tampilan"},
            "$preview": {"width": w, "height": h}}

def nav_item(icon, label, current=False, right=""):
    cur = ' aria-current="page"' if current else ""
    return f'<a href="#" class="nav-item"{cur} title="{label}">{ic(icon)}<span class="lbl">{label}</span>{right}</a>'

def sidebar(active="Ringkasan", counts=True):
    c = (lambda n: f'<span class="count lbl num">{n}</span>') if counts else (lambda n: "")
    items = [
        nav_item("home", "Ringkasan", active == "Ringkasan"),
        '<div class="grp"><span class="lbl">Layanan</span></div>',
        nav_item("server", "Website &amp; Hosting", active == "Hosting", c(4)),
        nav_item("globe", "Domain", active == "Domain", c(3)),
        nav_item("cpu", "Cloud VPS", False, '<span class="badge b-info lbl" style="margin-left:auto;height:20px">Segera</span>'),
        nav_item("mail", "Email", False, c(1)),
        nav_item("sparkles", "AI Builder", False, '<span class="badge b-brand lbl" style="margin-left:auto;height:20px">Baru</span>'),
        '<div class="grp"><span class="lbl">Akun</span></div>',
        nav_item("receipt", "Tagihan", False, '<span class="count-alert lbl num">3</span>' if counts else ""),
        nav_item("lifebuoy", "Tiket bantuan", False, c(1)),
        nav_item("plug", "Integrasi"),
        nav_item("user", "Profil &amp; keamanan"),
    ]
    return f"""<aside class="sidebar" aria-label="Menu utama">
  <div class="sb-top">
    <a href="#" class="sb-logo" aria-label="Jagoan Hosting, ke Ringkasan">
      <img class="logo-full logo-light" src="{LOGO_LIGHT}" alt="Jagoan Hosting">
      <img class="logo-full logo-dark" src="{LOGO_DARK}" alt="Jagoan Hosting">
      <img class="logo-mark" src="{MARK}" alt="Jagoan Hosting">
    </a>
    <button type="button" class="icon-btn" onClick="{{{{ toggleNav }}}}" aria-label="Ringkas atau buka sidebar" aria-expanded="{{{{ navOpen }}}}">{ic("panel")}</button>
  </div>
  <button type="button" class="sb-search" aria-label="Cari layanan, domain, atau menu">{ic("search")}<span class="lbl">Cari</span><span class="kbd lbl">⌘K</span></button>
  <a href="#" class="sb-cta" title="Pesan layanan">{ic("plus", sw=2)}<span class="lbl">Pesan layanan</span></a>
  {''.join(items)}
  <div class="sb-bottom">
    <div class="seg" role="group" aria-label="Tema tampilan">
      <button type="button" onClick="{{{{ setLight }}}}" aria-pressed="{{{{ isLight }}}}" aria-label="Terang">{ic("sun", 15)}</button>
      <button type="button" onClick="{{{{ setDark }}}}" aria-pressed="{{{{ isDark }}}}" aria-label="Gelap">{ic("moon", 15)}</button>
      <button type="button" onClick="{{{{ setAuto }}}}" aria-pressed="{{{{ isAuto }}}}" aria-label="Auto, ikut sistem">{ic("monitor", 15)}</button>
    </div>
    <button type="button" class="icon-btn theme-cycle" onClick="{{{{ cycleMode }}}}" aria-label="{{{{ modeLabel }}}}" title="{{{{ modeLabel }}}}">{ic("monitor")}</button>
    <a href="#" class="icon-btn" aria-label="Panduan" title="Panduan">{ic("book")}</a>
  </div>
</aside>"""

def topbar(crumbs):
    return f"""<header class="topbar">
    <div class="crumb">{crumbs}</div>
    <div style="flex:1"></div>
    <button type="button" class="icon-btn" aria-label="Notifikasi, 2 belum dibaca" style="position:relative">{ic("bell", 18)}<span style="position:absolute;top:7px;right:8px;width:7px;height:7px;border-radius:50%;background:var(--brand);border:1.5px solid var(--surface)"></span></button>
    <button type="button" class="icon-btn" aria-label="Menu akun Dorothy" style="width:auto;padding:0 6px 0 4px;gap:6px;display:flex;color:var(--ink)"><span class="avatar">DR</span>{ic("chevdown", 14)}</button>
  </header>"""

CHAT = f"""<sc-if value="{{{{ chatOpen }}}}" hint-placeholder-val="{{{{ false }}}}">
  <section class="chat" role="dialog" aria-label="Chat dengan CS">
    <div class="chat-head">
      <span style="position:relative;width:36px;height:36px;flex:none"><img src="{MARK}" alt="" style="width:36px;height:36px;border-radius:10px"><span style="position:absolute;right:-2px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:var(--online);border:2px solid var(--surface)"></span></span>
      <div style="flex:1;min-width:0"><div style="font-weight:700">Tim CS Jagoan</div><div class="cap muted">Online · biasanya balas dalam 2 menit</div></div>
      <button type="button" class="icon-btn" onClick="{{{{ closeChat }}}}" aria-label="Tutup chat">{ic("x", 18)}</button>
    </div>
    <div class="chat-body">
      <div class="cap muted" style="text-align:center">Hari ini</div>
      <div class="msg">Halo, Sobat Jagoan! Ada yang bisa kami bantu? Pilih topik di bawah atau langsung tulis pertanyaanmu.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        <button type="button" class="chip">Pilih paket hosting</button>
        <button type="button" class="chip">Masalah pembayaran</button>
        <button type="button" class="chip">Domain belum aktif</button>
      </div>
      <div class="msg msg-me">Mau tanya, bedanya Web Hosting sama WordPress Hosting apa ya?</div>
      <div class="msg">WordPress Hosting sudah terpasang WordPress dan dioptimalkan untuknya. Web Hosting lebih fleksibel untuk website apa pun. Website kamu nanti pakai apa?</div>
    </div>
    <form class="chat-foot" onsubmit="return false">
      <label for="chatmsg" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Tulis pesan</label>
      <input id="chatmsg" type="text" placeholder="Tulis pesan…">
      <button type="submit" class="btn btn-primary btn-sm" aria-label="Kirim pesan" style="width:36px;padding:0">{ic("send", 16, 2)}</button>
    </form>
  </section>
</sc-if>
<button type="button" class="fab" onClick="{{{{ toggleChat }}}}" aria-label="Chat dengan CS, sedang online" aria-expanded="{{{{ chatOpen }}}}">{ic("chat", 22, 1.8)}<span class="online"></span></button>"""

# ---------- illustrations ----------
ILL_HOSTING = """<svg viewBox="0 0 320 164" aria-hidden="true">
  <rect class="i-dash" x="40" y="18" width="240" height="128" rx="12"/>
  <rect class="i-surf" x="92" y="38" width="136" height="88" rx="10"/>
  <circle class="i-skel" cx="106" cy="50" r="3"/><circle class="i-skel" cx="116" cy="50" r="3"/><circle class="i-skel" cx="126" cy="50" r="3"/>
  <path d="M92 60h136" stroke="var(--line-2)" stroke-width="1.5"/>
  <rect class="i-peach" x="106" y="72" width="64" height="7" rx="3.5"/><rect class="i-skel" x="176" y="72" width="36" height="7" rx="3.5"/>
  <rect class="i-skel" x="106" y="88" width="96" height="7" rx="3.5"/><rect class="i-skel" x="106" y="104" width="58" height="7" rx="3.5"/>
  <circle class="i-brand" cx="214" cy="112" r="14"/><path class="i-white" d="M214 118v-12M209 111l5-5 5 5"/>
</svg>"""

ILL_DOMAIN = """<svg viewBox="0 0 320 164" aria-hidden="true">
  <path class="i-surf" d="M48 164V108a14 14 0 0 1 14-14h196a14 14 0 0 1 14 14v56"/>
  <rect class="i-skel" x="78" y="124" width="70" height="8" rx="4"/><rect class="i-skel" x="156" y="124" width="84" height="8" rx="4"/>
  <rect class="i-skel" x="78" y="140" width="46" height="8" rx="4" opacity=".7"/><rect class="i-skel" x="132" y="140" width="58" height="8" rx="4" opacity=".7"/>
  <rect class="i-bdash" x="64" y="22" width="192" height="40" rx="20"/>
  <circle class="i-peach" cx="86" cy="42" r="9"/><circle class="i-brand" cx="86" cy="42" r="4" opacity=".55"/>
  <rect class="i-peach" x="102" y="38" width="78" height="8" rx="4"/><rect class="i-skel" x="188" y="38" width="30" height="8" rx="4"/>
  <circle class="i-peach" cx="236" cy="42" r="10"/><path class="i-bstroke" d="M236 37v10M231 42h10"/>
  <rect class="i-surf" x="64" y="72" width="192" height="40" rx="20"/>
  <circle class="i-peach" cx="86" cy="92" r="9"/><circle class="i-brand" cx="86" cy="92" r="4"/>
  <rect class="i-peach" x="102" y="88" width="78" height="8" rx="4"/><rect class="i-skel" x="188" y="88" width="30" height="8" rx="4"/>
  <circle class="i-brand" cx="236" cy="92" r="10"/><path class="i-white" d="M236 87v10M231 92h10"/>
</svg>"""

ILL_VPS = """<svg viewBox="0 0 320 164" aria-hidden="true">
  <path class="i-dash" d="M104 14h112M104 150h112M44 52v60M276 52v60"/>
  <rect class="i-surf" x="100" y="40" width="120" height="36" rx="9"/>
  <rect class="i-surf" x="100" y="86" width="120" height="36" rx="9"/>
  <rect class="i-skel" x="114" y="55" width="44" height="6" rx="3"/><rect class="i-skel" x="114" y="101" width="44" height="6" rx="3"/>
  <circle class="i-peach" cx="190" cy="58" r="4"/><circle class="i-brand" cx="204" cy="58" r="4"/>
  <circle class="i-peach" cx="190" cy="104" r="4"/><circle class="i-skel" cx="204" cy="104" r="4"/>
  <rect class="i-brand" x="236" y="26" width="58" height="22" rx="11"/>
  <text x="265" y="41" text-anchor="middle" font-family="Karla, sans-serif" font-size="11" font-weight="700" fill="var(--on-brand)">Segera</text>
</svg>"""

ILL_AI = """<svg viewBox="0 0 240 132" aria-hidden="true">
  <rect class="i-surf" x="20" y="16" width="176" height="104" rx="10"/>
  <path d="M20 36h176" stroke="var(--line-2)" stroke-width="1.5"/>
  <circle class="i-skel" cx="32" cy="26" r="2.5"/><circle class="i-skel" cx="41" cy="26" r="2.5"/><circle class="i-skel" cx="50" cy="26" r="2.5"/>
  <rect class="i-peach" x="34" y="48" width="70" height="44" rx="6"/>
  <rect class="i-skel" x="114" y="50" width="66" height="7" rx="3.5"/><rect class="i-skel" x="114" y="64" width="50" height="7" rx="3.5"/>
  <rect class="i-dash" x="114" y="78" width="66" height="14" rx="7"/>
  <rect class="i-skel" x="34" y="102" width="146" height="6" rx="3" opacity=".7"/>
  <path class="i-brand" d="M206 22l3.6 9.4 9.4 3.6-9.4 3.6L206 48l-3.6-9.4-9.4-3.6 9.4-3.6z"/>
  <path class="i-brand" d="M150 96l18 6-8 3-3 8z" opacity=".95"/>
</svg>"""

# ---------- Desktop · Belum punya layanan ----------
def main_baru():
    body = f"""<div class="jh" data-mode="{{{{ effMode }}}}" data-nav="{{{{ nav }}}}" style="display:flex;min-height:100vh">
{sidebar("Ringkasan", counts=False)}
<div class="panel">
  {topbar("Ringkasan")}
  <main class="main">
    <div style="display:flex;flex-direction:column;gap:4px">
      <h1 class="h-page">Halo, Dorothy</h1>
      <p class="muted">Akunmu sudah siap. Mau mulai dari mana hari ini?</p>
    </div>

    <section class="card" aria-labelledby="acc" style="display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px;padding:14px 16px 14px 20px">
      <div style="display:flex;flex-direction:column;gap:8px;flex:1 1 220px;min-width:0">
        <div style="display:flex;align-items:baseline;gap:8px"><h2 id="acc" style="font-size:14px;font-weight:700">Lengkapi akunmu</h2><span class="cap muted num">1 dari 3 selesai</span></div>
        <div class="bar" style="max-width:240px"><i style="width:33%;background:var(--ok)"></i></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <span class="badge b-ok" style="height:32px;padding:0 12px">{ic("check", 14, 2.2)}Email terverifikasi</span>
        <a href="#" class="btn btn-secondary btn-sm">Isi data penagihan{ic("chevron", 14, 2)}</a>
        <a href="#" class="btn btn-secondary btn-sm">Aktifkan verifikasi 2 langkah{ic("chevron", 14, 2)}</a>
      </div>
    </section>

    <section aria-labelledby="start" style="display:flex;flex-direction:column;gap:12px">
      <h2 id="start" class="h-sec">Mulai dari sini</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:16px">
        <article class="card" style="display:flex;flex-direction:column">
          <div class="well">{ILL_HOSTING}</div>
          <div class="card-body">
            <h3 class="h-sec">Onlinekan website</h3>
            <p class="muted">Web hosting untuk website bisnis, blog, dan toko online. SSL dan backup harian sudah termasuk.</p>
            <p class="cap muted" style="margin-top:2px">mulai <b class="num" style="color:var(--ink);font-size:14px">Rp 25.000</b>/bln</p>
            <div style="margin-top:auto;padding-top:14px"><a href="#" class="btn btn-secondary">Pilih paket hosting</a></div>
          </div>
        </article>
        <article class="card" style="display:flex;flex-direction:column">
          <div class="well">{ILL_DOMAIN}</div>
          <div class="card-body">
            <h3 class="h-sec">Cari nama domain</h3>
            <p class="muted">Daftar domain baru atau pindahkan yang sudah kamu punya. Domain .id mulai Rp 35.000/thn.</p>
            <form onsubmit="return false" style="margin-top:auto;padding-top:14px;display:flex;flex-direction:column;gap:8px">
              <label for="dom" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Nama domain</label>
              <div class="field">{ic("search")}<input id="dom" type="text" placeholder="Ketik nama domain…"><button type="submit" class="btn btn-primary btn-sm">Cari</button></div>
              <a href="#" class="link cap" style="font-size:12px">Pindahkan domain dari tempat lain{ic("chevron", 12, 2)}</a>
            </form>
          </div>
        </article>
        <article class="card" style="display:flex;flex-direction:column">
          <div class="well">{ILL_VPS}</div>
          <div class="card-body">
            <h3 class="h-sec">Cloud VPS</h3>
            <p class="muted">Server sendiri dengan akses root untuk aplikasi dan traffic tinggi. Sedang kami siapkan di panel.</p>
            <div style="margin-top:auto;padding-top:14px"><button type="button" class="btn btn-secondary">{ic("bell")}Kabari aku saat tersedia</button></div>
          </div>
        </article>
      </div>
    </section>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:16px">
      <section class="card" aria-labelledby="ai" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 8px 8px 20px;grid-column:span 2">
        <div style="flex:1 1 260px;display:flex;flex-direction:column;gap:6px;padding:12px 0;min-width:0">
          <span class="badge b-brand" style="align-self:flex-start">Baru</span>
          <h2 id="ai" class="h-sec">Belum punya website? Bikin pakai AI Builder</h2>
          <p class="muted">Ceritakan bisnismu dalam beberapa kalimat. AI menyiapkan draf website yang bisa kamu ubah sendiri.</p>
          <div style="padding-top:8px"><a href="#" class="btn btn-secondary">{ic("sparkles")}Coba AI Builder</a></div>
        </div>
        <div style="width:240px;height:148px;flex:none;border-radius:10px;background:var(--surface-2);border:1px solid var(--line)">{ILL_AI}</div>
      </section>
      <section class="card" aria-labelledby="help" style="padding:20px;display:flex;flex-direction:column;gap:6px">
        <h2 id="help" class="h-sec">Bingung pilih yang mana?</h2>
        <p class="muted">Ceritakan kebutuhanmu, tim kami bantu pilihkan paket yang pas.</p>
        <div style="display:flex;flex-direction:column;gap:2px;margin-top:10px">
          <button type="button" class="btn btn-ghost btn-sm" onClick="{{{{ toggleChat }}}}" style="justify-content:flex-start">{ic("chat")}Chat dengan CS</button>
          <a href="#" class="btn btn-ghost btn-sm" style="justify-content:flex-start">{ic("lifebuoy")}Buka tiket bantuan</a>
          <a href="#" class="btn btn-ghost btn-sm" style="justify-content:flex-start">{ic("book")}Lihat panduan</a>
        </div>
      </section>
    </div>
  </main>
</div>
{CHAT}
</div>
"""
    return head("Ringkasan · belum punya layanan") + body + foot(props(1440, 1180))

# ---------- Desktop · Sudah punya layanan ----------
SERV_PRE = """const tab = s.tab || 'all';
    const all = [
      { name: 'tokobatiksekar.com', meta: 'Web Hosting · Bisnis · 5 aplikasi', kind: 'web', status: 'Aktif', tone: 'ok', until: '18 Des 2026', action: 'Kelola' },
      { name: 'tokobatiksekar.com', meta: 'Domain · perpanjang otomatis aktif', kind: 'dom', status: 'Aktif', tone: 'ok', until: '10 Nov 2027', action: 'Kelola' },
      { name: 'api.tokobatiksekar.com', meta: 'Web Hosting · Personal', kind: 'web', status: 'Menunggu pembayaran', tone: 'warn', until: 'Aktif setelah dibayar', action: 'Bayar' },
      { name: 'rumahkopisekar.id', meta: 'Domain Indonesia', kind: 'dom', status: 'Menunggu data pemilik', tone: 'info', until: 'Belum aktif', action: 'Lengkapi' },
      { name: '@tokobatiksekar.com', meta: 'Email Bisnis · 5 akun', kind: 'mail', status: 'Aktif', tone: 'ok', until: '2 Mar 2027', action: 'Kelola' },
    ];
    const list = all.filter((x) => tab === 'all' || x.kind === tab).map((x) => ({ ...x, isWeb: x.kind === 'web', isDom: x.kind === 'dom', isMail: x.kind === 'mail', badgeClass: 'badge b-' + x.tone }));
    const tabs = [['all', 'Semua', 8], ['web', 'Website & Hosting', 4], ['dom', 'Domain', 3], ['mail', 'Email', 1]].map(([id, label, n]) => ({ id, label, n, on: tab === id, pick: () => this.setState({ tab: id }) }));"""
SERV_RET = "services: list, tabs,"

def main_aktif():
    body = f"""<div class="jh" data-mode="{{{{ effMode }}}}" data-nav="{{{{ nav }}}}" style="display:flex;min-height:100vh">
{sidebar("Ringkasan")}
<div class="panel">
  {topbar("Ringkasan")}
  <main class="main">
    <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px">
      <div style="display:flex;flex-direction:column;gap:4px">
        <h1 class="h-page">Selamat siang, Dorothy</h1>
        <p class="muted">Ada 4 hal yang perlu kamu urus. Layanan lainnya berjalan normal.</p>
      </div>
    </div>

    <section role="alert" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;padding:12px 12px 12px 16px;border-radius:10px;background:var(--warn-bg);border:1px solid var(--warn-line)">
      <span style="color:var(--warn);display:grid">{ic("alert", 20, 1.8)}</span>
      <div style="flex:1 1 320px;min-width:0"><b>2 tagihan sudah lewat jatuh tempo</b><p style="color:var(--ink-2)">Total 3 tagihan belum dibayar <b class="num" style="color:var(--ink)">Rp 465.350</b>. Bayar sekarang supaya layananmu tidak dihentikan sementara.</p></div>
      <div style="display:flex;gap:8px"><a href="#" class="btn btn-ghost btn-sm">Lihat tagihan</a><a href="#" class="btn btn-primary btn-sm">Bayar sekarang</a></div>
    </section>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:16px;align-items:start">
      <div style="display:flex;flex-direction:column;gap:16px;grid-column:span 2;min-width:0">
        <section class="card" aria-labelledby="todo">
          <div class="card-head"><h2 id="todo" class="h-sec">Perlu kamu urus</h2><span class="cap muted num">3 hal</span></div>
          <div class="row"><span class="badge b-crit" style="width:84px;justify-content:center">Berhenti</span><div style="flex:1;min-width:0"><b>Aplikasi twibbon-2026 berhenti</b><p class="cap muted">Container berhenti 2 jam lalu di hosting tokobatiksekar.com.</p></div><a href="#" class="btn btn-secondary btn-sm">Lihat detail</a></div>
          <div class="row"><span class="badge b-warn" style="width:84px;justify-content:center">Storage</span><div style="flex:1;min-width:0"><b>Storage tokobatiksekar.com hampir penuh</b><p class="cap muted num">4,5 dari 5 GB terpakai. Upload file baru bisa gagal.</p></div><a href="#" class="btn btn-secondary btn-sm">Upgrade paket</a></div>
          <div class="row"><span class="badge b-info" style="width:84px;justify-content:center">Dokumen</span><div style="flex:1;min-width:0"><b>rumahkopisekar.id menunggu data pemilik</b><p class="cap muted">Domain .id aktif setelah KTP atau dokumen usaha diunggah.</p></div><a href="#" class="btn btn-secondary btn-sm">Lengkapi data</a></div>
        </section>

        <section class="card" aria-labelledby="svc">
          <div class="card-head" style="flex-wrap:wrap">
            <h2 id="svc" class="h-sec">Layanan kamu</h2>
            <div class="tabs" role="group" aria-label="Filter layanan">
              <sc-for list="{{{{ tabs }}}}" as="t" hint-placeholder-count="4"><button type="button" onClick="{{{{ t.pick }}}}" aria-pressed="{{{{ t.on }}}}">{{{{ t.label }}}} <span class="muted num">{{{{ t.n }}}}</span></button></sc-for>
            </div>
          </div>
          <sc-for list="{{{{ services }}}}" as="sv" hint-placeholder-count="5">
            <a href="#" class="row">
              <span class="tile">
                <sc-if value="{{{{ sv.isWeb }}}}" hint-placeholder-val="{{{{ true }}}}">{ic("server")}</sc-if>
                <sc-if value="{{{{ sv.isDom }}}}" hint-placeholder-val="{{{{ false }}}}">{ic("globe")}</sc-if>
                <sc-if value="{{{{ sv.isMail }}}}" hint-placeholder-val="{{{{ false }}}}">{ic("mail")}</sc-if>
              </span>
              <span style="flex:2 1 0;min-width:0"><b style="display:block;font-weight:600">{{{{ sv.name }}}}</b><span class="cap muted">{{{{ sv.meta }}}}</span></span>
              <span style="flex:1.2 1 0;min-width:0"><span class="{{{{ sv.badgeClass }}}}"><i></i>{{{{ sv.status }}}}</span></span>
              <span class="cap muted num" style="flex:1 1 0;min-width:0">{{{{ sv.until }}}}</span>
              <span class="link" style="font-size:14px">{{{{ sv.action }}}}{ic("chevron", 14, 2)}</span>
            </a>
          </sc-for>
          <div class="row" style="justify-content:space-between"><span class="cap muted">Menampilkan 5 dari 8 layanan</span><a href="#" class="link">Lihat semua{ic("chevron", 14, 2)}</a></div>
        </section>
      </div>

      <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
        <section class="card" aria-labelledby="bill">
          <div class="card-head"><h2 id="bill" class="h-sec">Tagihan</h2><a href="#" class="link">Semua</a></div>
          <div style="padding:0 20px 14px"><p class="cap muted">Belum dibayar</p><p class="num" style="font-size:20px;line-height:28px;font-weight:700">Rp 465.350</p></div>
          <div class="row"><div style="flex:1;min-width:0"><b class="num" style="font-weight:600">INV-202611-0010</b><p class="cap" style="color:var(--crit)">Lewat jatuh tempo · 13 Nov</p></div><span class="num">Rp 30.350</span></div>
          <div class="row"><div style="flex:1;min-width:0"><b class="num" style="font-weight:600">INV-202611-0030</b><p class="cap" style="color:var(--crit)">Lewat jatuh tempo · 22 Nov</p></div><span class="num">Rp 185.000</span></div>
          <div class="row"><div style="flex:1;min-width:0"><b class="num" style="font-weight:600">INV-202611-0044</b><p class="cap muted">Jatuh tempo 3 Des</p></div><span class="num">Rp 250.000</span></div>
          <div class="row" style="background:var(--surface-2);border-radius:0 0 18px 18px"><span class="cap" style="flex:1">Perpanjang otomatis nonaktif</span><a href="#" class="link cap" style="font-size:12px">Aktifkan</a></div>
        </section>

        <section class="card" aria-labelledby="tkt">
          <div class="card-head"><h2 id="tkt" class="h-sec">Tiket bantuan</h2><a href="#" class="link">Semua</a></div>
          <a href="#" class="row"><div style="flex:1;min-width:0"><b style="font-weight:600">Email tidak bisa kirim ke Gmail</b><p class="cap muted">#TKT-20481 · dibalas CS hari ini, 10.12</p></div><span class="badge b-brand">Balas</span></a>
          <div class="row" style="gap:8px"><a href="#" class="btn btn-secondary btn-sm" style="flex:1">Buka tiket baru</a><button type="button" class="btn btn-ghost btn-sm" onClick="{{{{ toggleChat }}}}" style="flex:1">{ic("chat")}Chat CS</button></div>
        </section>

        <section class="card" aria-labelledby="ai2" style="overflow:hidden">
          <div style="margin:8px 8px 0;height:120px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line)">{ILL_AI}</div>
          <div class="card-body">
            <span class="badge b-brand" style="align-self:flex-start">Baru</span>
            <h2 id="ai2" class="h-sec">Bikin website baru pakai AI Builder</h2>
            <p class="muted">Pasang langsung di hosting yang sudah kamu punya.</p>
            <div style="padding-top:8px"><a href="#" class="btn btn-secondary btn-sm">Coba sekarang</a></div>
          </div>
        </section>
      </div>
    </div>
  </main>
</div>
{CHAT}
</div>
"""
    return head("Ringkasan · sudah punya layanan") + body + foot(props(1440, 1280), extra_pre=SERV_PRE, extra_ret=SERV_RET)

# ---------- Desktop · Detail hosting (sidebar auto-collapse) ----------
def hosting_detail():
    sub = [("home", "Ringkasan", False), ("box", "Website &amp; aplikasi", True), ("db", "Database", False), ("link", "FTP", False),
           ("mail", "Email", False), ("folder", "File manager", False), ("shield", "Keamanan", False), ("gear", "Pengaturan", False)]
    subitems = "".join(nav_item(i, l, c) for i, l, c in sub)
    apps = [("toko-utama", "tokobatiksekar.com", "WordPress", "Aktif", "ok"),
            ("blog", "blog.tokobatiksekar.com", "WordPress", "Aktif", "ok"),
            ("twibbon-2026", "twibbon.tokobatiksekar.com", "Docker", "Berhenti", "crit"),
            ("katalog-api", "api.tokobatiksekar.com", "Node.js", "Aktif", "ok"),
            ("landing-promo", "b6c20d5d.panel-01.xcube.id", "Kode sendiri", "Sedang deploy", "info")]
    rows = "".join(f"""<a href="#" class="row"><span class="tile tile-neutral">{ic("box")}</span><span style="flex:1.4 1 0;min-width:0"><b style="display:block;font-weight:600">{n}</b><span class="cap muted">{t}</span></span><span class="cap muted" style="flex:2 1 0;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace">{d}</span><span style="flex:1 1 0"><span class="badge b-{tone}"><i></i>{st}</span></span><span class="muted" style="display:grid">{ic("chevron", 16, 2)}</span></a>""" for n, d, t, st, tone in apps)
    def usage(label, val, pct, color, note):
        return f"""<div style="flex:1 1 200px;display:flex;flex-direction:column;gap:8px;min-width:0"><div style="display:flex;justify-content:space-between"><span class="cap muted" style="font-weight:600">{label}</span><span class="cap num" style="font-weight:700">{val}</span></div><div class="bar"><i style="width:{pct}%;background:{color}"></i></div><span class="cap" style="color:{'var(--warn)' if color=='var(--warn)' else 'var(--muted)'}">{note}</span></div>"""
    body = f"""<div class="jh" data-mode="{{{{ effMode }}}}" data-nav="{{{{ nav }}}}" style="display:flex;min-height:100vh">
{sidebar("Hosting")}
<nav class="subnav" aria-label="Menu hosting tokobatiksekar.com">
  <button type="button" class="switcher"><span class="tile" style="width:28px;height:28px;border-radius:8px">{ic("server", 15)}</span><span style="flex:1;min-width:0"><b style="display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">tokobatiksekar.com</b><small>Web Hosting · Bisnis</small></span><span class="muted" style="display:grid">{ic("updown", 15)}</span></button>
  <div class="field" style="height:32px;border-color:var(--line);margin-bottom:8px">{ic("search", 14)}<label for="subq" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Cari menu hosting</label><input id="subq" type="text" placeholder="Cari menu…"></div>
  {subitems}
  <div style="margin-top:auto;padding:12px 10px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line)"><p class="cap muted">Jatuh tempo</p><p style="font-weight:700">18 Des 2026</p><a href="#" class="link cap" style="font-size:12px;margin-top:4px">Perpanjang{ic("chevron", 12, 2)}</a></div>
</nav>
<div class="panel">
  {topbar('<a href="#" style="color:var(--muted);font-weight:500;text-decoration:none">Website &amp; Hosting</a><span>/</span>tokobatiksekar.com<span>/</span><b style="color:var(--ink)">Website &amp; aplikasi</b>')}
  <main class="main">
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px">
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
        <div style="display:flex;align-items:center;gap:10px"><h1 class="h-page">tokobatiksekar.com</h1><span class="badge b-ok"><i></i>Aktif</span></div>
        <p class="cap muted">Web Hosting · Bisnis · Rp 75.000/bln · ID <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace">SVC-7UWQTL1F</span></p>
      </div>
      <a href="#" class="btn btn-secondary">{ic("folder")}File manager</a>
    </div>

    <section class="card" aria-label="Pemakaian resource" style="display:flex;flex-wrap:wrap;gap:20px 32px;padding:18px 20px">
      {usage("CPU", "0,3 / 2 core", 15, "var(--brand)", "Normal")}
      {usage("RAM", "0,8 / 2 GB", 38, "var(--brand)", "38% terpakai")}
      {usage("Storage", "4,5 / 5 GB", 90, "var(--warn)", "Hampir penuh, pertimbangkan upgrade")}
    </section>

    <section class="card" aria-labelledby="apps">
      <div class="card-head" style="flex-wrap:wrap">
        <div><h2 id="apps" class="h-sec">Aplikasi</h2><p class="cap muted">Website dan aplikasi yang berjalan di hosting ini, termasuk Docker.</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><div class="field" style="height:32px;width:220px">{ic("search", 14)}<label for="appq" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Cari aplikasi</label><input id="appq" type="text" placeholder="Cari aplikasi atau domain"></div><a href="#" class="btn btn-primary btn-sm">{ic("plus", 14, 2.2)}Buat aplikasi</a></div>
      </div>
      {rows}
    </section>
  </main>
</div>
{CHAT}
</div>
"""
    return head("Detail hosting · sidebar ringkas otomatis") + body + foot(props(1440, 1000, "collapsed"), nav="collapsed")

# ---------- Mobile ----------
MOB_CSS_EXTRA = """
.jh .m-top{height:56px;display:flex;align-items:center;gap:4px;padding:0 8px 0 16px;background:var(--surface);border-bottom:1px solid var(--line)}
.jh .m-nav{position:absolute;left:0;right:0;bottom:0;height:64px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));background:var(--surface);border-top:1px solid var(--line)}
.jh .m-nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:12px;line-height:16px;color:var(--muted);text-decoration:none;font-weight:500}
.jh .m-nav a[aria-current="page"]{color:var(--ink);font-weight:700}
.jh .m-nav a[aria-current="page"] svg{color:var(--brand)}
.jh .m-btn{height:48px;font-size:16px;line-height:24px;width:100%}
.jh .m-fab{position:absolute;right:16px;bottom:80px}
.jh .m-sheet{position:absolute;left:0;right:0;bottom:0;height:620px;border-radius:22px 22px 0 0;z-index:40;background:var(--surface);box-shadow:var(--shadow-pop);display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--line)}
.jh .m-scrim{position:absolute;inset:0;background:#0f0e0d73;z-index:35}
"""

MOB_LOGIC = """class Component extends DCLogic {
  renderVals() {
    const s = this.state || {};
    return {
      effMode: this.props.theme || 'light',
      chatOpen: !!s.chat,
      toggleChat: () => this.setState({ chat: !s.chat }),
      closeChat: () => this.setState({ chat: false }),
    };
  }
}"""

def mobile(title, h, content, active="Ringkasan"):
    def mi(icon, label, cur=False, alert=False):
        a = ' aria-current="page"' if cur else ""
        dot = '<span style="position:absolute;top:8px;left:calc(50% + 6px);min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:var(--brand);color:var(--on-brand);font-size:12px;line-height:16px;font-weight:700">3</span>' if alert else ""
        return f'<a href="#"{a} style="position:relative">{ic(icon, 22)}{label}{dot}</a>'
    sheet = f"""<sc-if value="{{{{ chatOpen }}}}" hint-placeholder-val="{{{{ false }}}}">
  <div class="m-scrim" onClick="{{{{ closeChat }}}}"></div>
  <section class="m-sheet" role="dialog" aria-label="Chat dengan CS">
    <div style="width:36px;height:4px;border-radius:999px;background:var(--line-2);margin:8px auto 0"></div>
    <div class="chat-head" style="border-bottom:1px solid var(--line)"><img src="{MARK}" alt="" style="width:36px;height:36px;border-radius:10px"><div style="flex:1"><div style="font-weight:700">Tim CS Jagoan</div><div class="cap muted">Online · biasanya balas dalam 2 menit</div></div><button type="button" class="icon-btn" style="width:44px;height:44px" onClick="{{{{ closeChat }}}}" aria-label="Tutup chat">{ic("x", 20)}</button></div>
    <div class="chat-body"><div class="msg">Halo, Sobat Jagoan! Ada yang bisa kami bantu?</div><div style="display:flex;flex-wrap:wrap;gap:6px"><button type="button" class="chip" style="height:36px">Pilih paket hosting</button><button type="button" class="chip" style="height:36px">Masalah pembayaran</button><button type="button" class="chip" style="height:36px">Domain belum aktif</button></div></div>
    <form class="chat-foot" onsubmit="return false"><label for="mchat" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Tulis pesan</label><input id="mchat" type="text" placeholder="Tulis pesan…" style="font-size:16px"><button type="submit" class="btn btn-primary" aria-label="Kirim pesan" style="width:44px;height:44px;padding:0">{ic("send", 18, 2)}</button></form>
  </section>
</sc-if>"""
    body = f"""<div class="jh" data-mode="{{{{ effMode }}}}" style="width:390px;height:{h}px;position:relative;overflow:hidden">
  <header class="m-top">
    <img class="logo-light" src="{LOGO_LIGHT}" alt="Jagoan Hosting" style="height:26px;width:auto">
    <img class="logo-dark" src="{LOGO_DARK}" alt="Jagoan Hosting" style="height:26px;width:auto">
    <div style="flex:1"></div>
    <button type="button" class="icon-btn" style="width:44px;height:44px" aria-label="Cari">{ic("search", 20)}</button>
    <button type="button" class="icon-btn" style="width:44px;height:44px" aria-label="Notifikasi">{ic("bell", 20)}</button>
    <button type="button" class="icon-btn" style="width:44px;height:44px" aria-label="Menu akun"><span class="avatar" style="width:30px;height:30px">DR</span></button>
  </header>
  <main style="padding:20px 16px 160px;display:flex;flex-direction:column;gap:16px">
{content}
  </main>
  <nav class="m-nav" aria-label="Navigasi bawah">
    {mi("home", "Ringkasan", active == "Ringkasan")}
    {mi("server", "Layanan")}
    <a href="#" style="color:var(--brand-ink);font-weight:700"><span style="width:36px;height:26px;border-radius:9px;background:var(--brand);color:var(--on-brand);display:grid;place-items:center;box-shadow:var(--shadow-btn)">{ic("plus", 18, 2.4)}</span>Pesan</a>
    {mi("receipt", "Tagihan", alert=True)}
    {mi("menu", "Menu")}
  </nav>
  <button type="button" class="fab m-fab" onClick="{{{{ toggleChat }}}}" aria-label="Chat dengan CS, sedang online">{ic("chat", 22, 1.8)}<span class="online"></span></button>
  {sheet}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{json.dumps({"theme": {"editor": "enum", "options": ["light", "dark"], "default": "light", "section": "Tampilan"}, "$preview": {"width": 390, "height": h}})}'>
{MOB_LOGIC}
</script>
</body>
</html>
"""
    return head(title).replace("</style>", MOB_CSS_EXTRA + "</style>") + body

def mobile_baru():
    c = f"""    <div><h1 class="h-page">Halo, Dorothy</h1><p class="muted" style="margin-top:2px">Akunmu sudah siap. Mau mulai dari mana?</p></div>
    <section class="card" aria-labelledby="macc" style="padding:16px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 id="macc" style="font-size:14px;font-weight:700">Lengkapi akunmu</h2><span class="cap muted">1 dari 3</span></div>
      <div class="bar"><i style="width:33%;background:var(--ok)"></i></div>
      <a href="#" class="row" style="padding:12px 0 0;min-height:44px">{ic("receipt")}<span style="flex:1;font-weight:500">Isi data penagihan</span>{ic("chevron", 16, 2)}</a>
      <a href="#" class="row" style="padding:12px 0 0;min-height:44px">{ic("shield")}<span style="flex:1;font-weight:500">Aktifkan verifikasi 2 langkah</span>{ic("chevron", 16, 2)}</a>
    </section>
    <h2 class="h-sec">Mulai dari sini</h2>
    <article class="card" style="display:flex;flex-direction:column">
      <div class="well" style="height:140px">{ILL_DOMAIN}</div>
      <div class="card-body" style="padding:14px 16px 16px">
        <h3 class="h-sec">Cari nama domain</h3>
        <p class="muted">Domain .id mulai Rp 35.000/thn, .com Rp 145.000/thn.</p>
        <form onsubmit="return false" style="display:flex;flex-direction:column;gap:8px;padding-top:10px">
          <label for="mdom" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Nama domain</label>
          <div class="field" style="height:48px">{ic("search", 18)}<input id="mdom" type="text" placeholder="Ketik nama domain…" style="font-size:16px"></div>
          <button type="submit" class="btn btn-primary m-btn">Cari domain</button>
        </form>
      </div>
    </article>
    <article class="card" style="display:flex;flex-direction:column">
      <div class="well" style="height:140px">{ILL_HOSTING}</div>
      <div class="card-body" style="padding:14px 16px 16px">
        <h3 class="h-sec">Onlinekan website</h3>
        <p class="muted">Web hosting mulai Rp 25.000/bln. SSL dan backup harian termasuk.</p>
        <div style="padding-top:10px"><a href="#" class="btn btn-secondary m-btn">Pilih paket hosting</a></div>
      </div>
    </article>
    <article class="card" style="display:flex;flex-direction:column">
      <div class="well" style="height:140px">{ILL_VPS}</div>
      <div class="card-body" style="padding:14px 16px 16px">
        <h3 class="h-sec">Cloud VPS</h3>
        <p class="muted">Server sendiri dengan akses root. Sedang kami siapkan di panel.</p>
        <div style="padding-top:10px"><button type="button" class="btn btn-secondary m-btn">{ic("bell")}Kabari aku</button></div>
      </div>
    </article>
    <section class="card" aria-labelledby="mai" style="padding:16px;display:flex;flex-direction:column;gap:6px">
      <span class="badge b-brand" style="align-self:flex-start">Baru</span>
      <h2 id="mai" class="h-sec">Belum punya website? Bikin pakai AI Builder</h2>
      <p class="muted">Ceritakan bisnismu, AI menyiapkan draf website yang bisa kamu ubah.</p>
      <div style="padding-top:8px"><a href="#" class="btn btn-secondary m-btn">{ic("sparkles")}Coba AI Builder</a></div>
    </section>"""
    return mobile("Ringkasan mobile · belum punya layanan", 2040, c)

def mobile_aktif():
    c = f"""    <div><h1 class="h-page">Selamat siang, Dorothy</h1><p class="muted" style="margin-top:2px">Ada 4 hal yang perlu kamu urus.</p></div>
    <section role="alert" style="display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:10px;background:var(--warn-bg);border:1px solid var(--warn-line)">
      <div style="display:flex;gap:10px"><span style="color:var(--warn);display:grid;flex:none">{ic("alert", 20, 1.8)}</span><div><b>2 tagihan lewat jatuh tempo</b><p style="color:var(--ink-2)">Total belum dibayar <b class="num" style="color:var(--ink)">Rp 465.350</b>.</p></div></div>
      <a href="#" class="btn btn-primary m-btn">Bayar sekarang</a>
    </section>
    <section class="card" aria-labelledby="mtodo">
      <div class="card-head" style="padding:14px 16px"><h2 id="mtodo" class="h-sec">Perlu kamu urus</h2><span class="cap muted">3 hal</span></div>
      <a href="#" class="row" style="padding:12px 16px;align-items:flex-start"><span class="badge b-crit">Berhenti</span><div style="flex:1;min-width:0"><b>twibbon-2026 berhenti</b><p class="cap muted">Container berhenti 2 jam lalu.</p></div>{ic("chevron", 16, 2)}</a>
      <a href="#" class="row" style="padding:12px 16px;align-items:flex-start"><span class="badge b-warn">Storage</span><div style="flex:1;min-width:0"><b>Storage hampir penuh</b><p class="cap muted num">4,5 dari 5 GB di tokobatiksekar.com</p></div>{ic("chevron", 16, 2)}</a>
      <a href="#" class="row" style="padding:12px 16px;align-items:flex-start"><span class="badge b-info">Dokumen</span><div style="flex:1;min-width:0"><b>rumahkopisekar.id</b><p class="cap muted">Unggah KTP atau dokumen usaha.</p></div>{ic("chevron", 16, 2)}</a>
    </section>
    <section class="card" aria-labelledby="msvc">
      <div class="card-head" style="padding:14px 16px"><h2 id="msvc" class="h-sec">Layanan kamu</h2><a href="#" class="link">Semua 8</a></div>
      <a href="#" class="row" style="padding:12px 16px"><span class="tile">{ic("server")}</span><div style="flex:1;min-width:0"><b style="font-weight:600">tokobatiksekar.com</b><p class="cap muted">Web Hosting · s.d. 18 Des 2026</p></div><span class="badge b-ok"><i></i>Aktif</span></a>
      <a href="#" class="row" style="padding:12px 16px"><span class="tile">{ic("globe")}</span><div style="flex:1;min-width:0"><b style="font-weight:600">tokobatiksekar.com</b><p class="cap muted">Domain · s.d. 10 Nov 2027</p></div><span class="badge b-ok"><i></i>Aktif</span></a>
      <a href="#" class="row" style="padding:12px 16px"><span class="tile">{ic("server")}</span><div style="flex:1;min-width:0"><b style="font-weight:600">api.tokobatiksekar.com</b><p class="cap muted">Web Hosting</p></div><span class="badge b-warn"><i></i>Belum dibayar</span></a>
      <a href="#" class="row" style="padding:12px 16px"><span class="tile">{ic("mail")}</span><div style="flex:1;min-width:0"><b style="font-weight:600">@tokobatiksekar.com</b><p class="cap muted">Email Bisnis · 5 akun</p></div><span class="badge b-ok"><i></i>Aktif</span></a>
    </section>
    <section class="card" aria-labelledby="mbill">
      <div class="card-head" style="padding:14px 16px"><h2 id="mbill" class="h-sec">Tagihan</h2><a href="#" class="link">Semua</a></div>
      <div class="row" style="padding:12px 16px"><div style="flex:1"><b class="num" style="font-weight:600">INV-202611-0010</b><p class="cap" style="color:var(--crit)">Lewat jatuh tempo · 13 Nov</p></div><span class="num">Rp 30.350</span></div>
      <div class="row" style="padding:12px 16px"><div style="flex:1"><b class="num" style="font-weight:600">INV-202611-0030</b><p class="cap" style="color:var(--crit)">Lewat jatuh tempo · 22 Nov</p></div><span class="num">Rp 185.000</span></div>
      <div class="row" style="padding:12px 16px"><div style="flex:1"><b class="num" style="font-weight:600">INV-202611-0044</b><p class="cap muted">Jatuh tempo 3 Des</p></div><span class="num">Rp 250.000</span></div>
    </section>
    <section class="card" aria-labelledby="mtkt">
      <div class="card-head" style="padding:14px 16px"><h2 id="mtkt" class="h-sec">Tiket bantuan</h2><a href="#" class="link">Semua</a></div>
      <a href="#" class="row" style="padding:12px 16px"><div style="flex:1;min-width:0"><b style="font-weight:600">Email tidak bisa kirim ke Gmail</b><p class="cap muted">#TKT-20481 · dibalas hari ini</p></div><span class="badge b-brand">Balas</span></a>
    </section>"""
    return mobile("Ringkasan mobile · sudah punya layanan", 1820, c)

files = {
    "Main.dc.html": main_baru(),
    "Home-Aktif.dc.html": main_aktif(),
    "Hosting-Detail.dc.html": hosting_detail(),
    "Mobile-Baru.dc.html": mobile_baru(),
    "Mobile-Aktif.dc.html": mobile_aktif(),
}
for n, s in files.items():
    s = s.replace(' onsubmit="return false"', '').replace('<form', '<div').replace('</form>', '</div>').replace('type="submit"', 'type="button"')
    open(os.path.join(OUT, n), "w").write(s)
    print(n, len(s))
