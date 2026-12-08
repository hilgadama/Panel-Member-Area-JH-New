"""Buat project/tailwind.css dari project/tokens.json. Jalankan: python3 design-system/build-tailwind.py"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
t = json.load(open(os.path.join(HERE, "project", "tokens.json")))
colors = t["color"]["tokens"]

def val(x, theme):
    v = x["value"]
    return v if isinstance(v, str) else v.get(theme, v["light"])

L = [
    "/* Jagoan UI — tema Tailwind CSS v4, dibuat dari tokens.json oleh build-tailwind.py. Jangan edit manual. */",
    '@import "tailwindcss";',
    "",
    "/* Tiga mode tema: data-theme=\"light\", data-theme=\"dark\", atau tanpa atribut = ikut sistem (auto). */",
    "@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));",
    "",
    ":root, [data-theme=\"light\"] {",
]
L += [f"  --jh-{x['name']}: {val(x, 'light')};" for x in colors]
L += ["}"]
dark = [f"  --jh-{x['name']}: {val(x, 'dark')};" for x in colors if not isinstance(x["value"], str)]
L += ["@media (prefers-color-scheme: dark) {", '  :root:not([data-theme="light"]) {']
L += ["  " + d for d in dark] + ["    color-scheme: dark;", "  }", "}"]
L += ['[data-theme="dark"] {'] + dark + ["  color-scheme: dark;", "}", ""]

L += ["@theme inline {", "  --color-*: initial; /* hanya warna Jagoan UI */"]
L += [f"  --color-{x['name']}: var(--jh-{x['name']});" for x in colors]
L += ["}", "", "@theme {"]
fam = t["type"]["families"]
L += [f"  --font-sans: {fam['sans']};", "  /* Semua teks memakai Karla, termasuk kode dan nilai teknis, agar konsisten. */", f"  --font-mono: {fam['mono']};", "  --text-*: initial;"]
for g in t["type"]["groups"]:
    for s in g["styles"]:
        n = s["name"]
        L += [f"  --text-{n}: {s['fontSize']};", f"  --text-{n}--line-height: {s['lineHeight']};",
              f"  --text-{n}--font-weight: {s['fontWeight']};"]
        if "letterSpacing" in s:
            L.append(f"  --text-{n}--letter-spacing: {s['letterSpacing']};")
L.append("  --radius-*: initial;")
L += [f"  --radius-{x['name'].replace('radius-', '')}: {x['value']};" for x in t["radius"]["tokens"]]
L.append("  --breakpoint-*: initial;")
L += [f"  --breakpoint-{x['name'].replace('bp-', '')}: {int(x['value'][:-2]) / 16:g}rem;" for x in t["breakpoint"]["tokens"]]
L.append("  --spacing: 4px; /* p-1 = 4px, p-4 = 16px */")
sh = [x for x in t["shadow"]["tokens"] if x["name"] != "focus-ring"]
L += [f"  --shadow-{x['name'].replace('shadow-', '')}: {val(x, 'light')};" for x in sh]
L += ["}", ""]
sd = [f"  --shadow-{x['name'].replace('shadow-', '')}: {val(x, 'dark')};" for x in sh]
L += ["@media (prefers-color-scheme: dark) {", '  :root:not([data-theme="light"]) {'] + ["  " + d for d in sd] + ["  }", "}"]
L += ['[data-theme="dark"] {'] + sd + ["}", ""]
L += ["""@layer base {
  body { font-family: var(--font-sans); font-size: 14px; line-height: 20px; color: var(--color-ink); background: var(--color-canvas); }
  :focus-visible { outline: 2px solid var(--color-brand-700); outline-offset: 2px; }
  [data-theme="dark"] :focus-visible { outline-color: var(--color-brand-500); }
  @media (width < 48rem) { input, select, textarea { font-size: 16px; line-height: 24px; } }
  @media (prefers-reduced-motion: reduce) { *, ::before, ::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }
}"""]
# Utilitas tambahan (gradasi, ilustrasi, animasi) ditulis tangan di utilities.css dan ditempel apa adanya.
L += ["", open(os.path.join(HERE, "project", "utilities.css")).read().rstrip()]
open(os.path.join(HERE, "project", "tailwind.css"), "w").write("\n".join(L) + "\n")
print("tailwind.css:", len(L), "baris")
