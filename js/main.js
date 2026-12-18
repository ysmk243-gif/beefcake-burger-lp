/* BEEFCAKE BURGER LP
   - メニューカード：PC はマウスで傾く／スマホはタップで傾いてから詳しい画面
   - 詳しい画面・準備中画面（dialog）
   - 種明かし①②の切り替え（?protein=1 / ?protein=2、?preview で切り替えボタン） */
(function () {
  'use strict';

  /* ---------- メニューのデータ（値段・栄養・アレルギーは仮） ---------- */
  var ITEMS = [
    { name: 'THE BEEFCAKE', kana: 'ザ・ビーフケーキ', bg: '#D9472B', photo: 'menu-beefcake', price: '¥1,500', kcal: 550, p: 45, f: 18, c: 52,
      desc: '赤身ビーフを鉄板で押しつぶして焼いた、2枚重ね。香ばしさと肉汁で、かぶりついた瞬間に「肉！」がくる看板バーガー。',
      ing: ['赤身ビーフパティ×2', 'トマト', '玉ねぎ', 'ピクルス', 'スモーキーソース'], alg: ['小麦', '卵', '乳', '牛肉', '大豆'] },
    { name: 'CHEESE PUMP', kana: 'チーズパンプ', bg: '#F5B82E', photo: 'menu-cheese', price: '¥1,400', kcal: 510, p: 40, f: 16, c: 51,
      desc: '赤身ビーフに、チーズをひと重ね。チーズは量を控えめにして、うまさはそのまま。',
      ing: ['赤身ビーフパティ', 'チーズ', 'レタス', '玉ねぎ', 'マスタードソース'], alg: ['小麦', '卵', '乳', '牛肉', '大豆'] },
    { name: 'FLEX FISH', kana: 'フレックスフィッシュ', bg: '#3B6E2F', photo: 'menu-fish', price: '¥1,300', kcal: 440, p: 38, f: 9, c: 52,
      desc: '白身魚を、揚げずにグリル。ヨーグルトのタルタルとレモンで、軽いのに食べごたえはしっかり。',
      ing: ['白身魚のグリル', 'レタス', 'ヨーグルトタルタル', 'レモン'], alg: ['小麦', '卵', '乳', '大豆'] },
    { name: 'SPICY BULK', kana: 'スパイシーバルク', bg: '#EE7A33', photo: 'menu-spicy', price: '¥1,700', kcal: 610, p: 55, f: 17, c: 59,
      desc: '牛と鶏のダブル。赤唐辛子とチリソースで、最後まで攻めっぱなし。',
      ing: ['赤身ビーフパティ', '鶏もも肉のグリル', '赤唐辛子', 'チリソース', 'レタス'], alg: ['小麦', '卵', '乳', '牛肉', '鶏肉', '大豆'] }
  ];

  var body = document.body;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mview = document.querySelector('.mview');

  /* ---------- dialog の開け閉め（共通） ---------- */
  var lastTrigger = null;

  function openDialog(dlg, trigger) {
    lastTrigger = trigger || document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    body.classList.add('is-modal-open');
    if (mview) mview.classList.add('is-paused');
    var closeBtn = dlg.querySelector('.modal__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeDialog(dlg) {
    if (dlg.open) {
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    }
  }

  function onDialogClosed() {
    if (document.querySelector('dialog[open]')) return;
    body.classList.remove('is-modal-open');
    if (mview) mview.classList.remove('is-paused');
    document.querySelectorAll('.cw.is-tilted').forEach(function (cw) { cw.classList.remove('is-tilted'); });
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll('dialog.modal').forEach(function (dlg) {
    dlg.addEventListener('close', onDialogClosed);
    dlg.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeDialog(dlg); });
    });
  });

  /* ---------- メニューの詳しい画面 ---------- */
  var menuModal = document.getElementById('menu-modal');

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function fillMenu(it) {
    document.getElementById('mm-visual').style.background = it.bg;
    var img = document.getElementById('mm-photo');
    img.src = 'assets/img/' + it.photo + '.webp';
    img.alt = it.name + ' の写真';
    document.getElementById('mm-name').textContent = it.name;
    document.getElementById('mm-kana').textContent = it.kana;
    document.getElementById('mm-price').textContent = it.price;
    document.getElementById('mm-desc').textContent = it.desc;

    var nut = document.getElementById('mm-nut');
    nut.textContent = '';
    [['カロリー', it.kcal + 'kcal', false], ['タンパク質', it.p + 'g', true], ['脂質', it.f + 'g', false], ['炭水化物', it.c + 'g', false]]
      .forEach(function (row) {
        var d = document.createElement('div');
        d.appendChild(el('dt', row[0]));
        d.appendChild(el('dd', row[1], row[2] ? 'is-protein' : ''));
        nut.appendChild(d);
      });

    var ing = document.getElementById('mm-ing');
    ing.textContent = '';
    it.ing.forEach(function (g) { ing.appendChild(el('li', g)); });

    var alg = document.getElementById('mm-alg');
    alg.textContent = '';
    it.alg.forEach(function (a) { alg.appendChild(el('li', a)); });
  }

  document.querySelectorAll('.cw .card').forEach(function (card) {
    card.addEventListener('click', function () {
      var it = ITEMS[Number(card.getAttribute('data-item'))];
      if (!it) return;
      fillMenu(it);
      var cw = card.closest('.cw');
      // マウスがない端末（スマホ）は、まず傾けて見せてから開く
      if (!canHover.matches && !reduceMotion.matches) {
        cw.classList.add('is-tilted');
        if (mview) mview.classList.add('is-paused');
        setTimeout(function () { openDialog(menuModal, card); }, 350);
      } else {
        if (!canHover.matches) cw.classList.add('is-tilted');
        openDialog(menuModal, card);
      }
    });
  });

  /* ---------- 注文ボタン → 準備中画面 ---------- */
  var soonModal = document.getElementById('soon-modal');
  document.querySelectorAll('[data-order]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var trigger = a;
      if (menuModal.open) {
        // 詳しい画面から押したときは、閉じたあとメニューのカードに戻す
        trigger = lastTrigger;
        closeDialog(menuModal);
      }
      openDialog(soonModal, trigger);
    });
  });

  /* ---------- 種明かし ①②の切り替え ---------- */
  var protein = document.getElementById('protein');
  var params = new URLSearchParams(location.search);

  function setProtein(v) {
    protein.classList.toggle('protein--left', v === '1');
    protein.classList.toggle('protein--dim', v === '2');
    document.querySelectorAll('.preview-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === v));
    });
  }

  var initial = params.get('protein') === '2' ? '2' : '1';
  setProtein(initial);

  // ?preview、または <html data-preview> のとき（Claude のプレビューリンク用）に切り替えボタンを出す
  if (params.has('preview') || document.documentElement.hasAttribute('data-preview')) {
    var sw = document.createElement('div');
    sw.className = 'preview-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'プレビュー：種明かしの見せ方');
    sw.appendChild(el('span', '種明かし'));
    ['1', '2'].forEach(function (v) {
      var b = el('button', v === '1' ? '①' : '②');
      b.type = 'button';
      b.setAttribute('data-v', v);
      b.setAttribute('aria-label', v === '1' ? '① 全部左寄せ' : '② 写真を暗く');
      b.addEventListener('click', function () {
        setProtein(v);
        protein.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      });
      sw.appendChild(b);
    });
    body.appendChild(sw);
    setProtein(initial);
  }
})();
