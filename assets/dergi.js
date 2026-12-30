(() => {
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const oku = () => { try { return JSON.parse(localStorage.getItem('munchies-kayit')) || []; } catch { return []; } };
const yaz = l => { try { localStorage.setItem('munchies-kayit', JSON.stringify(l)); } catch {} };

// Kaydet düğmesi
$$('.sv').forEach(b => {
  const id = b.dataset.id;
  const ciz = () => { const v = oku().some(x => x.id === id); b.setAttribute('aria-pressed', v); b.textContent = v ? 'Kaydedildi' : 'Kaydet'; };
  b.hidden = false; ciz();
  b.onclick = () => { const l = oku(); yaz(l.some(x => x.id === id) ? l.filter(x => x.id !== id) : [...l, { id, b: b.dataset.b, o: b.dataset.o }]); ciz(); };
});
$$('[data-kayit]').forEach(e => { if (oku().some(x => x.id === e.dataset.kayit)) e.textContent += ' · Kaydedildi'; });
const kl = $('#kayitlar');
if (kl) {
  const l = oku();
  if (l.length) kl.textContent = '';
  l.forEach(x => {
    if (!/^\/Munchies\/(sayi|tarifler)\/[\w/-]+\/$/.test(x.id)) return;
    const a = document.createElement('a'), i = document.createElement('span'), h = document.createElement('h2'), p = document.createElement('p');
    a.href = x.id; h.textContent = x.b; p.textContent = x.o; i.append(h, p); a.append(i); kl.append(a);
  });
}

// Sayfa çevirme: ok tuşları ve kaydırma
const git = y => { const a = $(y > 0 ? '#nx' : '#pv'); if (a && a.href) location.href = a.href; };
addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') git(1); if (e.key === 'ArrowLeft') git(-1); });
let x, y, t;
addEventListener('touchstart', e => { x = e.touches.length > 1 ? null : e.touches[0].clientX; y = e.touches[0].clientY; t = Date.now(); }, { passive: true });
addEventListener('touchend', e => {
  if (x == null) return;
  const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
  if (Math.abs(dx) > 70 && Math.abs(dx) > 2.2 * Math.abs(dy) && Date.now() - t < 600 && !String(getSelection())) git(-dx);
}, { passive: true });

// Doğru / yanlış
const v = $('#soru-veri');
if (v) {
  const Q = JSON.parse(v.textContent), n = $('#qn'), s = $('#qt'), a = $('#qa'), k = $('#qb'); let q = 0, d = 0;
  const dg = (m, f, c) => { const b = document.createElement('button'); b.textContent = m; if (c) b.className = c; b.onclick = f; return b; };
  const sor = () => {
    a.textContent = '';
    if (q >= Q.length) { n.textContent = 'Bitti'; s.textContent = `${Q.length} sorudan ${d} doğru.`; k.replaceChildren(dg('Baştan başla', () => { q = d = 0; sor(); })); return; }
    n.textContent = `${q + 1} / ${Q.length}`; s.textContent = Q[q].soru;
    k.replaceChildren(dg('Doğru', () => cvp(true)), dg('Yanlış', () => cvp(false), 'r'));
  };
  const cvp = c => { const ok = c === Q[q].dogru; d += ok; a.textContent = (ok ? 'Bildin. ' : 'Bilemedin. ') + Q[q].aciklama; const b = dg('Devam', () => { q++; sor(); k.firstChild.focus({ preventScroll: true }); }); k.replaceChildren(b); b.focus({ preventScroll: true }); };
  sor();
}

// Arama ve konu arşivi. Harfler sadeleşir: "keskek" yazan da keşkeği bulur.
const af = $('#ara');
if (af) {
  const es = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', '’': "'" };
  const sade = m => m.toLocaleLowerCase('tr').replace(/[çğıöşüâîû’]/g, h => es[h]);
  const q = $('#aq'), as = $('#as'), kart = new Map($$('#sonuc a').map(a => [a.getAttribute('href'), { a, p: $('p', a), o: $('p', a).textContent }]));
  let veri, konu = '';
  const adres = () => { const u = new URLSearchParams(); if (q.value.trim()) u.set('q', q.value.trim()); if (konu) u.set('konu', konu); history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '')); };
  const yukle = async () => { if (!veri) veri = (await (await fetch('/Munchies/arama.json')).json()).map(v => ({ ...v, sb: sade(v.b + ' ' + v.k), so: sade(v.o), sm: sade(v.m) })); };
  const ara = async () => {
    const s = sade(q.value).split(/\s+/).filter(x => x.length > 1), sira = [];
    if (s.length) try { await yukle(); } catch { as.textContent = 'Arama için bağlantı gerekiyor.'; return; }
    kart.forEach((k, u) => {
      let puan = 1; const v = s.length && veri.find(x => x.u === u); k.p.textContent = k.o;
      if (s.length) {
        puan = v && s.every(w => (v.sb + ' ' + v.so + ' ' + v.sm).includes(w)) ? s.reduce((t, w) => t + (v.sb.includes(w) ? 9 : 0) + (v.so.includes(w) ? 4 : 0) + Math.min(3, v.sm.split(w).length - 1), 1) : 0;
        const i = puan ? v.sm.indexOf(s.find(w => v.sm.includes(w) && !v.sb.includes(w)) || '\0') : -1;
        if (i >= 0) { const b = i < 50 ? 0 : v.m.indexOf(' ', i - 50) + 1, w = s.find(w => v.sm.startsWith(w, i)), e = document.createElement('mark'), n = v.m.indexOf(' ', i + 70); e.textContent = v.m.slice(i, i + w.length); k.p.replaceChildren((b ? '… ' : '') + v.m.slice(b, i), e, v.m.slice(i + w.length, n < 0 ? undefined : n) + (n < 0 ? '' : ' …')); }
      }
      k.a.hidden = !puan || (konu && k.a.dataset.konu !== konu); if (!k.a.hidden) sira.push([puan, k.a]);
    });
    if (s.length) sira.sort((a, b) => b[0] - a[0]);
    sira.forEach(x => $('#sonuc').append(x[1]));
    as.textContent = s.length || konu ? (sira.length ? `${sira.length} sonuç` : 'Sonuç yok. Daha kısa bir kelime ya da başka bir konu dene.') : '';
    adres();
  };
  const sec = k => { konu = k; $$('#konular button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
  af.hidden = $('#konular').hidden = false;
  af.onsubmit = e => { e.preventDefault(); q.blur(); }; q.oninput = ara;
  $$('#konular button').forEach(b => b.onclick = () => { sec(b.dataset.k); ara(); });
  const u = new URLSearchParams(location.search), uk = u.get('konu') || '';
  q.value = u.get('q') || ''; if ($$('#konular button').some(b => b.dataset.k === uk)) sec(uk); if (q.value || konu) ara();
}

// Duvar kâğıdı indirme: iPhone ve iPad'de paylaşım menüsü Fotoğraflar'a kaydettirir, diğerlerinde bağlantı doğrudan indirir
const elma = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (elma && navigator.canShare) $$('.ind').forEach(a => {
  let f;
  a.addEventListener('click', async e => {
    e.preventDefault(); const yazi = 'İndir';
    try {
      if (!f) { a.textContent = 'Hazırlanıyor'; const r = await fetch(a.href); if (!r.ok) throw 0; f = new File([await r.blob()], a.download, { type: 'image/jpeg' }); }
      if (!navigator.canShare({ files: [f] })) throw 0;
      a.textContent = yazi; await navigator.share({ files: [f] });
    } catch (h) {
      a.textContent = yazi;
      if (h && h.name === 'AbortError') return;
      if (h && h.name === 'NotAllowedError') a.textContent = 'Hazır, tekrar dokun'; else location.href = a.href;
    }
  });
});

// Paylaş, uygulama kurulumu
const p = $('#paylas');
if (p && navigator.share) { p.hidden = false; p.onclick = () => navigator.share({ title: document.title, url: location.href }).catch(() => {}); }
let kur; const kb = $('#kur');
addEventListener('beforeinstallprompt', e => { if (!kb) return; e.preventDefault(); kur = e; kb.hidden = false; });
if (kb) kb.onclick = () => { kur && kur.prompt(); kb.hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/Munchies/sw.js').catch(() => {});
})();
