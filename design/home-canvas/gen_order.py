"""Generate order-form artboards (Konfigurasi, Akun, Mobile) reusing the Jagoan Panel canvas styles."""
import os, json
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "gen_canvas.py")).read().split("files = {")[0]
exec(src)  # brings ic, head, CSS, LOGO_*, MARK, OUT, json

ORDER_CSS = """
.jh .o-head{height:64px;display:flex;align-items:center;gap:16px;padding:0 24px;background:var(--surface);border-bottom:1px solid var(--line)}
.jh .steps{display:flex;align-items:center;gap:8px;margin:0 auto;list-style:none;padding:0}
.jh .steps li{display:flex;align-items:center;gap:8px;color:var(--muted);font-weight:500}
.jh .steps .n{width:24px;height:24px;border-radius:999px;display:grid;place-items:center;font-size:12px;font-weight:700;border:1px solid var(--line-2);background:var(--surface);color:var(--muted)}
.jh .steps li[aria-current="step"]{color:var(--ink);font-weight:700}
.jh .steps li[aria-current="step"] .n{background:var(--brand);border-color:var(--brand);color:var(--on-brand)}
.jh .steps .done .n{background:var(--brand-tint);border-color:transparent;color:var(--brand-ink)}
.jh .steps .sep{width:32px;height:1px;background:var(--line-2)}
.jh .o-wrap{width:100%;max-width:1120px;margin:0 auto;padding:28px 24px 96px;display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
.jh .o-main{flex:999 1 560px;min-width:0;display:flex;flex-direction:column;gap:16px}
.jh .o-side{flex:1 1 340px;min-width:0;position:sticky;top:24px;display:flex;flex-direction:column;gap:12px}
.jh .sec{padding:20px 24px 24px;display:flex;flex-direction:column;gap:16px}
.jh .sec-h{display:flex;align-items:flex-start;gap:12px}
.jh .sec-n{width:24px;height:24px;flex:none;border-radius:999px;background:var(--hover);color:var(--ink-2);display:grid;place-items:center;font-size:12px;font-weight:700;margin-top:0}
.jh .opt{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:1px solid var(--line-2);border-radius:12px;background:var(--surface);font:inherit;color:var(--ink);text-align:left;cursor:pointer;transition:border-color .15s ease,background-color .15s ease}
.jh .opt:hover{border-color:var(--line-strong)}
.jh .opt[aria-checked="true"]{border-color:var(--brand);background:var(--brand-tint);box-shadow:0 0 0 1px var(--brand) inset}
.jh .radio{width:18px;height:18px;flex:none;border-radius:999px;border:1.5px solid var(--line-strong);display:grid;place-items:center;background:var(--surface)}
.jh .opt[aria-checked="true"] .radio{border-color:var(--brand)}
.jh .opt[aria-checked="true"] .radio::after{content:"";width:8px;height:8px;border-radius:999px;background:var(--brand)}
.jh .dseg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:8px}
.jh .dseg .opt{flex-direction:column;align-items:flex-start;gap:6px;padding:12px 14px;min-height:88px}
.jh .dseg .opt svg{color:var(--muted)}
.jh .dseg .opt[aria-checked="true"] svg{color:var(--brand)}
.jh .note{display:flex;gap:10px;padding:12px 14px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line);color:var(--ink-2)}
.jh .note svg{flex:none;color:var(--brand);margin-top:2px}
.jh .switch{width:36px;height:20px;flex:none;border-radius:999px;background:var(--line-2);position:relative;transition:background-color .15s ease}
.jh .switch::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:999px;background:var(--surface);box-shadow:0 1px 2px #1f1d1b33;transition:transform .15s ease}
.jh .opt[aria-checked="true"] .switch{background:var(--brand)}
.jh .opt[aria-checked="true"] .switch::after{transform:translateX(16px)}
.jh .sum-line{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.jh .strike{text-decoration:line-through;color:var(--muted);font-size:12px}
.jh .lbl-f{font-weight:600;font-size:14px}
.jh .inp{height:40px;width:100%;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface);font:inherit;color:var(--ink)}
.jh .inp:focus{outline:0;border-color:var(--brand);box-shadow:0 0 0 3px var(--brand-tint)}
.jh .inp::placeholder{color:var(--muted)}
.jh .dtabs{display:flex;gap:4px;border-bottom:1px solid var(--line);overflow-x:auto}
.jh .dtabs button{height:40px;padding:0 12px;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;background:none;font:inherit;font-weight:600;color:var(--muted);white-space:nowrap;cursor:pointer}
.jh .dtabs button:hover{color:var(--ink)}
.jh .dtabs button[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--brand)}
.jh .sel{height:40px;width:100%;padding:0 36px 0 12px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface);font:inherit;color:var(--ink);appearance:none;-webkit-appearance:none;cursor:pointer}
.jh .sel-wrap{position:relative}
.jh .sel-wrap svg{position:absolute;right:12px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--muted)}
.jh .feat b{font-weight:700;color:var(--ink)}
.jh .m-bar{position:absolute;left:0;right:0;bottom:0;padding:12px 16px 16px;background:var(--surface);border-top:1px solid var(--line);display:flex;flex-direction:column;gap:10px;z-index:20}
@media (max-width:760px){.jh .steps .t{display:none}.jh .o-side{position:static}}
"""

ORDER_LOGIC_CORE = """
    const s = this.state || {};
    const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
    const normalPm = 65000;
    const durs = [ { id: 1, label: '1 bulan', pm: 65000 }, { id: 12, label: '12 bulan', pm: 55000 }, { id: 24, label: '24 bulan', pm: 50000 }, { id: 36, label: '36 bulan', pm: 45000 } ];
    const dur = s.dur || 12;
    const cur = durs.find((x) => x.id === dur);
    const pm = cur.pm;
    const durLabel = cur.label;
    const durations = durs.map((x) => ({ ...x, on: x.id === dur, pmText: rp(x.pm) + '/bln', total: rp(x.pm * x.id),
      hasSave: x.id > 1, save: 'Hemat ' + Math.round((1 - x.pm / normalPm) * 100) + '%', best: x.id === 36, hasPerk: false, perk: '',
      pick: () => this.setState({ dur: x.id }) }));
    const dmode = s.dmode || 'new';
    const modes = [
      { id: 'new', label: 'Daftar domain baru' },
      { id: 'own', label: 'Pakai domain sendiri' },
      { id: 'transfer', label: 'Pindahkan domain' },
      { id: 'later', label: 'Tanpa domain' },
    ].map((m) => ({ ...m, on: m.id === dmode, pick: () => this.setState({ dmode: m.id }) }));
    const checked = s.checked !== false;
    const domPrice = 145000;
    let domLine = '', domPriceText = '', domStrike = '', domCost = 0, saving = normalPm * dur - pm * dur;
    if (dmode === 'new') { domLine = 'tokobatiksekar.com · 1 tahun'; domPriceText = 'Gratis'; domStrike = rp(domPrice); saving += domPrice; }
    if (dmode === 'own') { domLine = 'Pakai domain sendiri'; domPriceText = 'Rp 0'; }
    if (dmode === 'transfer') { domLine = 'Transfer domain · +1 tahun'; domCost = domPrice; domPriceText = rp(domPrice); }
    if (dmode === 'later') { domLine = 'Domain gratis, klaim nanti dari panel'; domPriceText = 'Rp 0'; }
    const adds = [ { id: 'mail', label: 'Email Bisnis', sub: 'Email dengan nama domainmu sendiri', pm: 20000 } ];
    const addOn = s.adds || {};
    const addons = adds.map((a) => ({ ...a, on: !!addOn[a.id], priceText: '+' + rp(a.pm) + '/bln', lineText: rp(a.pm * dur),
      toggle: () => this.setState({ adds: { ...addOn, [a.id]: !addOn[a.id] } }) }));
    const addCost = adds.reduce((t, a) => t + (addOn[a.id] ? a.pm * dur : 0), 0);
    const hostCost = pm * dur;
    const sub = hostCost + domCost + addCost;
    const tax = Math.round(sub * 0.11);
"""
ORDER_RET_CORE = """
      modes, addons,
      dur, durLabel, durations,
      hostText: rp(hostCost), hasHostStrike: dur > 1, hostStrike: rp(normalPm * dur),
      isNew: dmode === 'new', isOwn: dmode === 'own', isTransfer: dmode === 'transfer', isLater: dmode === 'later',
      freeDomain: true, notFreeDomain: false, laterFree: dmode === 'later',
      domLine, domPriceText, domStrike, hasDomStrike: !!domStrike,
      checked, doCheck: () => this.setState({ checked: true }),
      addLines: addons.filter((a) => a.on), hasAdds: addons.some((a) => a.on),
      subText: rp(sub), taxText: rp(tax), totalText: rp(sub + tax), savingText: rp(saving), hasSaving: saving > 0,
"""

LOGIC = """class Component extends DCLogic {
  renderVals() {
    %(core)s
    const eff = 'light';
    %(pre)s
    return {
      effMode: eff,
      chatOpen: !!s.chat, toggleChat: () => this.setState({ chat: !s.chat }), closeChat: () => this.setState({ chat: false }),
      %(ret)s
    };
  }
}"""

def page(title, body, w, h, core=True, pre="", ret="", theme_opts=("auto", "light", "dark")):
    logic = LOGIC % {"core": ORDER_LOGIC_CORE if core else "const s = this.state || {};", "pre": pre, "ret": (ORDER_RET_CORE if core else "") + ret}
    props = {"$preview": {"width": w, "height": h}}
    html = head(title).replace("</style>", ORDER_CSS + "</style>") + body + "</x-dc>\n<script type=\"text/x-dc\" data-dc-script data-props='" + json.dumps(props, ensure_ascii=False) + "'>\n" + logic + "\n</script>\n</body>\n</html>\n"
    return html.replace(' onsubmit="return false"', '').replace('<form', '<div').replace('</form>', '</div>').replace('type="submit"', 'type="button"')

def header(step=1):
    return f"""<header class="o-head">
  <a href="#" aria-label="Jagoan Hosting, ke beranda"><img src="{LOGO_LIGHT}" alt="Jagoan Hosting" style="height:28px;width:auto;display:block"></a>
  <div style="flex:1"></div>
  <button type="button" class="btn btn-ghost btn-sm" onClick="{{{{ toggleChat }}}}">{ic("chat")}Tanya CS</button>
</header>"""

def sr(text, for_id):
    return f'<label for="{for_id}" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">{text}</label>'

def summary(cta_href="Order-Akun.dc.html", cta="Lanjutkan", next_note=True):
    return f"""<section class="card" aria-labelledby="sumh" style="padding:20px;display:flex;flex-direction:column;gap:14px">
      <h2 id="sumh" class="h-sec">Ringkasan pesanan</h2>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="sum-line"><span><b style="font-weight:600">Web Hosting Superstar</b><br><span class="cap muted">{{{{ durLabel }}}}</span></span><span style="text-align:right"><sc-if value="{{{{ hasHostStrike }}}}" hint-placeholder-val="{{{{ true }}}}"><span class="strike num">{{{{ hostStrike }}}}</span><br></sc-if><b class="num">{{{{ hostText }}}}</b></span></div>
        <div class="sum-line"><span class="cap" style="font-size:14px;color:var(--ink-2)">{{{{ domLine }}}}</span><span style="text-align:right;white-space:nowrap"><sc-if value="{{{{ hasDomStrike }}}}" hint-placeholder-val="{{{{ true }}}}"><span class="strike num">{{{{ domStrike }}}}</span> </sc-if><b class="num" style="font-weight:600">{{{{ domPriceText }}}}</b></span></div>
        <sc-for list="{{{{ addLines }}}}" as="a" hint-placeholder-count="0"><div class="sum-line"><span style="color:var(--ink-2)">{{{{ a.label }}}}</span><b class="num" style="font-weight:600">{{{{ a.lineText }}}}</b></div></sc-for>
        <div class="sum-line"><span style="color:var(--ink-2)">Elementor Pro / Divi, backup harian</span><span class="num" style="font-weight:600;color:var(--ok)">Gratis</span></div>
      </div>
      <div style="height:1px;background:var(--line)"></div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <div class="sum-line muted"><span>Subtotal</span><span class="num">{{{{ subText }}}}</span></div>
        <div class="sum-line muted"><span>PPN 11%</span><span class="num">{{{{ taxText }}}}</span></div>
      </div>
      <div class="sum-line" style="align-items:center"><b style="font-size:16px">Total</b><b class="num" style="font-size:20px;line-height:28px">{{{{ totalText }}}}</b></div>
      <a href="#" class="link cap" style="font-size:14px">Punya kode promo?</a>
      <sc-if value="{{{{ hasSaving }}}}" hint-placeholder-val="{{{{ true }}}}"><div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;background:var(--ok-bg);color:var(--ok);font-weight:600">{ic("check", 16, 2.2)}Kamu hemat <span class="num">{{{{ savingText }}}}</span></div></sc-if>
      <a href="{cta_href}" class="btn btn-primary" style="height:48px;font-size:16px;line-height:24px">{cta}{ic("chevron", 16, 2.2)}</a>
      {'<p class="cap muted" style="text-align:center">Setelah ini kamu masuk atau buat akun, lalu pilih metode bayar.</p>' if next_note else ''}
    </section>
    <div style="display:flex;flex-direction:column;gap:8px;padding:0 8px">
      <span class="cap muted" style="display:flex;align-items:center;gap:8px">{ic("shield", 14)}Pembayaran aman lewat payment gateway resmi</span>
      <span class="cap muted" style="display:flex;align-items:center;gap:8px">{ic("lifebuoy", 14)}Dibantu CS bersertifikat kalau ada kendala</span>
    </div>"""

def domain_panels(mobile=False):
    h = "48px" if mobile else "40px"
    fs = "font-size:16px;" if mobile else ""
    return f"""<sc-if value="{{{{ isNew }}}}" hint-placeholder-val="{{{{ true }}}}">
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              {sr("Nama domain", "dname" + ("m" if mobile else ""))}
              <div class="field" style="flex:1 1 240px;height:{h}">{ic("search")}<input id="{'dnamem' if mobile else 'dname'}" type="text" value="tokobatiksekar" style="{fs}"><span class="muted" style="padding-right:8px">.com</span></div>
              <button type="button" class="btn btn-secondary" style="height:{h}" onClick="{{{{ doCheck }}}}">Cek</button>
            </div>
            <sc-if value="{{{{ checked }}}}" hint-placeholder-val="{{{{ true }}}}">
              <div class="card" style="border-radius:12px;overflow:hidden">
                <div class="row" style="border-top:0;padding:12px 14px;background:var(--brand-tint)"><span style="color:var(--brand);display:grid">{ic("check", 18, 2.2)}</span><div style="flex:1;min-width:0"><b>tokobatiksekar.com</b> <span class="badge b-ok" style="height:20px;margin-left:4px">Tersedia</span><p class="cap muted">Gratis 1 tahun dari paket Superstar</p></div><span style="text-align:right"><span class="strike num">Rp 145.000</span><br><b style="color:var(--ok)">Gratis</b></span></div>
                <div class="row" style="padding:12px 14px"><div style="flex:1;min-width:0"><b style="font-weight:600">tokobatiksekar.cloud</b><p class="cap muted">Termasuk gratis di paket ini</p></div><span style="color:var(--ok);font-weight:600">Gratis</span><button type="button" class="btn btn-secondary btn-sm">Tambah</button></div>
                <div class="row" style="padding:12px 14px"><div style="flex:1;min-width:0"><b style="font-weight:600">tokobatiksekar.id</b><p class="cap muted">Domain Indonesia, butuh KTP setelah bayar</p></div><span class="num muted">Rp 210.000/thn</span><button type="button" class="btn btn-secondary btn-sm">Tambah</button></div>
              </div>
            </sc-if>
          </div>
        </sc-if>
        <sc-if value="{{{{ isOwn }}}}" hint-placeholder-val="{{{{ false }}}}">
          <div style="display:flex;flex-direction:column;gap:8px">
            <label class="lbl-f" for="{'ownm' if mobile else 'own'}">Nama domain yang sudah kamu punya</label>
            <input class="inp" id="{'ownm' if mobile else 'own'}" type="text" placeholder="contoh: tokobatiksekar.com" style="height:{h};{fs}">
            <div class="note">{ic("link", 16)}<p>Setelah hosting aktif, arahkan nameserver domainmu ke <b style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px">ns1.jagoanhosting.id</b> dan <b style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px">ns2.jagoanhosting.id</b>. Panduannya ada di panel dan kami kirim lewat email.</p></div>
          </div>
        </sc-if>
        <sc-if value="{{{{ isTransfer }}}}" hint-placeholder-val="{{{{ false }}}}">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px">
            <div style="display:flex;flex-direction:column;gap:8px"><label class="lbl-f" for="{'trdm' if mobile else 'trd'}">Nama domain</label><input class="inp" id="{'trdm' if mobile else 'trd'}" type="text" placeholder="contoh: tokobatiksekar.com" style="height:{h};{fs}"></div>
            <div style="display:flex;flex-direction:column;gap:8px"><label class="lbl-f" for="{'trem' if mobile else 'tre'}">Kode transfer (EPP)</label><input class="inp" id="{'trem' if mobile else 'tre'}" type="text" placeholder="Dari registrar lama" style="height:{h};{fs}"></div>
          </div>
          <p class="cap muted" style="margin-top:8px">Pastikan kunci transfer sudah dibuka di registrar lama. Transfer menambah masa aktif 1 tahun.</p>
        </sc-if>
        <sc-if value="{{{{ isLater }}}}" hint-placeholder-val="{{{{ false }}}}">
          <div class="note">{ic("globe", 16)}<div style="display:flex;flex-direction:column;gap:4px"><p><b>Hosting bisa langsung dipakai tanpa domain.</b> Website-mu bisa diakses lewat alamat sementara <b style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px">tokobatik.jagoanhost.id</b>, dan domain bisa dihubungkan kapan saja dari panel.</p><p style="color:var(--ok);font-weight:600">Domain .com atau .cloud gratis dari paket ini tetap bisa kamu klaim dari panel.</p></div></div>
        </sc-if>"""

def durations_block():
    return f"""<div role="radiogroup" aria-labelledby="h-dur" style="display:flex;flex-direction:column;gap:8px">
          <sc-for list="{{{{ durations }}}}" as="dd" hint-placeholder-count="4">
            <button type="button" role="radio" class="opt" aria-checked="{{{{ dd.on }}}}" onClick="{{{{ dd.pick }}}}">
              <span class="radio"></span>
              <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px">
                <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b>{{{{ dd.label }}}}</b><sc-if value="{{{{ dd.hasSave }}}}" hint-placeholder-val="{{{{ true }}}}"><span class="badge b-ok" style="height:20px">{{{{ dd.save }}}}</span></sc-if><sc-if value="{{{{ dd.best }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="badge b-brand" style="height:20px">Paling hemat</span></sc-if></span>
                <span class="cap muted"><span class="num">{{{{ dd.pmText }}}}</span><sc-if value="{{{{ dd.hasPerk }}}}" hint-placeholder-val="{{{{ true }}}}"> · <span style="color:var(--brand-ink);font-weight:600">{{{{ dd.perk }}}}</span></sc-if></span>
              </span>
              <b class="num">{{{{ dd.total }}}}</b>
            </button>
          </sc-for>
        </div>"""

def modes_block():
    return f"""<div class="dtabs" role="tablist" aria-label="Pilihan domain">
          <sc-for list="{{{{ modes }}}}" as="m" hint-placeholder-count="4">
            <button type="button" role="tab" aria-selected="{{{{ m.on }}}}" onClick="{{{{ m.pick }}}}">{{{{ m.label }}}}</button>
          </sc-for>
        </div>"""

def addons_block():
    return f"""<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:8px">
          <sc-for list="{{{{ addons }}}}" as="ad" hint-placeholder-count="2">
            <button type="button" role="switch" class="opt" aria-checked="{{{{ ad.on }}}}" onClick="{{{{ ad.toggle }}}}" style="align-items:flex-start">
              <span class="switch" style="margin-top:2px"></span>
              <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-weight:600">{{{{ ad.label }}}}</b><span class="cap muted">{{{{ ad.sub }}}}</span></span>
              <span class="cap num" style="font-weight:700;white-space:nowrap">{{{{ ad.priceText }}}}</span>
            </button>
          </sc-for>
        </div>"""

FEATURES = ['<b>15 GB</b> SSD Storage, unlimited inode', '<b>2 Core</b> CPU', '<b>1 GB</b> RAM',
            '<b>GRATIS</b> domain <b>.com / .cloud</b> <span class="muted">senilai Rp 145.000 / Rp 110.000</span>',
            '<b>GRATIS</b> Elementor Pro / Divi', '<b>GRATIS</b> backup harian']

def package_card(mobile=False):
    feats = "".join(f'<li class="feat" style="display:flex;align-items:flex-start;gap:8px;color:var(--ink-2)"><span style="color:var(--brand);display:grid;margin-top:2px">{ic("check", 15, 2.4)}</span><span>{f}</span></li>' for f in FEATURES)
    pad = "padding:16px" if mobile else ""
    return f"""<section class="card sec" aria-labelledby="h-pkt" style="{pad}">
      <div style="display:flex;gap:12px;align-items:center"><span class="tile" style="width:40px;height:40px;border-radius:12px">{ic("server", 20)}</span><div><p class="cap muted" style="font-weight:600">Web Hosting</p><h2 id="h-pkt" style="font-size:20px;line-height:28px;font-weight:700">Superstar</h2></div></div>
      <p class="muted">Website tetap cepat walau dihajar traffic padat.</p>
      <ul style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:10px 20px">{feats}</ul>
    </section>"""

def duration_card(mobile=False):
    pad = "padding:16px" if mobile else ""
    return f"""<section class="card sec" aria-labelledby="h-dur" style="{pad}">
      <div class="sec-h"><div><h2 id="h-dur" class="h-sec">Durasi langganan</h2><p class="muted">Makin panjang, makin hemat per bulan.</p></div></div>
      {durations_block()}
      <p class="cap muted">Setelah periode ini berakhir, langganan diperpanjang dengan harga normal. Bisa dibatalkan kapan saja.</p>
    </section>"""

def order_desktop():
    feats = "".join(f'<li style="display:flex;align-items:center;gap:8px;color:var(--ink-2)"><span style="color:var(--brand);display:grid">{ic("check", 15, 2.2)}</span>{f}</li>' for f in FEATURES)
    body = f"""<div class="jh" data-mode="{{{{ effMode }}}}" style="min-height:100vh">
{header(1)}
<div class="o-wrap">
  <div style="flex-basis:100%;display:flex;flex-direction:column;gap:4px">
    <nav class="cap muted" aria-label="Breadcrumb" style="display:flex;gap:6px;align-items:center"><a href="#" style="color:var(--muted);text-decoration:none">Web Hosting</a>{ic("chevron", 12, 2)}<span>Superstar</span></nav>
    <h1 class="h-page">Atur pesananmu</h1>
  </div>
  <div class="o-main">
    {package_card()}
    {duration_card()}

    <section class="card sec" aria-labelledby="h-dom">
      <div class="sec-h"><div><h2 id="h-dom" class="h-sec">Domain</h2></div></div>
      {modes_block()}
      {domain_panels()}
    </section>

    <section class="card sec" aria-labelledby="h-add">
      <div class="sec-h"><div><h2 id="h-add" class="h-sec">Tambahan <span class="muted" style="font-weight:500;font-size:14px">· opsional</span></h2><p class="muted">Bisa ditambahkan nanti dari panel juga.</p></div></div>
      {addons_block()}
    </section>
  </div>
  <aside class="o-side" aria-label="Ringkasan pesanan">
    {summary()}
  </aside>
</div>
{CHAT}
</div>
"""
    return page("Form order · atur pesanan", body, 1440, 1560)

def order_akun():
    body = f"""<div class="jh" data-mode="{{{{ effMode }}}}" style="min-height:100vh">
{header(2)}
<div class="o-wrap">
  <div style="flex-basis:100%;display:flex;flex-direction:column;gap:4px">
    <a href="Order-Konfigurasi.dc.html" class="link cap" style="font-size:14px;align-self:flex-start"><span style="display:grid;transform:rotate(180deg)">{ic("chevron", 14, 2)}</span>Kembali ke atur pesanan</a>
    <h1 class="h-page" style="margin-top:8px">Masuk atau buat akun</h1>
    <p class="muted">Akun dipakai untuk mengelola layanan dan tagihanmu di Jagoan Panel.</p>
  </div>
  <div class="o-main">
    <section class="card sec" aria-label="Akun">
      <div class="tabs" role="group" aria-label="Jenis akun" style="align-self:flex-start">
        <button type="button" aria-pressed="{{{{ isNewAcc }}}}" onClick="{{{{ setNewAcc }}}}">Akun baru</button>
        <button type="button" aria-pressed="{{{{ isOldAcc }}}}" onClick="{{{{ setOldAcc }}}}">Sudah punya akun</button>
      </div>
      <button type="button" class="btn btn-secondary" style="height:44px"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14a6 6 0 0 1 0-3.9V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z"/></svg>Lanjut dengan Google</button>
      <div style="display:flex;align-items:center;gap:12px" class="cap muted"><span style="flex:1;height:1px;background:var(--line)"></span>atau pakai email<span style="flex:1;height:1px;background:var(--line)"></span></div>
      <sc-if value="{{{{ isNewAcc }}}}" hint-placeholder-val="{{{{ true }}}}">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:14px">
          <div style="display:flex;flex-direction:column;gap:6px;grid-column:1/-1"><label class="lbl-f" for="nm">Nama lengkap</label><input class="inp" id="nm" type="text" autocomplete="name" value="Dorothy Rodriguez"></div>
          <div style="display:flex;flex-direction:column;gap:6px"><label class="lbl-f" for="em">Email</label><input class="inp" id="em" type="email" autocomplete="email" placeholder="nama@email.com"><span class="cap muted">Tagihan dan info layanan dikirim ke sini.</span></div>
          <div style="display:flex;flex-direction:column;gap:6px"><label class="lbl-f" for="wa">Nomor WhatsApp</label><div class="field" style="padding-left:0"><span style="padding:0 10px;border-right:1px solid var(--line);color:var(--ink-2);height:100%;display:flex;align-items:center">+62</span><input id="wa" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="812 3456 7890"></div><span class="cap muted">Untuk notifikasi pembayaran dan bantuan CS.</span></div>
          <div style="display:flex;flex-direction:column;gap:6px;grid-column:1/-1"><label class="lbl-f" for="pw">Password</label><input class="inp" id="pw" type="password" autocomplete="new-password" placeholder="Minimal 8 karakter"><span class="cap muted">Gunakan kombinasi huruf dan angka.</span></div>
          <label style="display:flex;gap:10px;align-items:flex-start;grid-column:1/-1;color:var(--ink-2)"><input type="checkbox" style="width:18px;height:18px;margin:1px 0 0;accent-color:var(--brand)">Saya setuju dengan <a href="#">Syarat &amp; Ketentuan</a> dan <a href="#">Kebijakan Privasi</a> Jagoan Hosting.</label>
        </div>
      </sc-if>
      <sc-if value="{{{{ isOldAcc }}}}" hint-placeholder-val="{{{{ false }}}}">
        <div style="display:flex;flex-direction:column;gap:14px;max-width:420px">
          <div style="display:flex;flex-direction:column;gap:6px"><label class="lbl-f" for="em2">Email</label><input class="inp" id="em2" type="email" autocomplete="email" placeholder="nama@email.com"></div>
          <div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between"><label class="lbl-f" for="pw2">Password</label><a href="#" class="cap" style="font-size:14px">Lupa password?</a></div><input class="inp" id="pw2" type="password" autocomplete="current-password"></div>
        </div>
      </sc-if>
      <div style="display:flex;justify-content:flex-end;padding-top:4px"><a href="#" class="btn btn-primary" style="height:48px;font-size:16px;line-height:24px">Lanjut ke pembayaran{ic("chevron", 16, 2.2)}</a></div>
    </section>
  </div>
  <aside class="o-side" aria-label="Ringkasan pesanan">
    <section class="card" style="padding:20px;display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;align-items:center"><h2 class="h-sec">Ringkasan pesanan</h2><a href="Order-Konfigurasi.dc.html" class="link cap" style="font-size:14px">Ubah</a></div>
      <div class="sum-line"><span><b style="font-weight:600">Web Hosting Superstar</b><br><span class="cap muted">12 bulan</span></span><b class="num">Rp 660.000</b></div>
      <div class="sum-line"><span style="color:var(--ink-2)">tokobatiksekar.com · 1 tahun</span><b style="color:var(--ok)">Gratis</b></div>
      <div style="height:1px;background:var(--line)"></div>
      <div class="sum-line muted"><span>PPN 11%</span><span class="num">Rp 72.600</span></div>
      <div class="sum-line" style="align-items:center"><b style="font-size:16px">Total</b><b class="num" style="font-size:20px;line-height:28px">Rp 732.600</b></div>
    </section>
    <div style="display:flex;flex-direction:column;gap:8px;padding:0 8px">
      <span class="cap muted" style="display:flex;align-items:center;gap:8px">{ic("shield", 14)}Data akunmu dienkripsi dan tidak dibagikan</span>
    </div>
  </aside>
</div>
{CHAT}
</div>
"""
    pre = "const acc = s.acc || 'new';"
    ret = "isNewAcc: acc === 'new', isOldAcc: acc === 'old', setNewAcc: () => this.setState({ acc: 'new' }), setOldAcc: () => this.setState({ acc: 'old' }),"
    return page("Form order · akun", body, 1440, 1000, core=False, pre=pre, ret=ret)

def order_mobile():
    feats = "".join(f'<li style="display:flex;align-items:center;gap:8px;color:var(--ink-2)"><span style="color:var(--brand);display:grid">{ic("check", 15, 2.2)}</span>{f}</li>' for f in FEATURES[:4])
    body = f"""<div class="jh" data-mode="{{{{ effMode }}}}" style="width:390px;height:2640px;position:relative;overflow:hidden">
  <header class="o-head" style="height:56px;padding:0 8px 0 16px;gap:8px">
    <img src="{LOGO_LIGHT}" alt="Jagoan Hosting" style="height:24px;width:auto">
    <div style="flex:1"></div>
    <button type="button" class="icon-btn" style="width:44px;height:44px" onClick="{{{{ toggleChat }}}}" aria-label="Tanya CS">{ic("chat", 20)}</button>
  </header>
  <main style="padding:16px 16px 200px;display:flex;flex-direction:column;gap:12px">
    <h1 class="h-page">Atur pesananmu</h1>
    {package_card(mobile=True)}
    {duration_card(mobile=True)}
    <section class="card sec" style="padding:16px" aria-labelledby="mh-dom">
      <div class="sec-h"><div><h2 id="mh-dom" class="h-sec">Domain</h2></div></div>
      {modes_block()}
      {domain_panels(mobile=True)}
    </section>
    <section class="card sec" style="padding:16px" aria-labelledby="mh-add">
      <div class="sec-h"><h2 id="mh-add" class="h-sec">Tambahan <span class="muted" style="font-weight:500;font-size:14px">· opsional</span></h2></div>
      {addons_block()}
    </section>
    <a href="#" class="link" style="align-self:center">Punya kode promo?</a>
  </main>
  <div class="m-bar">
    <sc-if value="{{{{ sumOpen }}}}" hint-placeholder-val="{{{{ false }}}}">
      <div style="display:flex;flex-direction:column;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--line)">
        <div class="sum-line"><span>Web Hosting Superstar · {{{{ durLabel }}}}</span><b class="num">{{{{ hostText }}}}</b></div>
        <div class="sum-line"><span style="color:var(--ink-2)">{{{{ domLine }}}}</span><b class="num">{{{{ domPriceText }}}}</b></div>
        <sc-for list="{{{{ addLines }}}}" as="a" hint-placeholder-count="0"><div class="sum-line"><span style="color:var(--ink-2)">{{{{ a.label }}}}</span><b class="num">{{{{ a.lineText }}}}</b></div></sc-for>
        <div class="sum-line muted"><span>PPN 11%</span><span class="num">{{{{ taxText }}}}</span></div>
      </div>
    </sc-if>
    <button type="button" onClick="{{{{ toggleSum }}}}" aria-expanded="{{{{ sumOpen }}}}" style="display:flex;align-items:center;justify-content:space-between;width:100%;min-height:44px;border:0;background:transparent;font:inherit;color:var(--ink);padding:0;cursor:pointer">
      <span style="display:flex;flex-direction:column;align-items:flex-start"><span class="cap muted">Total termasuk PPN</span><b class="num" style="font-size:20px;line-height:28px">{{{{ totalText }}}}</b></span>
      <span class="link" style="font-size:14px">Rincian<span style="display:grid">{ic("chevdown", 14, 2)}</span></span>
    </button>
    <a href="Order-Akun.dc.html" class="btn btn-primary" style="height:48px;font-size:16px;line-height:24px;width:100%">Lanjutkan{ic("chevron", 16, 2.2)}</a>
  </div>
  <sc-if value="{{{{ chatOpen }}}}" hint-placeholder-val="{{{{ false }}}}">
    <div class="m-scrim" style="position:absolute;inset:0;background:#0f0e0d73;z-index:35" onClick="{{{{ closeChat }}}}"></div>
    <section role="dialog" aria-label="Chat dengan CS" style="position:absolute;left:0;right:0;bottom:0;height:560px;z-index:40;background:var(--surface);border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden">
      <div class="chat-head"><img src="{MARK}" alt="" style="width:36px;height:36px;border-radius:10px"><div style="flex:1"><div style="font-weight:700">Tim CS Jagoan</div><div class="cap muted">Online · bantu pilih paket</div></div><button type="button" class="icon-btn" style="width:44px;height:44px" onClick="{{{{ closeChat }}}}" aria-label="Tutup chat">{ic("x", 20)}</button></div>
      <div class="chat-body"><div class="msg">Halo! Lagi pilih paket? Ceritakan website yang mau kamu buat, nanti kami bantu pilihkan.</div></div>
      <div class="chat-foot"><input type="text" aria-label="Tulis pesan" placeholder="Tulis pesan…" style="font-size:16px"><button type="button" class="btn btn-primary" aria-label="Kirim pesan" style="width:44px;height:44px;padding:0">{ic("send", 18, 2)}</button></div>
    </section>
  </sc-if>
</div>
"""
    ret = "sumOpen: !!s.sum, toggleSum: () => this.setState({ sum: !s.sum }),"
    return page("Form order mobile · atur pesanan", body, 390, 2640, ret=ret, theme_opts=("light",))

files = {"Order-Konfigurasi.dc.html": order_desktop(), "Order-Akun.dc.html": order_akun(), "Order-Mobile.dc.html": order_mobile()}
for n, s in files.items():
    open(os.path.join(OUT, n), "w").write(s)
    print(n, len(s))
