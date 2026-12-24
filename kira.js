/* Julen 2026. Kira-appen laddar den här hos pappa. Fram till att Filip väcker julspelet gör den ingenting som syns.
   Från och med den 26 december laddas den inte alls, och Kira-appen är precis som vanligt. */
(function () {
  'use strict';
  var J = window.__JUL || {}, BASE = '/godjul-pappa/', TOPIC = 'julklapp-fk26-7q3mzw9h' + (J.test ? '-prov' : ''), END = new Date(2026, 11, 26).getTime(), NTFY = 'https://ntfy.sh/' + TOPIC;
  var FRAN = J.test ? 0 : 1798064100;   // bara knapptryck från och med 23 december klockan 23.15 räknas, så att gamla prov inte spelar in
  var AW = 'julklapp4.awake', TA = 'julklapp4.tA', TU = 'julklapp4.tU', RK = 'julklapp4.reset', PAUS = 'julklapp4.paus';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function paus(v) { try { if (v === undefined) return sessionStorage.getItem(PAUS); if (v) sessionStorage.setItem(PAUS, v); else sessionStorage.removeItem(PAUS); } catch (e) { return null; } }
  if (J.igang || Date.now() >= END) return; J.igang = 1;
  /* Pappas mobil vaknar när Filip väcker spelet. Är mobilen inloggad som någon annan säger den bara till att den finns, och vaknar först när Filip har pekat ut just den på Julknappen. */
  var PAPPA = !!J.test || J.vem === 'a' || J.vem === 'b' || get('julklapp4.pappa') === '1', ID = get('julklapp4.id'); if (!/^[a-z0-9]{4}$/.test(ID || '')) { ID = (Math.random().toString(36).slice(2) + '0000').slice(0, 4); set('julklapp4.id', ID); }
  if (J.on) start(); else lyssna();

  /* ---------- spelet är väckt: sidan är tom, och spelet läggs i den */
  function start() {
    var tries = 0, box = null;
    function ruta(t, knappar) {
      if (!document.body) return setTimeout(function () { ruta(t, knappar); }, 60);
      if (!box) { box = document.createElement('div'); box.setAttribute('style', 'position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center;background:radial-gradient(120% 80% at 50% 30%,#16203f,#060a16 70%);color:#f4ead6;font:500 17px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif'); document.body.appendChild(box); }
      box.textContent = ''; var p = document.createElement('p'); p.textContent = t; p.style.margin = '0'; box.appendChild(p);
      (knappar || []).forEach(function (k) { var b = document.createElement('button'); b.textContent = k[0]; b.setAttribute('style', 'font:700 16px/1 inherit;font-family:inherit;padding:15px 24px;border:0;border-radius:999px;background:' + (k[2] ? '#f2c46d;color:#241703' : 'rgba(255,255,255,.12);color:#f4ead6')); b.onclick = k[1]; box.appendChild(b); });
    }
    function visa(h) {
      h = h.replace(/<head>/i, '<head><base href="' + BASE + '"><script>window.__KIRA=' + (J.test ? '"prov"' : 1) + ';<\/script>');
      var t0 = Date.now(), klar = false;
      function skriv() { if (klar) return; if (document.readyState === 'loading' && Date.now() - t0 < 4000) return setTimeout(skriv, 40); klar = true; document.open(); document.write(h); document.close(); }
      skriv();
    }
    function hamta() {
      tries++; ruta('Ett ögonblick…');
      fetch(BASE + 'index.html?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (h) { if (h.indexOf('</html>') < 0) throw new Error('halv sida'); visa(h); })
        .catch(function () { if (tries < 3) return setTimeout(hamta, 1500); ruta('Det gick inte att hämta julklappen. Kolla att telefonen har nät.', [['Försök igen', function () { tries = 0; hamta(); }, 1], ['Öppna Kira-appen', function () { paus('1'); location.reload(); }]]); });
    }
    hamta();
  }

  /* ---------- Kira som vanligt. Den lyssnar bara efter Filips knapp */
  function lyssna() {
    var es = null, forsok = 0, sen = Math.floor(Date.now() / 1000) - 3, sagt = 0, vaken = get(AW) === '1';
    if (vaken) { knapp(); return; }
    function sag() { if (Date.now() - sagt < 20000) return; sagt = Date.now(); try { fetch(NTFY + '-svar', { method: 'POST', body: PAPPA ? 's:sleep:c0:k' : 's:tel:' + (J.vem || 'x') + ':' + ID, keepalive: true }).catch(function () {}); } catch (e) {} }
    function tolka(txt, tid) { var h = String(txt || '').trim().match(/^hit:([a-z0-9]{4})@(\d{9,11})$/); if (h) return { c: 'hit', id: h[1], te: Number(h[2]) }; var q = String(txt || '').trim().match(/^([a-z]+)(?:@(\d{9,11}))?$/); return q ? { c: q[1] === 'start' ? 'unlock' : q[1], te: q[2] ? Number(q[2]) : tid || 0 } : null; }
    function gor(list) {
      if (!PAPPA) { list.forEach(function (m) { if (!m || m.c !== 'hit' || m.id !== ID || m.te < FRAN || m.te <= Number(get(TA) || 0)) return; set(TA, String(m.te)); set('julklapp4.pappa', '1'); set(AW, '1'); paus(''); vakna(); }); return; }
      var A = null; list.forEach(function (m) { if (!m || m.te < FRAN || m.te <= Number(get(RK) || 0)) return; if (m.c === 'wake' || m.c === 'unlock' || m.c === 'sleep' || m.c === 'reset') { if (!A || m.te >= A.te) A = m; } });
      if (!A || (A.c !== 'wake' && A.c !== 'unlock')) return; if (A.te <= Number(get(A.c === 'unlock' ? TU : TA) || 0)) return;
      if (A.c === 'wake') set(TA, String(A.te)); set(AW, '1'); paus(''); vakna();
    }
    var pa = false;
    function vakna() {   // det börjar snöa i Kira-appen, sedan öppnas stugan
      if (pa) return; pa = true; var d = document.createElement('div'); d.setAttribute('style', 'position:fixed;inset:0;z-index:2147483000;background:#060a16;opacity:0;transition:opacity 1.6s ease;pointer-events:auto'); var c = document.createElement('canvas'); c.setAttribute('style', 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483001;pointer-events:none'); document.body.appendChild(d); document.body.appendChild(c);
      var g = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, F = [], t0 = Date.now(); for (var i = 0; i < 130; i++) F.push([Math.random() * W, -Math.random() * H, 1 + Math.random() * 3, 40 + Math.random() * 90, Math.random() * 6]);
      (function rita() { var t = (Date.now() - t0) / 1000; g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; F.forEach(function (f) { var y = f[1] + t * f[3] * 2.2; if (y > H) y = y % (H + 20); g.globalAlpha = .85; g.beginPath(); g.arc(f[0] + Math.sin(t + f[4]) * 14, y, f[2], 0, 7); g.fill(); }); if (t < 3.6) requestAnimationFrame(rita); })();
      setTimeout(function () { d.style.opacity = '1'; }, 900); setTimeout(function () { location.reload(); }, 2900);
    }
    function forra() { if (!window.fetch) return; fetch(NTFY + '/json?poll=1&since=12h').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { gor(String(t || '').split('\n').map(function (l) { var m; try { m = JSON.parse(l); } catch (e) { return null; } return m && (!m.event || m.event === 'message') ? tolka(m.message, m.time) : null; })); }).catch(function () {}); }
    function koppla() {
      if (!window.EventSource || pa) return; try { if (es) es.close(); } catch (e) {} var me; try { me = es = new EventSource(NTFY + '/sse?since=' + sen); } catch (e) { return; }
      me.onopen = function () { forsok = 0; sag(); }; me.onmessage = function (ev) { var m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (!m || (m.event && m.event !== 'message')) return; if (m.time) sen = Math.max(sen, m.time); if (String(m.message).trim() === 'ping') { sagt = 0; sag(); return; } gor([tolka(m.message, m.time)]); };
      me.onerror = function () { try { me.close(); } catch (e) {} if (es === me) { es = null; if (!document.hidden && ++forsok < 40) setTimeout(koppla, Math.min(20000, 1200 * forsok)); } };
    }
    function igang() { if (document.hidden) { try { if (es) es.close(); } catch (e) {} es = null; return; } forsok = 0; forra(); koppla(); }
    document.addEventListener('visibilitychange', igang); if (document.readyState === 'complete') igang(); else window.addEventListener('load', igang);
    window.__JULTEST = J.test ? { gor: gor, tolka: tolka } : undefined;
  }

  /* ---------- pappa har bytt till Kira-appen en stund: en liten knapp tillbaka till stugan */
  function knapp() {
    function lagg() { var b = document.createElement('button'); b.type = 'button'; b.textContent = '✦ Till julstugan'; b.setAttribute('style', 'position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:2147482000;border:0;border-radius:999px;padding:11px 15px;background:#0f1a36;color:#ffe3a6;font:700 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35)'); b.onclick = function () { paus(''); location.reload(); }; document.body.appendChild(b); }
    if (document.body) lagg(); else document.addEventListener('DOMContentLoaded', lagg);
  }
})();
