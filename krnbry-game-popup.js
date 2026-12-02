/*
  KRNBRY Street Fest pop-up
  Add to every page of the site, just before </body>:
    <script src="/krnbry-game-popup.js" defer></script>

  After 30 seconds on the site it asks if the visitor wants the game.
  Yes  -> opens the game with an Install button (Chrome, Edge, Android),
          shows the Add to Home Screen steps (iPhone/iPad), or just opens the game.
  No   -> stays hidden for 14 days.
  Test it straight away by adding ?gamepopup to any page address.
*/
(function () {
  'use strict';
  var CFG = { gameUrl: '/play/', seconds: 30, snoozeDays: 14, key: 'krnbry_game_popup' };

  if (location.pathname.indexOf(CFG.gameUrl) === 0) return;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  if (standalone) return;

  function getL(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setL(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function getS(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function setS(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  var testing = /[?&]gamepopup\b/.test(location.search);
  var saved = getL(CFG.key);
  if (!testing && saved) {
    if (saved === 'yes') return;
    if (+saved && Date.now() < +saved) return;
  }

  // Chrome, Edge and Android can install web apps; the game page shows the install button
  var canInstall = 'onbeforeinstallprompt' in window;

  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Counts time actually spent looking at the site, across pages in the same visit
  var need = testing ? 3 : CFG.seconds;
  var spent = +(getS(CFG.key + '_t') || 0);
  var timer = setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    spent++;
    setS(CFG.key + '_t', spent);
    if (spent >= need) { clearInterval(timer); show(); }
  }, 1000);

  var K = ['0000000000000000','0000000000000000','000000000000GG00','00001100001100GG','0000110001100000','0000110011000000','0000110110000000','0000111100000000','0000110110000000','0000110011000000','0000110001100000','0000110000110000','0000110000011000','0000000000000000','0000000000000000','0000000000000000'];
  function iconSVG() {
    var r = '';
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
      var c = K[y][x];
      if (c === '1') r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#f2e8d8"/>';
      if (c === 'G') r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#c9a24a"/>';
    }
    return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" rx="3" fill="#5a1f33"/>' + r + '</svg>';
  }

  var CSS = '' +
    ':host{all:initial}' +
    '.card{position:fixed;right:20px;bottom:20px;z-index:2147483000;width:340px;max-width:calc(100vw - 24px);background:#f2e8d8;color:#1f0d15;border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(20,6,12,.35),0 2px 0 rgba(255,255,255,.6) inset;font:15px/1.5 "DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transform:translateY(24px);opacity:0;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s}' +
    '.card.in{transform:none;opacity:1}' +
    '.strip{height:10px;background:linear-gradient(135deg,#7a2742 25%,transparent 25%) -5px 0/10px 10px,linear-gradient(225deg,#7a2742 25%,transparent 25%) -5px 0/10px 10px,linear-gradient(315deg,#c9a24a 25%,transparent 25%) 0 0/10px 10px,linear-gradient(45deg,#c9a24a 25%,#e9ddca 25%) 0 0/10px 10px}' +
    '.in-wrap{padding:18px 20px 20px;display:grid;grid-template-columns:56px 1fr;gap:14px;align-items:start}' +
    '.ic{width:56px;height:56px;border-radius:12px;box-shadow:0 6px 14px rgba(90,31,51,.3)}.ic svg{width:100%;height:100%;display:block}' +
    'h2{margin:2px 0 4px;font:700 21px/1.15 "Playfair Display",Georgia,serif;color:#2e0f1a}' +
    'p{margin:0;color:#4a3640;font-size:14px}' +
    '.btns{grid-column:1/-1;display:flex;gap:10px;margin-top:4px}' +
    'button{font:inherit;font-weight:700;font-size:15px;border:0;border-radius:999px;min-height:44px;padding:0 18px;cursor:pointer}' +
    'button:focus-visible{outline:3px solid #c9a24a;outline-offset:2px}' +
    '.yes{flex:1;background:#7a2742;color:#f2e8d8;box-shadow:0 3px 0 #4a1426}.yes:hover{background:#8a2e4c}' +
    '.no{background:transparent;color:#5a1f33;border:2px solid rgba(90,31,51,.25)}.no:hover{border-color:#5a1f33}' +
    '.x{position:absolute;top:16px;right:10px;width:36px;height:36px;min-height:0;padding:0;background:transparent;color:#5a1f33;font-size:22px;line-height:1;opacity:.6}.x:hover{opacity:1}' +
    'ol{margin:6px 0 0;padding-left:20px;color:#4a3640;font-size:14px}li{margin:2px 0}' +
    '@media (max-width:520px){.card{right:12px;left:12px;bottom:12px;width:auto;max-width:none}}' +
    '@media (prefers-reduced-motion:reduce){.card{transition:none}}';

  var host, root, card;

  function show() {
    if (host) return;
    host = document.createElement('div');
    host.setAttribute('data-krnbry-game-popup', '');
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var yesLabel = canInstall ? 'Yes, install it' : (isIOS ? 'Yes, show me how' : 'Yes, let\u2019s play');
    var blurb = canInstall
      ? 'Install <b>KRNBRY Street Fest</b>, our free mini game. Run the festival and collect food stamps from 12 cultures.'
      : 'Play <b>KRNBRY Street Fest</b>, our free mini game. Run the festival and collect food stamps from 12 cultures.';
    root.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="card" role="dialog" aria-labelledby="kgp-t" aria-describedby="kgp-d">' +
      '<div class="strip"></div>' +
      '<button class="x" aria-label="Close">\u00d7</button>' +
      '<div class="in-wrap"><div class="ic">' + iconSVG() + '</div>' +
      '<div class="txt"><h2 id="kgp-t">Fancy a quick game?</h2><p id="kgp-d">' + blurb + '</p></div>' +
      '<div class="btns"><button class="yes">' + yesLabel + '</button><button class="no">No thanks</button></div></div></div>';
    document.body.appendChild(host);
    card = root.querySelector('.card');
    root.querySelector('.yes').addEventListener('click', onYes);
    root.querySelector('.no').addEventListener('click', onNo);
    root.querySelector('.x').addEventListener('click', onNo);
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('in'); }); });
    setTimeout(function () { var y = root.querySelector('.yes'); if (y) y.focus({ preventScroll: true }); }, 350);
  }

  function onKey(e) { if (e.key === 'Escape') onNo(); }

  function close() {
    document.removeEventListener('keydown', onKey);
    if (!card) return;
    card.classList.remove('in');
    setTimeout(function () { if (host && host.parentNode) host.parentNode.removeChild(host); host = null; }, 380);
  }

  function snooze() { setL(CFG.key, String(Date.now() + CFG.snoozeDays * 864e5)); }

  function onNo() { snooze(); close(); }

  function setBody(html) {
    var t = root.querySelector('.txt'), b = root.querySelector('.btns');
    t.innerHTML = html.text;
    b.innerHTML = html.btns;
  }

  function openGame() { location.href = CFG.gameUrl; }

  function onYes() {
    setL(CFG.key, 'yes');
    if (isIOS) {
      setBody({
        text: '<h2 id="kgp-t">Add it to your home screen</h2><ol><li>Tap <b>Open the game</b> below.</li><li>Tap the <b>Share</b> button in Safari.</li><li>Choose <b>Add to Home Screen</b>.</li></ol>',
        btns: '<button class="yes">Open the game</button><button class="no">Close</button>'
      });
      root.querySelector('.yes').addEventListener('click', openGame);
      root.querySelector('.no').addEventListener('click', close);
      return;
    }
    location.href = CFG.gameUrl + (canInstall ? '#install' : '');
  }

  window.KRNBRYGamePopup = { show: show };
})();
