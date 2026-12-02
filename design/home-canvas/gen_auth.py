"""Auth artboards: Login + Register (desktop & mobile). Dark page, white card, original ridge-line visual."""
import os, re, json, math
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "gen_canvas.py")).read().split("files = {")[0]
exec(src)  # ic, head, CSS, LOGO_*, MARK, OUT
P["eye"] = '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
P["refresh"] = '<path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4"/>'

# ---------------- original ridge-line visual ----------------
def terrain():
    W, H, rows, y0, dy = 1440, 520, 24, 140, 15
    out = [f'<svg viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" class="a-terrain">']
    for i in range(rows):
        base = y0 + i * dy
        pts = []
        for x in range(0, W + 1, 16):
            env = 0.25 + 0.75 * (abs(x - 720) / 720) ** 1.3
            h = env * (70 + 46 * math.sin(x / 210 + i * 0.28) + 28 * math.sin(x / 83 + i * 0.61 + 1.3) + 14 * math.sin(x / 37 + i * 1.1))
            y = base - h * (0.5 + 0.5 * i / rows)
            pts.append(f"{x},{y:.1f}")
        d = f"M0,{H} L" + " L".join(pts) + f" L{W},{H} Z"
        cls = "rg rg-accent" if i == 9 else "rg"
        out.append(f'<path class="{cls}" d="{d}"/>')
    out.append("</svg>")
    return "".join(out)
TERRAIN = terrain()

AUTH_CSS = """
.jh .lbl-f{font-weight:600;font-size:14px;line-height:20px;color:var(--ink)}
.jh .inp{height:44px;width:100%;padding:0 14px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface);font:inherit;color:var(--ink)}
.jh .inp:focus{outline:0;border-color:var(--brand);box-shadow:0 0 0 3px var(--brand-tint)}
.jh .inp::placeholder{color:var(--muted)}
.jh .inp-err,.jh .inp-err:focus{border-color:var(--crit)}
.jh .inp-err:focus{box-shadow:0 0 0 3px var(--crit-bg)}
.jh .sel{height:44px;width:100%;padding:0 36px 0 14px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface);font:inherit;color:var(--ink);appearance:none;-webkit-appearance:none;cursor:pointer}
.jh .sel:focus{outline:0;border-color:var(--brand);box-shadow:0 0 0 3px var(--brand-tint)}
.jh .sel-wrap{position:relative}
.jh .sel-wrap svg{position:absolute;right:12px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--muted)}
.jh .field{height:44px;padding-left:14px;border-color:var(--line-strong)}
.jh .pfx{display:flex;align-items:center;gap:8px;height:100%;padding:0 12px;border-right:1px solid var(--line);color:var(--ink-2);font-weight:600}
.jh .pwbtn{width:36px;height:36px;border:0;border-radius:8px;background:transparent;color:var(--muted);display:grid;place-items:center;cursor:pointer;margin-right:3px;flex:none}
.jh .pwbtn:hover{background:var(--hover);color:var(--ink)}
.jh .err{display:flex;gap:6px;align-items:flex-start;color:var(--crit);font-size:12px;line-height:16px;font-weight:600}
.jh .err svg{flex:none;margin-top:1px}
.jh .fld{display:flex;flex-direction:column;gap:6px;min-width:0}
.jh .switch{width:36px;height:20px;flex:none;border-radius:999px;background:var(--line-2);position:relative;border:0;padding:0;cursor:pointer;transition:background-color .15s ease}
.jh .switch::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:999px;background:var(--surface);box-shadow:0 1px 2px #1f1d1b33;transition:transform .15s ease}
.jh .switch[aria-checked="true"]{background:var(--brand)}
.jh .switch[aria-checked="true"]::after{transform:translateX(16px)}
/* page */
.jh .a-wrap{position:relative;min-height:100vh;display:flex;flex-direction:column;background:var(--canvas);overflow:hidden}
.jh .a-dots{position:absolute;inset:0;background-image:radial-gradient(circle,#ffffff2e 1px,transparent 1.3px);background-size:52px 52px;-webkit-mask-image:linear-gradient(#000 0,#000 40%,transparent 78%);mask-image:linear-gradient(#000 0,#000 40%,transparent 78%)}
.jh .a-terrain{position:absolute;left:0;right:0;bottom:0;width:100%;height:520px;display:block}
.jh .rg{fill:var(--canvas);stroke:#edeae62b;stroke-width:1}
.jh .rg-accent{stroke:var(--brand);stroke-opacity:.85;stroke-width:1.5}
.jh .a-bar{position:relative;z-index:2;height:64px;flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 32px;border-bottom:1px solid var(--line);background:var(--canvas)}
.jh .a-main{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;align-items:center;padding:56px 16px 40px}
.jh .a-card{width:100%;max-width:440px;border-radius:22px;padding:36px 36px 32px;background:var(--surface);display:flex;flex-direction:column;gap:20px;box-shadow:0 24px 60px -24px #000000b3}
.jh .a-card.wide{max-width:760px}
.jh .auth-h{font-size:32px;line-height:40px;font-weight:700;letter-spacing:-.01em}
.jh .legal{max-width:440px;text-align:center;color:var(--muted);margin-top:20px}
.jh .legal a{color:var(--ink-2)}
.jh .rule{height:1px;background:var(--line);border:0;margin:0}
.jh .sec-t{font-size:16px;line-height:24px;font-weight:700}
.jh .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:16px}
.jh .or{display:flex;align-items:center;gap:12px;color:var(--muted);font-size:12px;line-height:16px}
.jh .or::before,.jh .or::after{content:"";flex:1;height:1px;background:var(--line)}
/* mobile */
.jh.a-m .a-bar{height:56px;padding:0 16px}
.jh.a-m .a-main{padding:24px 16px 32px}
.jh.a-m .a-card{padding:24px 20px 24px;border-radius:22px;gap:18px}
.jh.a-m .auth-h{font-size:20px;line-height:28px}
.jh.a-m .inp,.jh.a-m .sel,.jh.a-m .field{height:48px;font-size:16px}
.jh.a-m .inp,.jh.a-m .sel,.jh.a-m .field input{font-size:16px}
.jh.a-m .btn{height:48px;font-size:16px;line-height:24px}
.jh.a-m .a-terrain{height:380px}
"""

def tpl(s):
    s = re.sub(r"\[\[ic (\w+)(?: (\d+))?(?: ([\d.]+))?\]\]", lambda m: ic(m.group(1), int(m.group(2) or 16), float(m.group(3) or 1.6)), s)
    return s

GOOGLE = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14a6 6 0 0 1 0-3.9V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z"/></svg>'
FLAG_ID = '<svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="7" fill="#E31B23"/><rect y="7" width="20" height="7" fill="#fff" stroke="#DED8D2" stroke-width=".5"/></svg>'

def bar(prompt, link_text, href):
    return tpl(f"""<header class="a-bar">
    <a href="#" aria-label="Jagoan Hosting"><img class="logo-dark" src="{LOGO_DARK}" alt="Jagoan Hosting" style="height:28px;width:auto"></a>
    <p style="color:var(--ink-2)">{prompt} <a href="{href}" class="link" style="margin-left:4px">{link_text}</a></p>
  </header>""")

def wrap(inner, mobile, h):
    cls = "jh a-wrap a-m" if mobile else "jh a-wrap"
    return f"""<div class="{cls}" data-mode="dark"{' style="width:390px;height:%dpx;min-height:0"' % h if mobile else ''}>
  <div class="a-dots"></div>
  {TERRAIN}
  {inner}
</div>
"""

def build(title, body, w, h, logic):
    props = {"$preview": {"width": w, "height": h}}
    return (head(title).replace("</style>", AUTH_CSS + "</style>") + body + "</x-dc>\n<script type=\"text/x-dc\" data-dc-script data-props='"
            + json.dumps(props) + "'>\n" + logic + "\n</script>\n</body>\n</html>\n")

def ok_banner(text):
    return tpl(f"""<sc-if value="{{{{ done }}}}" hint-placeholder-val="{{{{ false }}}}"><div role="status" style="display:flex;gap:10px;padding:12px 14px;border-radius:10px;background:var(--ok-bg);color:var(--ok)">[[ic check 18 2.2]]<div style="flex:1"><b>{text[0]}</b><p style="color:var(--ink-2)">{text[1]}</p><a href="Main.dc.html" class="link" style="margin-top:4px">Buka Ringkasan[[ic chevron 14 2]]</a></div></div></sc-if>""")

# ---------------- LOGIN ----------------
LOGIN_LOGIC = """class Component extends DCLogic {
  renderVals() {
    const s = this.state || {};
    const email = s.email || '', pw = s.pw || '';
    const emailErr = s.tried ? (!email ? 'Isi email kamu dulu.' : (email.indexOf('@') < 1 ? 'Format email belum benar. Contoh: nama@email.com' : '')) : '';
    const pwErr = s.tried ? (!pw ? 'Isi password kamu.' : '') : '';
    return {
      setEmail: (e) => this.setState({ email: e.target.value }),
      setPw: (e) => this.setState({ pw: e.target.value }),
      togglePw: () => this.setState({ show: !s.show }),
      submit: () => this.setState({ tried: true }),
      showPw: !!s.show, pwType: s.show ? 'text' : 'password', pwLabel: s.show ? 'Sembunyikan password' : 'Tampilkan password',
      emailErr, hasEmailErr: !!emailErr, emailCls: emailErr ? 'inp-err' : '',
      pwErr, hasPwErr: !!pwErr, pwBorder: pwErr ? 'var(--crit)' : 'var(--line-strong)',
      done: !!s.tried && !emailErr && !pwErr,
    };
  }
}"""

def login_card(m):
    sf = "m" if m else ""
    return tpl(f"""<div class="jh a-card" data-mode="light">
      <h1 class="auth-h">Masuk ke akunmu</h1>
      {ok_banner(("Berhasil masuk", "Mengalihkan kamu ke Ringkasan…"))}
      <div class="fld">
        <label class="lbl-f" for="em{sf}">Email</label>
        <input class="inp {{{{ emailCls }}}}" id="em{sf}" type="email" autocomplete="email" inputmode="email" placeholder="nama@email.com" onChange="{{{{ setEmail }}}}" aria-invalid="{{{{ hasEmailErr }}}}">
        <sc-if value="{{{{ hasEmailErr }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ emailErr }}}}</span></sc-if>
      </div>
      <div class="fld">
        <div style="display:flex;justify-content:space-between;align-items:baseline"><label class="lbl-f" for="pw{sf}">Password</label><a href="#" class="link" style="font-size:14px">Lupa password?</a></div>
        <div class="field" style="border-color:{{{{ pwBorder }}}}"><input id="pw{sf}" type="{{{{ pwType }}}}" autocomplete="current-password" placeholder="Masukkan password" onChange="{{{{ setPw }}}}" aria-invalid="{{{{ hasPwErr }}}}"><button type="button" class="pwbtn" onClick="{{{{ togglePw }}}}" aria-label="{{{{ pwLabel }}}}" aria-pressed="{{{{ showPw }}}}">[[ic eye 18 1.7]]</button></div>
        <sc-if value="{{{{ hasPwErr }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ pwErr }}}}</span></sc-if>
      </div>
      <button type="button" class="btn btn-primary" onClick="{{{{ submit }}}}" style="width:100%;height:{'48px' if m else '44px'}">Masuk</button>
      <hr class="rule">
      <button type="button" class="btn btn-secondary" style="width:100%;height:{'48px' if m else '44px'}">{GOOGLE}Masuk dengan Google</button>
      <hr class="rule">
      <p style="color:var(--ink-2)">Belum punya akun? <a href="Register.dc.html" class="link">Daftar</a></p>
    </div>
    <p class="legal cap" style="font-size:12px;line-height:16px;padding:0 8px">Dengan melanjutkan, kamu menyetujui <a href="#">Syarat Layanan</a> dan <a href="#">Kebijakan Privasi</a> Jagoan Hosting.</p>""")

def login(mobile):
    inner = bar("Belum punya akun?", "Daftar", "Register.dc.html") + f'<main class="a-main">{login_card(mobile)}</main>'
    h = 844 if mobile else 900
    return build("Login · mobile" if mobile else "Login · desktop", wrap(inner, mobile, h), 390 if mobile else 1440, h, LOGIN_LOGIC)

# ---------------- REGISTER ----------------
OPT = ' <span class="muted" style="font-weight:500">(opsional)</span>'
def fld(name, label, typ="text", ph="", opt=False, extra="", span=False, sf=""):
    st = ' style="grid-column:1/-1"' if span else ""
    err = "" if opt else f'''<sc-if value="{{{{ f.{name}On }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ f.{name}Msg }}}}</span></sc-if>'''
    inv = "" if opt else f' aria-invalid="{{{{ f.{name}On }}}}"'
    cls = "inp" if opt else f"inp {{{{ f.{name}Cls }}}}"
    return f'''<div class="fld"{st}><label class="lbl-f" for="{name}{sf}">{label}{OPT if opt else ""}</label><input class="{cls}" id="{name}{sf}" type="{typ}" {extra} placeholder="{ph}" value="{{{{ v.{name} }}}}" onChange="{{{{ set.{name} }}}}"{inv}>{err}</div>'''

def sel(name, label, options, opt=True, span=False, sf=""):
    st = ' style="grid-column:1/-1"' if span else ""
    ops = "".join(f"<option>{o}</option>" for o in options)
    err = "" if opt else f'''<sc-if value="{{{{ f.{name}On }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ f.{name}Msg }}}}</span></sc-if>'''
    return f'''<div class="fld"{st}><label class="lbl-f" for="{name}{sf}">{label}{OPT if opt else ""}</label><div class="sel-wrap"><select class="sel" id="{name}{sf}" value="{{{{ v.{name} }}}}" onChange="{{{{ set.{name} }}}}">{ops}</select>[[ic chevdown 16 2]]</div>{err}</div>'''

REG_LOGIC = r"""class Component extends DCLogic {
  renderVals() {
    const s = this.state || {};
    const g = (k, d) => (s[k] === undefined ? (d || '') : s[k]);
    const keys = ['firstName','lastName','email','phone','company','street','street2','city','country','state','postcode','profesi','dob','gender','source','pw','pw2'];
    const v = {};
    keys.forEach((k) => { v[k] = g(k, k === 'country' ? 'Indonesia' : ''); });
    v.tos = !!s.tos;
    const msg = {
      firstName: !v.firstName ? 'Isi nama depan kamu.' : '',
      email: !v.email ? 'Isi email kamu.' : (v.email.indexOf('@') < 1 || v.email.indexOf('.') < 0 ? 'Format email belum benar. Contoh: nama@email.com' : ''),
      phone: !v.phone ? 'Isi nomor telepon kamu.' : (v.phone.replace(/\D/g, '').length < 8 ? 'Nomor telepon terlalu pendek.' : ''),
      street: !v.street ? 'Isi alamat kamu.' : '',
      city: !v.city ? 'Isi kota kamu.' : '',
      state: !v.state ? 'Isi provinsi kamu.' : '',
      postcode: !v.postcode ? 'Isi kode pos.' : (/^\d{5}$/.test(v.postcode) ? '' : 'Kode pos terdiri dari 5 angka.'),
      pw: !v.pw ? 'Buat password kamu.' : (v.pw.length < 8 ? 'Password minimal 8 karakter.' : ''),
      pw2: !v.pw2 ? 'Ulangi password kamu.' : (v.pw2 !== v.pw ? 'Konfirmasi password belum sama.' : ''),
      tos: v.tos ? '' : 'Centang persetujuan ini untuk melanjutkan.',
    };
    const f = {};
    Object.keys(msg).forEach((k) => {
      const m = s.tried ? msg[k] : '';
      f[k + 'Msg'] = m; f[k + 'On'] = !!m; f[k + 'Cls'] = m ? 'inp-err' : ''; f[k + 'Border'] = m ? 'var(--crit)' : 'var(--line-strong)';
    });
    const set = {};
    keys.forEach((k) => { set[k] = (e) => this.setState({ [k]: e.target.value }); });
    set.tos = () => this.setState({ tos: !s.tos });
    const pw = v.pw;
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/i.test(pw) && /\d/.test(pw)) score++;
    if (/[A-Z]/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
    const lv = !pw ? 0 : (score <= 1 ? 1 : (score === 2 ? 2 : 3));
    const sLabel = ['', 'Lemah', 'Sedang', 'Kuat'][lv];
    const sColor = ['var(--line-2)', 'var(--crit)', 'var(--warn)', 'var(--ok)'][lv];
    const mail = s.mail !== false;
    const show = !!s.show;
    const alpha = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%';
    return {
      v, f, set, hasStrength: !!pw, sLabel, sColor, sPct: ['0%', '34%', '67%', '100%'][lv],
      mail, toggleMail: () => this.setState({ mail: !mail }),
      showPw: show, pwType: show ? 'text' : 'password', pwLabel: show ? 'Sembunyikan password' : 'Tampilkan password', togglePw: () => this.setState({ show: !show }),
      pwBorder: f.pwBorder, pw2Border: f.pw2Border, phoneBorder: f.phoneBorder,
      generate: () => { let p = ''; for (let i = 0; i < 14; i++) p += alpha.charAt(Math.floor(Math.random() * alpha.length)); this.setState({ pw: p, pw2: p, show: true }); },
      tosOn: !!msg.tos && !!s.tried, tosMsg: msg.tos,
      submit: () => this.setState({ tried: true }),
      done: !!s.tried && Object.keys(msg).every((k) => !msg[k]),
    };
  }
}"""

def register_card(m):
    sf = "m" if m else ""
    g = "grid2"
    return tpl(f"""<div class="jh a-card wide" data-mode="light" style="gap:{'24px' if m else '28px'}">
      <div style="display:flex;flex-direction:column;gap:6px"><h1 class="auth-h">Buat akun Jagoan Hosting</h1><p class="muted">Satu akun untuk semua layananmu: hosting, domain, VPS, dan email.</p></div>
      {ok_banner(("Akun berhasil dibuat", "Kami kirim email verifikasi ke alamat yang kamu isi."))}
      <div style="display:flex;flex-direction:column;gap:12px">
        <button type="button" class="btn btn-secondary" style="width:100%;height:{'48px' if m else '44px'}">{GOOGLE}Daftar dengan Google</button>
        <p class="cap muted" style="font-size:12px;line-height:16px;text-align:center">Dengan Google, kamu tidak perlu mengisi form di bawah. Data penagihan bisa dilengkapi nanti.</p>
      </div>
      <div class="or">atau daftar manual</div>
      <p class="cap muted" style="font-size:12px;line-height:16px;margin-top:-12px">Semua kolom wajib diisi kecuali yang bertanda opsional.</p>

      <section style="display:flex;flex-direction:column;gap:16px" aria-labelledby="s1{sf}"><h2 id="s1{sf}" class="sec-t">Data diri</h2>
        <div class="{g}">
          {fld("firstName", "Nama depan", ph="Dorothy", extra='autocomplete="given-name"', sf=sf)}
          {fld("lastName", "Nama belakang", opt=True, ph="Rodriguez", extra='autocomplete="family-name"', sf=sf)}
          {fld("email", "Email", typ="email", ph="nama@email.com", extra='autocomplete="email" inputmode="email"', sf=sf)}
          <div class="fld"><label class="lbl-f" for="phone{sf}">Nomor telepon</label><div class="field" style="padding-left:0;border-color:{{{{ phoneBorder }}}}"><span class="pfx">{FLAG_ID}+62</span><input id="phone{sf}" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="812 3456 7890" value="{{{{ v.phone }}}}" onChange="{{{{ set.phone }}}}" aria-invalid="{{{{ f.phoneOn }}}}"></div><sc-if value="{{{{ f.phoneOn }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ f.phoneMsg }}}}</span></sc-if></div>
        </div>
      </section>

      <section style="display:flex;flex-direction:column;gap:16px" aria-labelledby="s2{sf}"><h2 id="s2{sf}" class="sec-t">Alamat penagihan</h2>
        <div class="{g}">
          {fld("company", "Nama perusahaan", opt=True, extra='autocomplete="organization"', sf=sf)}
          {fld("street", "Alamat", extra='autocomplete="address-line1"', sf=sf)}
          {fld("street2", "Alamat baris 2", opt=True, extra='autocomplete="address-line2"', sf=sf)}
          {fld("city", "Kota", extra='autocomplete="address-level2"', sf=sf)}
          {sel("country", "Negara", ["Indonesia", "Malaysia", "Singapura", "Lainnya"], opt=False, sf=sf)}
          <div class="grid2" style="gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(110px,100%),1fr))">{fld("state", "Provinsi", extra='autocomplete="address-level1"', sf=sf)}{fld("postcode", "Kode pos", extra='inputmode="numeric" autocomplete="postal-code"', sf=sf)}</div>
        </div>
      </section>

      <section style="display:flex;flex-direction:column;gap:16px" aria-labelledby="s3{sf}"><h2 id="s3{sf}" class="sec-t">Informasi tambahan <span class="muted" style="font-weight:500;font-size:14px">· opsional</span></h2>
        <div class="{g}">
          {sel("profesi", "Profesi", ["Pilih profesi", "Pelajar atau mahasiswa", "Karyawan", "Freelancer", "Pemilik usaha", "Developer", "Lainnya"], sf=sf)}
          {fld("dob", "Tanggal lahir", typ="date", opt=True, sf=sf)}
          {sel("gender", "Jenis kelamin", ["Pilih jenis kelamin", "Laki-laki", "Perempuan", "Tidak ingin menyebutkan"], sf=sf)}
          {sel("source", "Tahu Jagoan Hosting dari mana?", ["Pilih salah satu", "Google", "Media sosial", "Teman atau rekan", "Iklan", "Lainnya"], sf=sf)}
        </div>
      </section>

      <section style="display:flex;flex-direction:column;gap:16px" aria-labelledby="s4{sf}"><h2 id="s4{sf}" class="sec-t">Keamanan akun</h2>
        <div class="{g}">
          <div class="fld"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><label class="lbl-f" for="pw{sf}">Password</label><sc-if value="{{{{ hasStrength }}}}" hint-placeholder-val="{{{{ true }}}}"><span style="display:flex;align-items:center;gap:8px"><span style="width:64px;height:4px;border-radius:999px;background:var(--hover);overflow:hidden"><span style="display:block;height:100%;width:{{{{ sPct }}}};background:{{{{ sColor }}}}"></span></span><span class="cap" style="font-weight:700;color:{{{{ sColor }}}}">{{{{ sLabel }}}}</span></span></sc-if></div>
            <div class="field" style="border-color:{{{{ pwBorder }}}}"><input id="pw{sf}" type="{{{{ pwType }}}}" autocomplete="new-password" placeholder="Minimal 8 karakter" value="{{{{ v.pw }}}}" onChange="{{{{ set.pw }}}}" aria-invalid="{{{{ f.pwOn }}}}"><button type="button" class="pwbtn" onClick="{{{{ togglePw }}}}" aria-label="{{{{ pwLabel }}}}" aria-pressed="{{{{ showPw }}}}">[[ic eye 18 1.7]]</button></div>
            <sc-if value="{{{{ f.pwOn }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ f.pwMsg }}}}</span></sc-if></div>
          <div class="fld"><label class="lbl-f" for="pw2{sf}">Konfirmasi password</label>
            <input class="inp {{{{ f.pw2Cls }}}}" id="pw2{sf}" type="{{{{ pwType }}}}" autocomplete="new-password" placeholder="Ulangi password" value="{{{{ v.pw2 }}}}" onChange="{{{{ set.pw2 }}}}" aria-invalid="{{{{ f.pw2On }}}}">
            <sc-if value="{{{{ f.pw2On }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ f.pw2Msg }}}}</span></sc-if></div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" onClick="{{{{ generate }}}}" style="align-self:flex-start;height:{'44px' if m else '32px'}">[[ic refresh 14 2]]Buatkan password kuat</button>
      </section>

      <section style="display:flex;flex-direction:column;gap:12px" aria-labelledby="s5{sf}"><h2 id="s5{sf}" class="sec-t">Info dan promo</h2>
        <p class="muted">Kami kirim kabar terbaru dan penawaran sesekali lewat email. Bisa berhenti kapan saja.</p>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2)"><span style="font-weight:600" id="mailtxt{sf}">Terima email info dan promo</span><button type="button" role="switch" class="switch" aria-checked="{{{{ mail }}}}" aria-labelledby="mailtxt{sf}" onClick="{{{{ toggleMail }}}}"></button></div>
      </section>

      <div style="display:flex;flex-direction:column;gap:6px">
        <label style="display:flex;gap:10px;align-items:flex-start;color:var(--ink-2);min-height:{'44px' if m else '24px'}"><input type="checkbox" checked="{{{{ v.tos }}}}" onChange="{{{{ set.tos }}}}" style="width:18px;height:18px;margin:1px 0 0;accent-color:var(--brand);flex:none">Saya sudah membaca dan menyetujui <a href="#" class="link">Syarat Layanan</a> dan <a href="#" class="link">Kebijakan Privasi</a>.</label>
        <sc-if value="{{{{ tosOn }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="err" role="alert">[[ic alert 14 2]]{{{{ tosMsg }}}}</span></sc-if>
      </div>
      <button type="button" class="btn btn-primary" onClick="{{{{ submit }}}}" style="width:100%;height:{'48px' if m else '44px'}">Buat akun</button>
      <p style="text-align:center;color:var(--ink-2)">Sudah punya akun? <a href="Login.dc.html" class="link">Masuk</a> <span class="muted">atau</span> <a href="#" class="link">reset password</a></p>
    </div>""")

def register(mobile):
    inner = bar("Sudah punya akun?", "Masuk", "Login.dc.html") + f'<main class="a-main">{register_card(mobile)}<p class="legal cap" style="font-size:12px;line-height:16px">© 2026 Jagoan Hosting Indonesia</p></main>'
    h = 3280 if mobile else 2220
    return build("Registrasi · mobile" if mobile else "Registrasi · desktop", wrap(inner, mobile, h), 390 if mobile else 1440, h, REG_LOGIC)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for n, s in {"Login.dc.html": login(False), "Login-Mobile.dc.html": login(True), "Register.dc.html": register(False), "Register-Mobile.dc.html": register(True)}.items():
        s = s.replace(' onsubmit="return false"', '')
        open(os.path.join(OUT, n), "w").write(s); print(n, len(s))
