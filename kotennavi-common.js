/* kotennavi-common.js
   サイドバー・ボトムナビ・フッター 共通ロジック
   ヘッダーは各ページで window.ktnRender() を定義して使用する
*/

/* ══════════════════════════════════
   共通状態管理
   各ページHTMLの <script> より先に読み込み、
   ページ側で ktnState を上書きして使う:

     window.ktnState = { page: 'p2-3', role: 'guest' };

   Drupal では role をサーバー変数から渡す。
══════════════════════════════════ */
window.ktnState = window.ktnState || { page: 'p1', role: 'guest' };

/* ══ 新着と NEW の印（サイト共通のルール・2026-10-07 確定・CLAUDE.md「新着と NEW の印」）══
   新着＝**公開日から14日以内**（作成日ではない＝下書き・公開日の予約があるため）。展覧会・作品・記事・レビュー・
   クリエイター・ギャラリーの全種類で同じ（クリエイター・ギャラリーはページが公開された日）。
   検索の「新着」の絞り込み・棚・並べ替えと、カードの NEW の印は、この1つの基準から決める。
   NEW の印（.nb）を付けるのは**作品・記事・レビューのカードだけ**（展覧会は開催状態の印が新しさを伝える／
   クリエイター・ギャラリーは新しく登録したこと自体の価値が低い＝検索の「新着」で足りる）。
   お知らせ一覧・やることの一覧の NEW は「あなたが前回見たあと」という**未読の印**で、別のルール（docs/notifications.md）。
   運用での参照先：P90-17「検索・特集管理」の「新着と NEW の印」 */
window.KTN = window.KTN || {};
KTN.NEW_DAYS = 14;
/* x.nd＝公開からの経過日数（あれば優先）／x.published＝公開日 YYYY.MM.DD／どちらも無いデモデータは x.isNew（手で付けた印） */
KTN.isNewItem = function (x, today) {
  if (!x) return false;
  if (x.nd != null) return x.nd <= KTN.NEW_DAYS;
  if (x.published) {
    var p = String(x.published).split('.'), t = today || new Date();
    var d = (new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(+p[0], +p[1] - 1, +p[2])) / 86400000;
    return d >= 0 && d <= KTN.NEW_DAYS;
  }
  return !!x.isNew;
};
/* 作品・記事・レビューのカードのバッジ行の先頭に置く（バッジはタイトルの前だけ＝既存の原則どおり） */
KTN.newBadge = function (x) { return KTN.isNewItem(x) ? '<span class="nb">NEW</span>' : ''; };

/* curRole / curPage は ktnState のプロキシ */
Object.defineProperty(window, 'curRole', {
  get() { return window.ktnState.role; },
  set(v) { window.ktnState.role = v; }
});
Object.defineProperty(window, 'curPage', {
  get() { return window.ktnState.page; },
  set(v) { window.ktnState.page = v; }
});


/* ══════════════════════════════════
   SVG ライブラリ
══════════════════════════════════ */
const I = {
  heart: `<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  share: `<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  edit: `<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  plus: `<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  chart: `<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  grid: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>`,
  file: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`,
  warn: `<svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>`,
  fix: `<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  info: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r=".5" fill="currentColor" stroke="none"/></svg>`,
  watch: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/></svg>`,
  qr: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><line x1="14" y1="14" x2="14" y2="21"/><line x1="21" y1="14" x2="21" y2="21"/><line x1="17" y1="14" x2="17" y2="17"/></svg>`,
  print: `<svg viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  sales: `<svg viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  desk: `<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  frame: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="1"/><rect x="6" y="6" width="12" height="12" rx=".5"/><line x1="3" y1="3" x2="6" y2="6"/><line x1="21" y1="3" x2="18" y2="6"/><line x1="3" y1="21" x2="6" y2="18"/><line x1="21" y1="21" x2="18" y2="18"/></svg>`,
  user: `<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  key: `<svg viewBox="0 0 24 24"><circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3"/></svg>`,
  bell: `<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  msg: `<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  send: `<svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  clone: `<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4M14 4v4M2 8h20"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  shop: `<svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  badge: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M8.5 13.5L6 22l6-3 6 3-2.5-8.5"/></svg>`,
  logout: `<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  chev: `<polyline points="6 9 12 15 18 9"/>`,
};


function ic(k) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="13" height="13">${(I[k] || '').replace(/<svg[^>]*>/, '').replace('</svg>', '')}</svg>`;
}
function ic16(k) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16">${(I[k] || '').replace(/<svg[^>]*>/, '').replace('</svg>', '')}</svg>`;
}
/* icon helper — svgにstroke等をラップ */


/* ══════════════════════════════════
   トースト通知
══════════════════════════════════ */
var _toastTimer = null;
var _toastLast = { msg: '', at: 0 };
function showToast(msg) {
  var el = document.getElementById('ktnToast');
  if (!el) return;
  /* 同一メッセージが至近（400ms以内）で連続した場合は無視＝共有handleとページ個別ハンドラの二重発火を畳む */
  var now = Date.now();
  if (msg === _toastLast.msg && now - _toastLast.at < 400) return;
  _toastLast.msg = msg; _toastLast.at = now;
  el.textContent = msg;
  el.classList.add('is-visible');
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(function () { el.classList.remove('is-visible'); _toastTimer = null; }, 2500);
}
window.KTN = window.KTN || {};
KTN.toast = showToast;

/* ══════════════════════════════════
   QRコード モーダル（list=作品リスト／venue=会場チェックイン／creator・gallery=ウォッチ用）
   ・.ktn-auth-overlay / .ktn-auth-modal のシェルを再利用
══════════════════════════════════ */
const KTN_LISTQR_KINDS = {
  list: { label: '作品リスト', title: '作品リストのQRコード', url: 'https://koten-navi.com/p2-6', sub: 'スマホで読み取ると、会場配布用のリストが開きます。<br>画像を保存して会場ポスターやSNSにも掲示できます。' },
  /* url に ?src=venue-qr を付与し、この会場設置QR経由のアクセスを判別できるようにする（インサイトA-2）。
     会場フライヤー（P2-7）の QR も同じリンク（インサイトでは「会場の QR」として1つに数える・2026.10.24）。?checkin=1 で開くとチェックインの画面が出る */
  venue: { label: '会場チェックイン', title: '会場チェックインのQRコード', url: 'https://koten-navi.com/p2?src=venue-qr&checkin=1', sub: 'スマホで読み取ると、この展覧会のページが開きます。<br>来場者はそのままチェックインやレビュー投稿ができます。あわせてウォッチしてもらえると、次回展の案内メールが届くようになります。画像を保存して受付・壁面に掲示できます。' },
  creator: { label: '田中 透', title: '田中 透 を共有', url: 'https://koten-navi.com/p3', sub: 'リンクをコピーしてSNS・DMで送ったり、QRコードを名刺・チラシ等に掲載すると、読み取った人がそのままページを開いてウォッチできます。' },
  gallery: { label: 'Gallery SOIL 渋谷', title: 'Gallery SOIL 渋谷 を共有', url: 'https://koten-navi.com/p4', sub: 'リンクをコピーしてSNS・DMで送ったり、QRコードを名刺・チラシ等に掲載すると、読み取った人がそのままページを開いてウォッチできます。' }
};
/* 汎用テキストコピー（URLコピー等・textareaを介さない値のコピーに使う） */
function ktnCopyText(text, msg) {
  msg = msg || 'コピーしました';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { showToast(msg); }).catch(function () { _ktnCopyFallback(text, msg); });
  } else {
    _ktnCopyFallback(text, msg);
  }
}
function _ktnCopyFallback(text, msg) {
  var ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); showToast(msg); } catch (e) {}
  document.body.removeChild(ta);
}
function ktnListQrCopyLink() {
  var urlEl = document.getElementById('ktnListQrUrl');
  if (!urlEl) return;
  ktnCopyText(urlEl.textContent, 'リンクをコピーしました');
}
window.ktnListQrCopyLink = ktnListQrCopyLink;
function ktnListQr(kind) {
  var def = KTN_LISTQR_KINDS[kind] || KTN_LISTQR_KINDS.list;
  var label = def.label;
  var url = def.url;
  var el = document.getElementById('ktnListQrModal');
  if (!el) {
    el = document.createElement('div');
    el.className = 'ktn-auth-overlay';
    el.id = 'ktnListQrModal';
    el.setAttribute('onclick', 'ktnListQrClose(event)');
    el.innerHTML =
      '<div class="ktn-auth-modal ktn-listqr">'
      + '<div class="ktn-auth-top">'
      + '<button class="ktn-auth-close" onclick="ktnListQrClose()">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      + '</button>'
      + '<div class="ktn-auth-ttl" id="ktnListQrTtl"></div>'
      + '<div class="ktn-auth-sub" id="ktnListQrSub"></div>'
      + '</div>'
      + '<div class="ktn-auth-body">'
      + '<div class="ktn-listqr__code" aria-hidden="true">'
      + '<svg viewBox="0 0 44 44" width="180" height="180" shape-rendering="crispEdges">'
      + '<rect width="44" height="44" fill="#fff"/>'
      + '<path fill="#231815" d="M4 4h7v7H4zM6 6v3h3V6zM13 4h2v2h-2zM17 4h2v4h-2zM21 4h2v2h-2zM25 4h2v2h2v2h-2v2h-2v-2h-2V6h2zM33 4h7v7h-7zM35 6v3h3V6zM15 6h2v2h-2zM13 8h2v2h-2zM4 13h7v7H4zM6 15v3h3v-3zM13 13h2v2h-2zM17 13h2v2h2v2h-2v2h-2v-2h-2v-2h2zM23 13h2v4h-2zM27 13h2v2h-2zM31 13h2v2h2v2h-2v2h-2v-2h-2v-2h2zM37 13h2v2h-2zM33 15h2v2h-2zM33 33h7v7h-7zM35 35v3h3v-3zM13 33h2v2h-2zM17 33h2v4h-2zM21 33h2v2h-2zM25 33h2v2h-2zM29 33h2v2h-2zM13 37h2v2h-2zM21 37h2v2h-2zM25 37h2v2h-2zM4 33h7v7H4zM6 35v3h3v-3zM4 22h2v2h-2zM8 22h2v2h-2zM12 22h2v2h-2zM16 22h2v2h-2zM20 22h2v2h-2zM24 22h2v2h-2zM28 22h2v2h-2zM32 22h2v2h-2zM36 22h2v2h-2zM40 22h2v2h-2zM4 26h2v2H4zM10 26h2v2h-2zM14 26h2v2h-2zM18 26h2v2h-2zM22 26h2v2h-2zM26 26h2v2h-2zM30 26h2v2h-2zM34 26h2v2h-2zM38 26h2v2h-2zM4 30h2v2H4zM8 30h2v2H8zM12 30h2v2h-2zM16 30h2v2h-2zM20 30h2v2h-2zM24 30h2v2h-2zM28 30h2v2h-2zM32 30h2v2h-2z"/>'
      + '</svg>'
      + '</div>'
      + '<div class="ktn-listqr__url" id="ktnListQrUrl"></div>'
      + '<div class="ktn-auth-btns">'
      + '<button class="ktn-auth-btn-primary" onclick="ktnListQrCopyLink()">リンクをコピー</button>'
      + '<button class="ktn-auth-btn-secondary" onclick="KTN.toast(\'QRコード画像の保存機能は準備中です\')">QRコード画像を保存</button>'
      + '<button class="ktn-auth-btn-secondary" onclick="ktnListQrClose()">閉じる</button>'
      + '</div>'
      + '</div>'
      + '</div>';
    document.body.appendChild(el);
  }
  document.getElementById('ktnListQrTtl').textContent = def.title || (label + 'のQRコード');
  document.getElementById('ktnListQrSub').innerHTML = def.sub;
  document.getElementById('ktnListQrUrl').textContent = url;
  requestAnimationFrame(function () { el.classList.add('open'); });
}
function ktnListQrClose(e) {
  if (e && e.target !== document.getElementById('ktnListQrModal')) return;
  var m = document.getElementById('ktnListQrModal');
  if (m) m.classList.remove('open');
}
window.ktnListQr = ktnListQr;
window.ktnListQrClose = ktnListQrClose;

/* ══════════════════════════════════
   SNSテキスト生成 モーダル（P2 管理者メニュー）
   ・SNSテキスト／メール添付用URLは旧「新着展覧会表示」ツールの表示内容をそのまま踏襲
   ・掲載完了メールはP90-9（メールテンプレート管理・screenId='p2-sns'＝「展覧会掲載依頼」グループ）のテンプレートを
     もとに、P90-2-1（.p902-flow-panel）と同じ「テンプレート選択→送信元/件名/本文編集→送信」パターンで送信する。
     P90-9側TEMPLATESとはスコープが別（ページ間の実データ連携がないため個別配列として保持＝P90-2/P90-11-1と同じ方針）
   ・.ktn-auth-overlay / .ktn-auth-modal のシェルを再利用（ktnListQrと同型）
══════════════════════════════════ */
/* 公式 SNS の告知文（単一ソース・2026-10-29）。P90-4「本日開始・公開展覧会のSNS告知」と P2 の管理者メニュー「SNS テキスト生成」が同じ形を使う（今のサイトと同じ形）。
   kind＝'open'（今日から開催＝会期の初日）／'new'（新着＝公開した日）。sns＝省略（X・Facebook・Threads）／'ig'（Instagram）。e＝{ title, venue, pref, start:'YYYY-MM-DD', end, url, type:'個展'|'グループ展' } */
KTN.snsText = function (e, kind, sns) {
  /* sns＝'ig'（Instagram）：説明文の URL は押せないので、URL の代わりにプロフィールのリンクへ案内する（2026-10-29）。
     プロフィールのリンクは、その日の一覧（KTN.SNS_PROFILE_LINKS）＝毎日替えなくて済む */
  var link = sns === 'ig' ? '\nプロフィールのリンクから、' + (kind === 'open' ? '今日から開催' : '新着') + 'の展覧会を見られます' : ' ' + e.url;
  var DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  function d(s, withYear) { var t = new Date(s + 'T00:00:00'); var md = (t.getMonth() + 1) + '/' + ('0' + t.getDate()).slice(-2); return (withYear ? t.getFullYear() + '/' + ('0' + (t.getMonth() + 1)).slice(-2) + '/' + ('0' + t.getDate()).slice(-2) : ('0' + (t.getMonth() + 1)).slice(-2) + '/' + ('0' + t.getDate()).slice(-2)) + '(' + DOW[t.getDay()] + ')'; }
  var place = e.venue + '(' + e.pref + ')';
  if (kind === 'open') return '【個展なび-今日から開催】' + e.title + '@' + place + ' ' + d(e.end) + 'まで' + link + '\n#個展なび #' + e.pref + 'の展覧会';
  return '【個展なび新着情報】' + e.title + ' ' + d(e.start, true) + '-' + d(e.end, true) + ' @ ' + place + link + '\n#' + (e.type || '個展') + ' #個展なび #' + e.pref + 'の展覧会';
};
/* Instagram のプロフィールに置くリンク（展覧会の検索 P10 を条件つきで開く・2026-10-29）。本番の URL は後工程で決める */
KTN.SNS_PROFILE_LINKS = [
  { label: '今日から開催', url: 'https://koten-navi.com/p10?f=when:opentoday' },
  { label: '新着', url: 'https://koten-navi.com/p10?f=new:1' }
];
const P2_SNS_TEXT_DATA = {
  sns: KTN.snsText({ title: 'あなたが知らないオノマトペ', venue: 'Gallery SOIL 渋谷', pref: '東京都', start: '2026-02-18', end: '2026-03-05', url: 'https://koten-navi.com/p2', type: '個展' }, 'new'),
  mailUrl: '展覧会名：あなたが知らないオノマトペ\nhttps://koten-navi.com/p2'
};
const P2_SNS_MAIL_TEMPLATES = [
  { key: 'listing-notice', name: '展覧会情報掲載のお知らせ', from: 'info@koten-navi.com',
    subject: '【個展なび】展覧会情報掲載のお知らせ',
    body: 'いつもお世話になっております。\n****************************\n展覧会情報掲載のお知らせ\n****************************\n展覧会情報をご連絡いただきありがとうございます。\n個展なびに以下の内容で掲載いたしました。\n\n　展覧会名：あなたが知らないオノマトペ\n　https://koten-navi.com/p2\n\n内容に相違がございましたら、お手数ですが下記までご連絡ください。\n　https://koten-navi.com/contact\n\nお問い合わせ：https://koten-navi.com/contact' }
];
/* 掲載のお知らせの選択肢＝決まったもの＋ A が P90-9 で「掲載のお知らせ」の場面に足したもの（2026-11-23） */
function ktnP2SnsTpls() {
  var add = (typeof ktnMailTemplates === 'function' ? ktnMailTemplates() : []).filter(function (t) { return t.custom && t.scene === 'listing-notice' && t.status !== 'archived'; })
    .map(function (t) { return { key: t.variantKey, name: '(新規)' + t.name, from: t.from, subject: t.subject, body: t.body }; });
  return P2_SNS_MAIL_TEMPLATES.concat(add);
}
function ktnP2SnsMailLoad(key) {
  var t = null, L = ktnP2SnsTpls();
  for (var i = 0; i < L.length; i++) { if (L[i].key === key) { t = L[i]; break; } }
  if (!t) t = L[0];
  var fromEl = document.getElementById('ktnP2SnsMailFrom');
  var subjEl = document.getElementById('ktnP2SnsMailSubject');
  var bodyEl = document.getElementById('ktnP2SnsMailBody');
  if (fromEl) fromEl.value = t.from;
  if (subjEl) subjEl.value = t.subject;
  if (bodyEl) bodyEl.value = t.body;
}
function ktnP2SnsMailSend() {
  if (KTN.toast) KTN.toast('掲載完了メールを送信しました(デモ)');
}
function ktnP2SnsText() {
  var el = document.getElementById('ktnP2SnsModal');
  if (!el) {
    el = document.createElement('div');
    el.className = 'ktn-auth-overlay';
    el.id = 'ktnP2SnsModal';
    el.setAttribute('onclick', 'ktnP2SnsTextClose(event)');
    el.innerHTML =
      '<div class="ktn-auth-modal ktn-snstext">'
      + '<div class="ktn-auth-top">'
      + '<button class="ktn-auth-close" onclick="ktnP2SnsTextClose()">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      + '</button>'
      + '<div class="ktn-auth-ttl">SNSテキスト生成</div>'
      + '<div class="ktn-auth-sub">この展覧会のSNS投稿文・メール添付用URLを自動生成しました。コピーしてご利用ください。</div>'
      + '</div>'
      + '<div class="ktn-auth-body">'
      + '<div class="ktn-snstext__field">'
      + '<div class="ktn-snstext__label"><span class="ktn-snstext__label-txt">SNSテキスト</span>'
      + '<button type="button" class="ktn-snstext__copy" onclick="ktnCopyText(document.getElementById(\'ktnP2SnsTa1\').value,\'SNSテキストをコピーしました\')">コピー</button></div>'
      + '<textarea class="ktn-snstext__ta" id="ktnP2SnsTa1" rows="4" readonly></textarea>'
      + '</div>'
      + '<div class="ktn-snstext__field">'
      + '<div class="ktn-snstext__label"><span class="ktn-snstext__label-txt">メール添付用URL</span>'
      + '<button type="button" class="ktn-snstext__copy" onclick="ktnCopyText(document.getElementById(\'ktnP2SnsTa2\').value,\'メール添付用URLをコピーしました\')">コピー</button></div>'
      + '<textarea class="ktn-snstext__ta" id="ktnP2SnsTa2" rows="2" readonly></textarea>'
      + '</div>'
      + '<div class="p902-flow-panel">'
      + '<p class="p902-flow-panel__title">掲載完了メールを送信</p>'
      + '<label class="p902-flow-panel__label">テンプレート</label>'
      + '<select class="p902-flow-panel__input" id="ktnP2SnsMailTpl" onchange="ktnP2SnsMailLoad(this.value)">'
      + ktnP2SnsTpls().map(function (t) { return '<option value="' + t.key + '">' + t.name + '</option>'; }).join('')
      + '</select>'
      + '<label class="p902-flow-panel__label">送信元</label>'
      + '<input type="text" class="p902-flow-panel__input" id="ktnP2SnsMailFrom" readonly>'
      + '<label class="p902-flow-panel__label">件名</label>'
      + '<input type="text" class="p902-flow-panel__input" id="ktnP2SnsMailSubject">'
      + '<label class="p902-flow-panel__label">本文</label>'
      + '<textarea class="p902-flow-panel__textarea" id="ktnP2SnsMailBody" rows="10"></textarea>'
      + '<p class="p902-flow-panel__hint">出展者へ掲載完了をお知らせするメールです。内容を確認・編集のうえ送信してください。テンプレートは <a class="ktn-guide-link" href="./kotennavi-p90-9.html">メールテンプレート管理</a> の「展覧会掲載依頼」で管理しています。</p>'
      + '<div class="p902-flow-panel__actions">'
      + '<button class="ktn-op-btn ktn-op-btn--primary" id="ktnP2SnsMailSendBtn" onclick="ktnP2SnsMailSend()">このメールを送信する</button>'
      + '</div>'
      + '</div>'
      + '<div class="ktn-auth-btns">'
      + '<button class="ktn-auth-btn-secondary" onclick="ktnP2SnsTextClose()">閉じる</button>'
      + '</div>'
      + '</div>'
      + '</div>';
    document.body.appendChild(el);
  }
  document.getElementById('ktnP2SnsTa1').value = P2_SNS_TEXT_DATA.sns;
  document.getElementById('ktnP2SnsTa2').value = P2_SNS_TEXT_DATA.mailUrl;
  ktnP2SnsMailLoad(P2_SNS_MAIL_TEMPLATES[0].key);
  requestAnimationFrame(function () { el.classList.add('open'); });
}
function ktnP2SnsTextClose(e) {
  if (e && e.target !== document.getElementById('ktnP2SnsModal')) return;
  var m = document.getElementById('ktnP2SnsModal');
  if (m) m.classList.remove('open');
}
window.ktnP2SnsText = ktnP2SnsText;
window.ktnP2SnsTextClose = ktnP2SnsTextClose;
window.ktnP2SnsMailLoad = ktnP2SnsMailLoad;
window.ktnP2SnsMailSend = ktnP2SnsMailSend;

/* ══════════════════════════════════
   個展なびバッジ（.ktn-pshare-badge・P60-6「よくある質問-クリエイター編」/P60-7「よくある質問-ギャラリー編」の
   1FAQ項目（#badge）内で使用）
   ・旧ktnPageShareモーダル→2026-08-17にP3-13/P4-13へページ化→同日中にP60-6/P60-7の
     チャプター（#badge）へ再移設→2026-08-18にP60-4〜7を「よくある質問」表記へ差し戻す方針変更に伴い、
     章立て（ktn-index/ktn-zone）を廃止し通常のFAQ項目（.p70-faq-item）1つに格納。
     ここには生成ロジック（定数・HTML生成関数）のみを置き、DOM結線は
     KTN.pages['p60-6'] / KTN.pages['p60-7']（kotennavi-pages.js）側で行う。
   ・ktnListQr（共有＝リンクコピー＋QR）とは対象ユーザーが別（本機能は埋め込み/DLを使いこなせる層向け）。
══════════════════════════════════ */
const KTN_PSHARE_KINDS = {
  creator: { label: '田中 透', url: 'https://koten-navi.com/p3', badgeLabel: '田中 透 - 個展なび' },
  gallery: { label: 'Gallery SOIL 渋谷', url: 'https://koten-navi.com/p4', badgeLabel: 'Gallery SOIL 渋谷 - 個展なび' }
};
/* バッジ画像アセット（ロゴ実ファイル準拠）
   logo5-1＝角丸フレーム済みの単体マーク（サイドバー/会場フライヤーで実績あり）
   logo3＝ブランド青の枠マーク単色（bottom-nav実績あり・#005da7の唯一の軸）
   IMG＝外部サイトに貼る埋め込みコード用の絶対URL（本番ドメイン koten-navi.com 前提）。
   IMG_REL＝このページ自身のライブプレビュー表示用の相対パス。絶対URLはローカル環境では解決できず
   画像が表示されないため、プレビューは常にページと同一オリジンの相対パスで描画する。 */
const KTN_PSHARE_IMG = {
  frame: 'https://koten-navi.com/images/kotennavi-logo5-1.svg',
  mark: 'https://koten-navi.com/images/kotennavi-logo3.svg'
};
const KTN_PSHARE_IMG_REL = {
  frame: './images/kotennavi-logo5-1.svg',
  mark: './images/kotennavi-logo3.svg'
};
const KTN_PSHARE_PATTERNS = [
  { id: 'standard', label: 'スタンダード' },
  { id: 'pill', label: 'ミニマル' },
  { id: 'frame', label: 'フレーム' },
  { id: 'outline', label: 'アウトライン' }
];
/* 'icon'（単体アイコン型・ktnPshareBadgeHtml側のcase自体は温存）は
   P60-6/P60-7の「デザインを選ぶ」一覧からは2026-08-18に除外（P60-8「個展なびとは」の
   ロゴ使用ポリシー文脈で別途出す方針にユーザーが決定・詳細はdocs/handoff-decisions.md追36）。 */
/* imgs省略時は埋め込みコード用の絶対URL（KTN_PSHARE_IMG）。ライブプレビューは KTN_PSHARE_IMG_REL を渡す。 */
function ktnPshareBadgeHtml(patternId, def, imgs) {
  imgs = imgs || KTN_PSHARE_IMG;
  switch (patternId) {
    case 'pill':
      return '<a href="' + def.url + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:7px;padding:6px 14px 6px 9px;border-radius:999px;background:#005da7;color:#fff;font-family:sans-serif;font-size:12px;font-weight:600;text-decoration:none;line-height:1;">'
        + '<img src="' + imgs.mark + '" alt="" width="14" height="14" style="display:block;filter:brightness(0) invert(1);">'
        + '<span>' + def.badgeLabel + '</span>'
        + '</a>';
    case 'frame':
      return '<a href="' + def.url + '" target="_blank" rel="noopener" style="display:inline-flex;flex-direction:column;align-items:center;gap:8px;width:150px;padding:20px 14px 16px;background:#fff;border:1px solid #d8d2c8;border-top:3px solid #005da7;border-radius:4px;text-decoration:none;font-family:sans-serif;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.06);">'
        + '<img src="' + imgs.frame + '" alt="" width="34" height="34" style="display:block;">'
        + '<span style="font-size:12.5px;font-weight:700;color:#231815;line-height:1.3;">' + def.label + '</span>'
        + '<span style="font-size:8.5px;letter-spacing:.08em;color:#9a948a;text-transform:uppercase;">個展なび</span>'
        + '</a>';
    case 'outline':
      return '<a href="' + def.url + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:7px;padding:6px 13px;border-radius:999px;background:transparent;border:1.5px solid #005da7;color:#005da7;font-family:sans-serif;font-size:12px;font-weight:600;text-decoration:none;line-height:1;">'
        + '<img src="' + imgs.mark + '" alt="" width="13" height="13" style="display:block;">'
        + '<span>' + def.badgeLabel + '</span>'
        + '</a>';
    case 'icon':
      return '<a href="' + def.url + '" target="_blank" rel="noopener" style="display:inline-block;line-height:0;" title="' + def.badgeLabel + '">'
        + '<img src="' + imgs.mark + '" alt="' + def.badgeLabel + '" width="18" height="18" style="display:inline-block;vertical-align:middle;">'
        + '</a>';
    case 'standard':
    default:
      return '<a href="' + def.url + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:10px;padding:8px 16px 8px 8px;background:#fff;border:1px solid #d8d2c8;border-radius:6px;text-decoration:none;font-family:sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.05);">'
        + '<img src="' + imgs.frame + '" alt="" width="26" height="26" style="display:block;">'
        + '<span style="font-size:12.5px;font-weight:700;color:#231815;line-height:1.2;">' + def.label + '</span>'
        + '</a>';
  }
}

/* ══════════════════════════════════
   会場フライヤー（P2-7「会場に置く印刷物」のページ・2026.10.21 にモーダルからページへ）
   印刷するときは、ページの見本 [data-flyer-sheet] を body の直下（#ktnFlyerPrintRoot）に写し、ほかを display:none で隠す
   （visibility で隠すと印刷が何ページにも分かれる不具合があったため・2026.08.14 の方式を引き継ぐ）。Ctrl+P でも同じ。
══════════════════════════════════ */
function ktnFlyerPrintPrep() {
  var s = document.querySelector('[data-flyer-sheet]');
  if (!s) return false;
  var r = document.getElementById('ktnFlyerPrintRoot');
  if (r) r.remove();
  r = document.createElement('div');
  r.id = 'ktnFlyerPrintRoot';
  r.appendChild(s.cloneNode(true));
  document.body.appendChild(r);
  document.body.classList.add('ktn-printing-flyer');
  return true;
}
function ktnFlyerPrint() { if (ktnFlyerPrintPrep()) window.print(); }
window.addEventListener('beforeprint', function () { if (!document.body.classList.contains('ktn-printing-flyer')) ktnFlyerPrintPrep(); });
window.addEventListener('afterprint', function () {
  document.body.classList.remove('ktn-printing-flyer');
  var r = document.getElementById('ktnFlyerPrintRoot');
  if (r) r.remove();
});
window.ktnFlyerPrint = ktnFlyerPrint;

/* 校正データの表示(印刷)（P2 管理者メニュー）：サイトchrome（ヘッダー/dbar/タグバー/ボトムナビ/フッター/トースト）を
   隠して現在ページをそのまま印刷する。会場フライヤー印刷（ktnFlyerPrint）と同じbodyクラス切替方式。 */
function ktnP2ProofPrint() {
  document.body.classList.add('ktn-printing-proof');
  window.print();
}
window.addEventListener('afterprint', function () {
  document.body.classList.remove('ktn-printing-proof');
});
window.ktnP2ProofPrint = ktnP2ProofPrint;

/* ══════════════════════════════════
   送信完了モーダル（全ページ共通・申込/送信のsubmit後に表示）
   ・.ktn-auth-overlay / .ktn-auth-modal シェルを再利用（新規CSSなし）
   ・opts = { title, message(HTML可), action:{ label, href } }
   ・確認ボタンで action.href へ遷移。href省略時は閉じるのみ
══════════════════════════════════ */
/* LIAISON+ のサービス利用料の料率（％の数字）。単一ソース＝P90-20 の設定（pages.js KTN.CAMPAIGN の fee.rate）。
   ページに料率を直書きしない：<span data-fee-rate>10</span>% と書けば、KTN.init が今の料率で埋める（中の 10 は読み込み前の仮の値）。
   よくある質問の答えでは {{rate}} と書く（例：料率は{{rate}}です → 料率は10%です）。2026.10.24 ユーザー「料率は変更する可能性があるので、変数で持つ」 */
KTN.feeRate = function () {
  try { if (KTN.CAMPAIGN && KTN.CAMPAIGN.load) { var r = KTN.CAMPAIGN.load().fee.rate; if (r !== undefined && r !== '') return +r; } } catch (e) {}
  return 10;
};
/* 作品の最低価格（円）。料率と同じく P90-20 の料率のスケジュールの、今日の期間の値（fee.minPrice・2026-10-31）。
   ページでは <span data-fee-min>1,000</span>円 と書く。よくある質問の答えでは {{minPrice}}（例：1,000円） */
KTN.feeMinPrice = function () {
  try { if (KTN.CAMPAIGN && KTN.CAMPAIGN.load) { var m = KTN.CAMPAIGN.load().fee.minPrice; if (m) return +m; } } catch (e) {}
  return 1000;
};
/* LIAISON+ の取引の期限（日数）。単一ソース＝P90-20「取引の期限」（admin が変える・L は見るだけ・2026-11-13 ユーザー指示）。
   ページに日数を直書きしない：<span data-txn-dl="pay">5</span>日 と書けば KTN.init が今の設定で埋める（中の数字は読み込み前の仮の値）。よくある質問の答えでは {{dl.pay}}。
   kakuteiEnd／kakuteiApply＝確定期限（会期終了の◯日後か申込の◯日後の遅い方）・pay＝支払期限（購入確定から）・shipEnd／shipPay＝発送期限（会期終了の◯日後か支払いの◯日後の遅い方）・
   recv＝受取確認の期限（発送から）・finish＝完了確認の期限（受取確認から）。変えた日数は、保存したあとにその状態になった取引から使う（進んでいる取引の期限は変わらない） */
/* keep＝取引完了のあと、配送先（氏名・住所）と取引メッセージを見せる日数（2026-12-28 に1つにまとめた・前は配送先1週間／メッセージ2週間）。
   過ぎたら配送先を消し、取引メッセージを見えなくする（記録は残す）。取引の記録（金額・双方の評価・領収書）はずっと見られる */
KTN.TXN_DL_DEF = { kakuteiEnd: 7, kakuteiApply: 7, pay: 5, shipEnd: 7, shipPay: 7, recv: 5, finish: 5, keep: 14 };
KTN.txnDl = function () {
  var d = JSON.parse(JSON.stringify(KTN.TXN_DL_DEF));
  try { var s = JSON.parse(sessionStorage.getItem('ktn-txn-dl') || 'null'); if (s) Object.keys(d).forEach(function (k) { if (s[k]) d[k] = +s[k]; }); } catch (e) {}
  return d;
};
KTN.saveTxnDl = function (d) { try { sessionStorage.setItem('ktn-txn-dl', JSON.stringify(d)); } catch (e) {} };
function ktnFillFeeRate() {
  var r = KTN.feeRate(), m = KTN.feeMinPrice().toLocaleString(), dl = KTN.txnDl();
  document.querySelectorAll('[data-txn-dl]').forEach(function (el) { var v = dl[el.getAttribute('data-txn-dl')]; if (v) el.textContent = v; });
  document.querySelectorAll('[data-fee-rate]').forEach(function (el) { el.textContent = r; });
  document.querySelectorAll('[data-fee-min]').forEach(function (el) { el.textContent = m; });
  /* 取引ログの申込の行の注記（CSS の ::after）にも、見せる日数を入れる */
  document.documentElement.style.setProperty('--txn-keep-note', "'※ 個人情報は取引完了から" + dl.keep + "日後に削除されます'");
}
/* ══ P2 系（展覧会のページと、その下のページ）のオーナー向けの帯：下書き／確認依頼中／公開前（2026-10-24 P2 から共通へ）。
   入れ物は各ページの <div class="ktn-content p2-owner-pub-wrap" id="p2OwnerPubWrap" hidden>（P2・P2-1〜5・P2-5-1）。
   出す相手はページのオーナー（creator・gallery）と管理者。状態はデモバー（確認・下書き・公開日）＝KTN.exh ══ */
function p2IsOwnerRole() {
  var role = (window.ktnState && window.ktnState.role) || 'guest';
  if (role === 'user+creator') role = 'creator';
  else if (role === 'user+gallery') role = 'gallery';
  return role === 'creator' || role === 'gallery' || role === 'admin';
}
window.p2SyncOwnerNotice = function () {
  var pubWrap  = document.getElementById('p2OwnerPubWrap');
  var pubBox   = document.getElementById('p2OwnerPubNotice');
  var pubText  = document.getElementById('p2OwnerPubNoticeText');
  if (!pubWrap || !pubBox) return;
  var isOwner = p2IsOwnerRole();
  var st = (typeof ktnExhState === 'function') ? ktnExhState() : {};
  var pubOn = false;
  var editLink = '<a class="ktn-guide-link" href="./kotennavi-p2-11.html">展覧会情報を編集する →</a>';
  if (isOwner && st.draft) {
    pubText.innerHTML = '<strong>下書き</strong>　この展覧会はまだ下書きです。内容を入力し「保存して確認依頼」すると、個展なび事務局の確認後にサイトへ掲載されます。<br>' + editLink;
    pubOn = true;
  } else if (isOwner && !st.confirmed) {
    pubText.innerHTML = '<strong>確認依頼中</strong>　この展覧会は現在、個展なび事務局が内容を確認しています。確認が完了すると、公開日の指定に従ってこのページが公開されます(確認完了はメールでお知らせします)。<br>' + editLink;
    pubOn = true;
  } else if (isOwner && st.publishArrived === false) {
    /* 確認は済んだが、指定した公開日がまだ来ていない（デモバー「公開日：未到達」・2026-10-24 ユーザー「公開前の表示は必要」で戻した） */
    pubText.innerHTML = '<strong>公開前</strong>　確認が完了しました。指定した公開日になると、このページが公開されます。それまでは、あなたと管理者だけが見られます。<br>' + editLink;
    pubOn = true;
  }
  pubBox.hidden = !pubOn;
  pubWrap.hidden = !pubOn;
};

function ktnSubmitDone(opts) {
  opts = opts || {};
  var title = opts.title || '送信が完了しました';
  var message = opts.message || '';
  var action = opts.action || {};
  var label = action.label || '閉じる';
  KTN._submitDoneHref = action.href || '';
  var el = document.getElementById('ktnSubmitDoneModal');
  if (!el) {
    el = document.createElement('div');
    el.className = 'ktn-auth-overlay';
    el.id = 'ktnSubmitDoneModal';
    el.innerHTML =
      '<div class="ktn-auth-modal">'
      + '<div class="ktn-auth-top ktn-auth-top--compact">'
      + '<div class="ktn-auth-icon">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
      + '</div>'
      + '<div class="ktn-auth-ttl" id="ktnSubmitDoneTtl"></div>'
      + '</div>'
      + '<div class="ktn-auth-body">'
      /* 本文は白い本文の側に（青い帯の白い文字は読みにくい・長い文が多い・2026-12-20 ユーザー指摘）。青い帯は見出しとアイコンだけ */
      + '<div class="ktn-submitdone__msg" id="ktnSubmitDoneSub"></div>'
      + '<div class="ktn-auth-btns">'
      + '<button class="ktn-auth-btn-primary" id="ktnSubmitDoneBtn" onclick="ktnSubmitDoneConfirm()"></button>'
      + '</div>'
      + '</div>'
      + '</div>';
    document.body.appendChild(el);
  }
  document.getElementById('ktnSubmitDoneTtl').textContent = title;
  document.getElementById('ktnSubmitDoneSub').innerHTML = message;
  document.getElementById('ktnSubmitDoneBtn').textContent = label;
  requestAnimationFrame(function () { el.classList.add('open'); });
}
function ktnSubmitDoneConfirm() {
  var href = KTN._submitDoneHref;
  if (href) { location.href = href; return; }
  var m = document.getElementById('ktnSubmitDoneModal');
  if (m) m.classList.remove('open');
}
KTN.submitDone = ktnSubmitDone;
window.ktnSubmitDone = ktnSubmitDone;
window.ktnSubmitDoneConfirm = ktnSubmitDoneConfirm;

/* ══════════════════════════════════════════════════════
   ログイン後に元のページへ戻す（?return=・2026.09.26 確定）
   ・ログイン誘導ポップアップ／ページ内のログイン壁（ktn-statepanel 等）から P11/P11-1 へ行くときは
     KTN.authUrl() で「いまのページ」を ?return= に載せる。ログイン・新規登録の完了時に KTN.returnTo() で戻す。
   ・サイドバー／ボトムナビ／フッターの「ログイン」「新規登録」は**戻り先を持たない**（自分の意思でログインしに来た
     ＝戻る文脈が無い）。完了時は既定の遷移先（ログイン＝トップ／登録＝myページ）。
   ・認証ページ間（P11 ⇄ P11-1 ⇄ P11-11 …）の移動では受け取った return をそのまま引き継ぐ。
     メール確認リンク（P11-21 → P11-22）を跨ぐ分は本番ではバックエンドが確認トークンに戻り先を保持する（後工程）。
   ・オープンリダイレクト防止：戻り先は同一サイト内の相対ページ（kotennavi-*.html）のみ許可し、認証ページ自身は除外。
   ══════════════════════════════════════════════════════ */
/* ── ログイン前に押した操作を、ログイン・登録後に元のページで実行し直す（2026-09-26・P11-24廃止の代案①）
   ・ゲストがウォッチ／興味あり！／チェックイン等を押してログイン誘導ポップアップが出たとき、押したボタンを
     覚えておく（KTN.action.show が KTN._authPrepare を呼ぶ）。ポップアップの「ログイン」「新規登録」で
     認証ページへ出るときに sessionStorage へ保存し、ログイン／登録完了で元のページへ戻ったら
     KTN._replayPending（KTN.init の最後）がそのボタンを押し直す＝「ウォッチしました」まで自動で済む。
   ・検索ゲート（作品／クリエイター／ギャラリー検索へのリンク）は「押し直す」のでなく、
     戻り先そのものをリンク先にする（ログイン後に行きたかった検索ページへ直接着く）。
   ・プロトタイプではデモバーの「ログイン」ボタンを押してログイン状態を再現する。
     本番（Drupal/React）ではボタン位置でなく〈操作種別＋対象エンティティID〉をサーバー側で保持し、
     ログイン後に実行する（メール確認リンクを跨ぐ新規登録も同様・後工程）。 ── */
(function () {
  var AUTH_RE = /^kotennavi-p11(-1|-11|-12|-2[1-3])?\.html$/i;
  var SAFE_RE = /^kotennavi-[a-z0-9-]+\.html(\?[^#]*)?(#.*)?$/i;
  var PENDING_KEY = 'ktnPendingAction', DONE_KEY = 'ktnAuthDone';
  function fileOf(path) { return (path || '').replace(/^\.\//, '').split(/[?#]/)[0].split('/').pop(); }
  function isAuthFile(f) { return AUTH_RE.test(fileOf(f)); }
  function safe(r) { return r && SAFE_RE.test(r) && !isAuthFile(r) ? r : null; }
  function currentReturn() {
    var p = new URLSearchParams(location.search).get('return');
    return safe(p);
  }
  function here() { return fileOf(location.pathname) + location.search + location.hash; }
  function ss(fn) { try { return fn(window.sessionStorage); } catch (e) { return null; } }

  /* 直前に押されたボタン／リンク（ポップアップ内のクリックは除外） */
  var lastEl = null;
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('button,a');
    if (el && !el.closest('#ktnAuthModal')) lastEl = el;
  }, true);
  /* ボタンを後で見つけ直すための位置情報：data-action があれば同種の中の順番、無ければ id を持つ祖先の中の順番 */
  function locate(el) {
    var q = null;
    if (el.dataset && el.dataset.action) q = '[data-action="' + el.dataset.action + '"]';
    else if (el.id) q = '#' + el.id;
    else {
      var anc = el.parentElement && el.parentElement.closest('[id]');
      if (!anc) return null;
      q = '#' + anc.id + ' ' + el.tagName.toLowerCase();
    }
    var i = Array.prototype.indexOf.call(document.querySelectorAll(q), el);
    return i < 0 ? null : { q: q, i: i };
  }
  var pending = null;      /* { action, loc } ＝押し直すボタン */
  var pendingHref = null;  /* 検索ゲート＝ログイン後の行き先 */
  KTN._authPrepare = function (action, href) {
    pending = null; pendingHref = null;
    if (href) { pendingHref = safe(href); return; }
    var loc = lastEl && locate(lastEl);
    if (loc) pending = { action: action, loc: loc };
  };
  KTN._authClear = function () { pending = null; pendingHref = null; };

  /* 認証ページへのURLを作る：認証ページ上なら受け取った return を引き継ぎ、それ以外なら現在地（検索ゲートならリンク先）を return にする */
  KTN.authUrl = function (file) {
    var onAuth = isAuthFile(location.pathname);
    var r = onAuth ? currentReturn() : (pendingHref || safe(here()));
    if (!onAuth) ss(function (s) {
      if (pending && r && !pendingHref) s.setItem(PENDING_KEY, JSON.stringify({ ret: r, action: pending.action, loc: pending.loc }));
      else s.removeItem(PENDING_KEY);
    });
    return r ? file + (file.indexOf('?') >= 0 ? '&' : '?') + 'return=' + encodeURIComponent(r) : file;
  };
  /* 認証完了時の遷移先：return があればそこへ（＝戻った先で保留中の操作を実行する印を立てる）、無ければ fallback */
  KTN.returnTo = function (fallback) {
    var r = currentReturn();
    if (r) ss(function (s) { s.setItem(DONE_KEY, '1'); });
    return r || fallback;
  };
  KTN.hasReturn = function () { return !!currentReturn(); };
  /* 戻った先で自動実行される操作の種類（watch / interest / checkin / apply 等）。無ければ null */
  KTN.pendingAction = function () {
    var r = currentReturn();
    var p = ss(function (s) { return JSON.parse(s.getItem(PENDING_KEY) || 'null'); });
    return r && p && p.ret === r ? p.action : null;
  };

  /* 戻った先で：ログイン状態にして（デモ）、保留中の操作があれば押し直す。KTN.init の最後に呼ぶ */
  KTN._replayPending = function () {
    if (!ss(function (s) { return s.getItem(DONE_KEY); })) return;
    var p = ss(function (s) { return JSON.parse(s.getItem(PENDING_KEY) || 'null'); });
    ss(function (s) { s.removeItem(DONE_KEY); s.removeItem(PENDING_KEY); });
    if ((window.ktnState || {}).role === 'guest') {
      var db = document.querySelector('.dbar [onclick*="\'login\'"]');
      if (db) db.click();
      else { window.ktnState.role = 'login'; if (typeof renderAll === 'function') renderAll(); }
    }
    if (!p || p.ret !== here() || !p.loc) return;
    setTimeout(function () {
      var el = document.querySelectorAll(p.loc.q)[p.loc.i];
      if (!el) return;
      if (el.scrollIntoView) el.scrollIntoView({ block: 'center' });
      el.click();
    }, 0);
  };
  /* 本文中の <a href="…p11….html"> も自動で return を付ける（ナビ・フッターの入口は除外） */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || a.closest('.ktn-sidebar, .ktn-bottom-nav, .ktn-footer')) return;
    var href = a.getAttribute('href');
    if (!isAuthFile(href) || /[?&]return=/.test(href)) return;
    a.setAttribute('href', KTN.authUrl(href.replace(/^\.\//, '')));
  }, true);
}());

/* ── 人系 identity strip の機能申込の状況行（.ktn-mgmt-context__apps・P5-1** 共通・2026-09-26）
   ・デモ：KTN.setUserApps(key) でパターンを切替（デモバー [data-user-apps-btn] の on も同期）。申込の無い項目は出さない。
   ・role＝クリエイター機能／ギャラリー機能（排他）：確認中 pending／利用開始 granted／取消 cancelled
     lp＝LIAISON+（ロール利用開始後のみ申込可）：確認中 pending／利用開始 granted／差し戻し returned
     状態名・色は管理者側 P90-2／P90-11 の審査ステータス（.ktn-review-status）と同じ。
   ・本番（Drupal/React）ではユーザーの申込レコードから描画する（デモの key は不要）。 ── */
KTN.USER_APPS = {
  'none':          { role: null, lp: null },
  'cr-pending':    { role: ['creator', 'pending'], lp: null },
  'cr-granted':    { role: ['creator', 'granted'], lp: null },
  'cr-lp-pending': { role: ['creator', 'granted'], lp: 'pending' },
  'cr-lp-stripe':  { role: ['creator', 'granted'], lp: 'stripe' },   /* 審査を通り、Stripe の口座の設定がまだ（2026.11.29） */
  'ga-lp-granted': { role: ['gallery', 'granted'], lp: 'granted' },
  'ga-cancelled':  { role: ['gallery', 'cancelled'], lp: null }   /* 取消は本人の画面に出さない（2026.11.29）＝「未申込」と同じ見え方 */
};
KTN.USER_APP_LABEL = { pending: '確認中', stripe: '口座の設定待ち', granted: '利用開始', cancelled: '取消', returned: '差し戻し' };   /* stripe＝LIAISON+ の審査は通ったが口座の設定がまだ（利用開始と分ける・2026.11.29） */
/* 紐づくページ（利用開始のとき strip に出す）のデモデータ。本番はユーザーに紐づくクリエイター／ギャラリーのレコードから描画 */
KTN.USER_LINKED = {
  creator: { name: '田中 透', ini: '田', bg: 'linear-gradient(145deg,#8aaa6a,#4a7a2a)', href: 'kotennavi-p3.html', watchers: 348, exh: 12, articles: 8, works: 24 },
  gallery: { name: 'Gallery SOIL 渋谷', ini: 'SG', bg: 'linear-gradient(135deg,#4a6878,#2a4858)', href: 'kotennavi-p4.html', watchers: 1204, exh: 86, articles: 15 }
};
KTN.setUserApps = function (key) {
  var d = KTN.USER_APPS[key] || KTN.USER_APPS.none;
  function chip(el, st) { el.className = 'ktn-review-status ktn-review-status--' + (st === 'stripe' ? 'pending' : st); el.textContent = KTN.USER_APP_LABEL[st]; }
  /* ロールが「利用開始」なら、状況チップの代わりに「紐づくページ」の段を出す（確認中・取消はチップのまま） */
  var granted = !!(d.role && d.role[1] === 'granted');
  document.querySelectorAll('[data-user-linked]').forEach(function (box) {
    box.hidden = !granted;
    if (!granted) return;
    var kind = d.role[0], p = KTN.USER_LINKED[kind];
    var media = box.querySelector('[data-linked-media]');
    media.className = 'ktn-mgmt-context__linked-media ktn-mgmt-context__linked-media--' + kind;
    media.style.background = p.bg;
    media.textContent = p.ini;
    var badge = box.querySelector('[data-linked-badge]');
    badge.className = 'cb cb-person cb-' + kind;
    badge.textContent = kind.toUpperCase();
    var nm = box.querySelector('[data-linked-name]');
    nm.textContent = p.name; nm.href = p.href;
    var view = box.querySelector('[data-linked-view]');
    view.href = p.href;
    view.textContent = (kind === 'creator' ? 'クリエイター' : 'ギャラリー') + 'ページへ →';
    /* 作品数はクリエイターのみ（作品を持つのはクリエイター） */
    box.querySelector('[data-linked-meta]').textContent = 'ウォッチャー ' + p.watchers.toLocaleString() + ' · 展覧会 ' + p.exh
      + (kind === 'creator' ? ' · 作品 ' + p.works : '') + ' · 記事 ' + p.articles;
  });
  document.querySelectorAll('[data-user-apps]').forEach(function (row) {
    var r = row.querySelector('[data-user-app="role"]');
    var l = row.querySelector('[data-user-app="lp"]');
    /* 取消は本人の画面に出さない（2026-11-29 ユーザー指示・ロールも LIAISON+ も） */
    var roleCan = d.role && d.role[1] === 'cancelled', lpOn = d.lp && d.lp !== 'cancelled';
    r.hidden = !d.role || granted || roleCan;
    if (d.role && !granted && !roleCan) {
      r.querySelector('.ktn-mgmt-context__app-name').textContent = d.role[0] === 'creator' ? 'クリエイター機能' : 'ギャラリー機能';
      chip(r.querySelector('.ktn-review-status'), d.role[1]);
      /* 申込のフォームへの入口（2026-12-02 ユーザー指示：クリエイター・ギャラリー機能の申込は P5-11 から）。取り下げ・取消のときは出さない（ここに来ない＝上で隠れる） */
      var lk = r.querySelector('[data-user-app-link]');
      if (!lk) { r.insertAdjacentHTML('beforeend', '<a class="ktn-guide-link ktn-mgmt-context__app-link" data-user-app-link></a>'); lk = r.querySelector('[data-user-app-link]'); }
      lk.href = d.role[0] === 'creator' ? 'kotennavi-p11-2.html' : 'kotennavi-p11-3.html';
      lk.textContent = '申込の状況を確認する →';
    }
    l.hidden = !lpOn;
    if (lpOn) chip(l.querySelector('.ktn-review-status'), d.lp);
    /* LIAISON+ の申込へも（P3-11／P4-11 と同じく・2026-12-02 ユーザー指示）。利用開始のあとは出さない（申込は終わっている）・取消は上で隠れる */
    var ll = l.querySelector('[data-user-app-link]');
    if (lpOn && d.lp !== 'granted') { if (!ll) { l.insertAdjacentHTML('beforeend', '<a class="ktn-guide-link ktn-mgmt-context__app-link" data-user-app-link href="kotennavi-p11-4.html">申込の状況を確認する →</a>'); } }
    else if (ll) ll.remove();
    row.hidden = r.hidden && !lpOn;
  });
  document.querySelectorAll('[data-user-apps-btn]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-user-apps-btn') === key); });
  /* ページ側で申込状況に連動させたい表示がある場合用（例：P5-13 のオーナー向け通知の行） */
  document.dispatchEvent(new CustomEvent('ktn:userapps', { detail: d }));
};

/* ── パスワード表示/非表示トグル（.ktn-pw-toggle・全ページ共通の委譲リスナー・2026-09-26）
   button.ktn-pw-toggle[data-target=入力id] を押すと type を password⇄text に切り替え、
   .is-visible（アイコン切替）と aria-pressed／aria-label を同期する。 ── */
document.addEventListener('click', function (e) {
  var btn = e.target && e.target.closest && e.target.closest('.ktn-pw-toggle');
  if (!btn) return;
  var input = document.getElementById(btn.dataset.target);
  if (!input) return;
  var visible = btn.classList.toggle('is-visible');
  input.type = visible ? 'text' : 'password';
  btn.setAttribute('aria-pressed', visible ? 'true' : 'false');
  btn.setAttribute('aria-label', visible ? 'パスワードを隠す' : 'パスワードを表示');
});

/* ── 字数の表示（.ktn-charcount・全ページ共通・2026-10-20）
   maxlength と data-count を付けた input／textarea の直後に「いまの字数 / 上限」を出す。上限に達したら赤くする。
   字数を制限する欄は maxlength で止め（打てない・貼り付けても切れる）、この表示で残りが分かるようにする。
   郵便番号など、字数を気にしなくてよい欄には data-count を付けない。値を JS で入れたときは KTN.charCount(el) を呼ぶ ── */
function ktnCharCount(el) {
  var max = +el.getAttribute('maxlength'); if (!max) return;
  var box = el.nextElementSibling && el.nextElementSibling.classList.contains('ktn-charcount') ? el.nextElementSibling : null;
  if (!box) { box = document.createElement('span'); box.className = 'ktn-charcount'; box.setAttribute('aria-live', 'polite'); el.insertAdjacentElement('afterend', box); }
  var n = el.value.length;
  box.textContent = n + ' / ' + max;
  box.classList.toggle('is-full', n >= max);
}
KTN.charCount = ktnCharCount;
document.addEventListener('input', function (e) { if (e.target && e.target.matches && e.target.matches('[data-count][maxlength]')) ktnCharCount(e.target); });
document.addEventListener('focusin', function (e) { if (e.target && e.target.matches && e.target.matches('[data-count][maxlength]')) ktnCharCount(e.target); });   /* JS で後から作った欄 */
document.addEventListener('DOMContentLoaded', function () { document.querySelectorAll('[data-count][maxlength]').forEach(ktnCharCount); });

/* ── 長い一覧の「さらに読み込む」（[data-more]＝はじめに出す件数・既定 4）。インサイトの表（KTN.insightList）と同じ形：
   はじめ N 件を出し、ボタンで N 件ずつ下に足す・残りが無くなったらボタンを消す。ページ送りは使わない（2026-12-30・追174-633）。
   行のセレクタは data-more-item（既定＝.ins-top-list__item, .ins-item-list__row） ── */
function ktnMoreList(box) {
  var per = parseInt(box.getAttribute('data-more'), 10) || 4;
  var sel = box.getAttribute('data-more-item') || '.ins-top-list__item, .ins-item-list__row';
  var items = [].slice.call(box.querySelectorAll(sel));
  var shown = per;
  var wrap = box.nextElementSibling && box.nextElementSibling.classList.contains('ktn-more-wrap-auto') ? box.nextElementSibling : null;
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'p10-more-wrap ktn-more-wrap-auto';
    wrap.innerHTML = '<button type="button" class="ktn-op-btn">さらに読み込む</button>';
    box.insertAdjacentElement('afterend', wrap);
    wrap.firstChild.addEventListener('click', function () { shown += per; draw(); });
  }
  function draw() {
    items.forEach(function (it, i) { it.classList.toggle('ktn-more-hide', i >= shown); });
    wrap.hidden = items.length <= shown;
  }
  draw();
}
KTN.moreList = function (root) { (root || document).querySelectorAll('[data-more]').forEach(ktnMoreList); };
document.addEventListener('DOMContentLoaded', function () { KTN.moreList(); });

/* ══════════════════════════════════
   インサイト：推移ラインチャート（SVG）
   7日〜全期間（最大365日＝1年開催を想定）まで
   同一コンポーネントで描画。ページ再描画（ロール切替等）で
   絵が変わらないよう Math.random は使わず種付き擬似乱数を使用。
══════════════════════════════════ */
KTN.TREND_TODAY = new Date(2026, 5, 22);
function ktnTrendHash(str) {
  var h = 2166136261;
  for (var i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h >>> 0;
}
function ktnTrendRand(seed) {
  var s = seed >>> 0;
  return function () {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function ktnTrendValues(n, peakBase, rand) {
  var numBumps = n <= 10 ? 1 : n <= 40 ? 2 : n <= 120 ? 3 : 5;
  var bumps = [];
  for (var b = 0; b < numBumps; b++) {
    bumps.push({
      center: rand() * (n - 1),
      width: (n / numBumps) * (0.35 + rand() * 0.3),
      amp: peakBase * (0.55 + rand() * 0.45) * (b === 0 ? 1 : (0.35 + rand() * 0.4))
    });
  }
  var floor = peakBase * 0.12;
  var vals = [];
  for (var i = 0; i < n; i++) {
    var v = floor;
    for (var j = 0; j < bumps.length; j++) {
      var d = (i - bumps[j].center) / bumps[j].width;
      v += bumps[j].amp * Math.exp(-d * d);
    }
    v *= (0.88 + rand() * 0.24);
    vals.push(Math.max(1, Math.round(v)));
  }
  return vals;
}
function ktnFmtMD(d) { return (d.getMonth() + 1) + '/' + d.getDate(); }
/* 数字表示の千単位カンマは静的HTML（26,480 等）とJS生成値（トレンド合計等）で
   統一するための共通フォーマッタ。4桁以上でのみカンマが入る toLocaleString と同じ挙動 */
function ktnFmtNum(n) { return Math.round(n).toLocaleString('en-US'); }
function ktnTrendSvg(dates, vals, markers, segs, unit) {
  unit = unit || '回';
  var W = 700, H = 190, PAD_T = 12, PAD_B = 34, PAD_L = 50, PAD_R = 4;
  var n = vals.length;
  var actualMax = Math.max.apply(null, vals);
  var maxV = actualMax * 1.15;
  var plotH = H - PAD_T - PAD_B;
  function xAt(i) { return n === 1 ? PAD_L + (W - PAD_L - PAD_R) / 2 : PAD_L + (W - PAD_L - PAD_R) * i / (n - 1); }
  function yAt(v) { return PAD_T + plotH * (1 - v / (maxV || 1)); }
  var pts = [];
  for (var i = 0; i < n; i++) pts.push(xAt(i).toFixed(1) + ',' + yAt(vals[i]).toFixed(1));
  var lineD = 'M' + pts.join(' L');
  var areaD = lineD + ' L' + xAt(n - 1).toFixed(1) + ',' + (H - PAD_B) + ' L' + xAt(0).toFixed(1) + ',' + (H - PAD_B) + ' Z';
  var dots = '';
  if (n <= 31) {
    for (var k = 0; k < n; k++) {
      dots += '<circle class="ins-linechart__dot" cx="' + xAt(k).toFixed(1) + '" cy="' + yAt(vals[k]).toFixed(1) + '" r="3.2"><title>' + ktnFmtMD(dates[k]) + '　' + ktnFmtNum(vals[k]) + unit + '</title></circle>';
    }
  }
  var labelCount = Math.min(6, n);
  var axis = '';
  for (var m = 0; m < labelCount; m++) {
    var idx = labelCount === 1 ? 0 : Math.round(m * (n - 1) / (labelCount - 1));
    var anchor = idx === 0 ? 'start' : (idx === n - 1 ? 'end' : 'middle');
    axis += '<text class="ins-linechart__axis" x="' + xAt(idx).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + anchor + '">' + ktnFmtMD(dates[idx]) + '</text>';
  }
  /* 左に0/中間/最大の3段階y軸を常設（旧・最大値のみの浮きラベルは数字が乱立して見えたため統合） */
  var midVal = Math.round(actualMax / 2);
  var yTicks = [
    { v: actualMax, label: ktnFmtNum(actualMax) + unit },
    { v: midVal, label: ktnFmtNum(midVal) + unit },
    { v: 0, label: '0' }
  ];
  var grid = '';
  for (var yi = 0; yi < yTicks.length; yi++) {
    var ty = yAt(yTicks[yi].v);
    grid += '<line class="ins-linechart__ygrid" x1="' + PAD_L + '" y1="' + ty.toFixed(1) + '" x2="' + (W - PAD_R) + '" y2="' + ty.toFixed(1) + '"></line>'
      + '<text class="ins-linechart__ylabel" x="' + (PAD_L - 6) + '" y="' + (ty + 3).toFixed(1) + '" text-anchor="end">' + yTicks[yi].label + '</text>';
  }
  var markSvg = '';
  if (markers && markers.length) {
    for (var mi = 0; mi < markers.length; mi++) {
      var mk = markers[mi];
      if (mk.index <= 0 || mk.index >= n) continue;
      var mx = xAt(mk.index).toFixed(1);
      markSvg += '<line class="ins-linechart__marker" x1="' + mx + '" y1="' + PAD_T + '" x2="' + mx + '" y2="' + (H - PAD_B) + '"></line>';
      /* segs（区間合計）を表示する場合は境界線ラベルを出さない。区間ごとの中央ラベルと
         内容が重複し、狭い上部スペースで文字が競合するため */
      if (!segs) {
        markSvg += '<text class="ins-linechart__markerlabel" x="' + mx + '" y="' + (PAD_T + 9) + '" text-anchor="middle">' + mk.label + '</text>';
      }
    }
  }
  var segSvg = '';
  if (segs && segs.length) {
    for (var si = 0; si < segs.length; si++) {
      var sg = segs[si];
      if (!sg.len || sg.len <= 0) continue;
      var segCx = ((xAt(sg.from) + xAt(sg.from + sg.len - 1)) / 2).toFixed(1);
      segSvg += '<text class="ins-linechart__segline" x="' + segCx + '" y="' + (PAD_T + 9) + '" text-anchor="middle">' + sg.label
        + '<tspan class="ins-linechart__segline-val" dx="4">' + ktnFmtNum(sg.sum) + unit + '</tspan></text>';
    }
  }
  return '<svg class="ins-linechart__svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="閲覧数の推移">'
    + '<path class="ins-linechart__area" d="' + areaD + '"></path>'
    + grid
    + '<path class="ins-linechart__line" d="' + lineD + '"></path>'
    + dots + axis + markSvg + segSvg
    + '</svg>';
}
/* 閲覧数の棒（.ins-hbar--split）の1本目に、過去30日の数と濃い色の幅を入れる */
KTN.insViewsRecent = function (id, recent) {
  var of = document.getElementById(id + 'Recent'), bar = document.getElementById(id + 'RecentBar');
  if (!of || !bar) return;
  var tot = parseInt(of.parentNode.firstChild.textContent.replace(/,/g, ''), 10) || 1;
  of.textContent = '過去30日 ' + ktnFmtNum(recent);
  /* サマリーのページ閲覧数の「+〇 過去30日」も同じ数 */
  var kpi = document.getElementById(id + 'Kpi');
  if (kpi) kpi.textContent = '+' + ktnFmtNum(recent);
  bar.style.width = Math.max(1, Math.round(recent / tot * 100)) + '%';
};

KTN.renderTrend = function (hostId, period, peakBase) {
  var host = document.getElementById(hostId);
  if (!host) return;
  var n = period === '7' ? 7 : period === '90' ? 90 : period === 'all' ? 365 : 30;
  var rand = ktnTrendRand(ktnTrendHash(hostId + '|' + period));
  var vals = ktnTrendValues(n, peakBase, rand);
  var today = KTN.TREND_TODAY;
  var dates = [];
  for (var i = 0; i < n; i++) dates.push(new Date(today.getTime() - (n - 1 - i) * 86400000));
  /* サマリーのページ閲覧数を総数（累計）表示にしたため、期間ごとの合計は
     グラフエリア上部（.ins-linechart-head）に退避する（P2-14のrenderExhTrendと同じ扱い） */
  var total = vals.reduce(function (a, b) { return a + b; }, 0);
  var totalEl = document.getElementById(hostId + 'Total');
  if (totalEl) totalEl.innerHTML = ktnFmtNum(total) + '<span class="unit">回</span>';
  host.innerHTML = ktnTrendSvg(dates, vals);
  var peakEl = document.getElementById(hostId + 'Peak');
  if (peakEl) {
    var maxIdx = vals.indexOf(Math.max.apply(null, vals));
    peakEl.textContent = ktnFmtMD(dates[maxIdx]) + ' 閲覧数ピーク';
  }
  return { dates: dates, vals: vals, total: total };
};

/* ── 週間トレンド：renderTrendと同じ折れ線コンポーネントを流用し、
   日次でなく週次（各点＝週の起算日）で集計した値を表示する。
   ウォッチャー推移など「回数」でなく「人数」を扱う指標のため unit を渡せる ── */
KTN.renderWeeklyTrend = function (hostId, weeks, peakBase, unit) {
  var host = document.getElementById(hostId);
  if (!host) return;
  var rand = ktnTrendRand(ktnTrendHash(hostId + '|weekly'));
  var vals = ktnTrendValues(weeks, peakBase, rand);
  var today = KTN.TREND_TODAY;
  var dates = [];
  for (var i = 0; i < weeks; i++) dates.push(new Date(today.getTime() - (weeks - 1 - i) * 7 * 86400000));
  host.innerHTML = ktnTrendSvg(dates, vals, null, null, unit);
  var peakEl = document.getElementById(hostId + 'Peak');
  if (peakEl) {
    var maxIdx = vals.indexOf(Math.max.apply(null, vals));
    peakEl.textContent = ktnFmtMD(dates[maxIdx]) + '週 ピーク';
  }
};

/* ── 展覧会フェーズ連動トレンド（P2-14専用）：会期前/会期中/終了後の3フェーズを
   実際の会期日程に固定して描画する。期間ローリング窓（renderTrend）と違い
   「今日」からの相対日数ではなく会期の実日付を起点にするため別関数として分離。
   dates/vals を返すのは、呼び出し側（会期中の序盤/中盤/終盤 内訳）が
   同じ乱数系列から集計できるようにするため ── */
function ktnExhTrendDates(phase, exhStart, exhEnd, today) {
  var oneDay = 86400000;
  var dates = [];
  if (phase === 'before') {
    var n = 14;
    var end = new Date(exhStart.getTime() - oneDay);
    for (var i = 0; i < n; i++) dates.push(new Date(end.getTime() - (n - 1 - i) * oneDay));
    return dates;
  }
  if (phase === 'during') {
    var n2 = Math.round((exhEnd.getTime() - exhStart.getTime()) / oneDay) + 1;
    for (var j = 0; j < n2; j++) dates.push(new Date(exhStart.getTime() + j * oneDay));
    return dates;
  }
  if (phase === 'all') {
    var beforeStart = new Date(exhStart.getTime() - 14 * oneDay);
    var n4 = Math.max(1, Math.round((today.getTime() - beforeStart.getTime()) / oneDay) + 1);
    for (var p = 0; p < n4; p++) dates.push(new Date(beforeStart.getTime() + p * oneDay));
    return dates;
  }
  var start = new Date(exhEnd.getTime() + oneDay);
  var n3 = Math.max(1, Math.round((today.getTime() - start.getTime()) / oneDay) + 1);
  for (var k = 0; k < n3; k++) dates.push(new Date(start.getTime() + k * oneDay));
  return dates;
}
KTN.renderExhTrend = function (hostId, phase, exhStart, exhEnd, peakBase) {
  var host = document.getElementById(hostId);
  if (!host) return null;
  var dates = ktnExhTrendDates(phase, exhStart, exhEnd, KTN.TREND_TODAY);
  var rand = ktnTrendRand(ktnTrendHash(hostId + '|exh|' + phase));
  var vals = ktnTrendValues(dates.length, peakBase, rand);
  var markers = [];
  var segs = null;
  /* 内訳（segs）はチャート上のマーカーと下部KPIカードで同じ境界値を共有する単一ソース。
     呼び出し側（pages.js）で境界を再計算すると数値がズレる恐れがあるためここで確定する */
  if (phase === 'all') {
    var beforeLen = 14;
    var duringLen = Math.round((exhEnd.getTime() - exhStart.getTime()) / 86400000) + 1;
    var afterLen = dates.length - beforeLen - duringLen;
    markers.push({ index: beforeLen, label: '会期開始' });
    markers.push({ index: beforeLen + duringLen, label: '会期終了' });
    segs = [
      { label: '会期前', from: 0, len: beforeLen },
      { label: '会期中', from: beforeLen, len: duringLen },
      { label: '終了後', from: beforeLen + duringLen, len: afterLen }
    ];
  } else if (phase === 'during') {
    var n = dates.length;
    var first = Math.ceil(n / 3);
    var rest = n - first;
    var second = Math.ceil(rest / 2);
    var third = rest - second;
    markers.push({ index: first, label: '中盤' });
    markers.push({ index: first + second, label: '終盤' });
    segs = [
      { label: '序盤', from: 0, len: first },
      { label: '中盤', from: first, len: second },
      { label: '終盤', from: first + second, len: third }
    ];
  }
  /* 序盤/中盤/終盤の区間合計はグラフ内にも表示する（下部KPIカードと同じ segs を再利用）。
     「会期前/会期中/終了後」（全期間）は3区間の性質が均等な内訳ではない（会期前=固定14日等）ため
     グラフ内表示は対象外とし、従来どおり境界マーカーのみに留める */
  var chartSegs = null;
  if (phase === 'during' && segs) {
    chartSegs = segs.map(function (s) {
      var slice = vals.slice(s.from, s.from + s.len);
      var sum = slice.reduce(function (a, b) { return a + b; }, 0);
      return { label: s.label, from: s.from, len: s.len, sum: sum };
    });
  }
  var total = vals.reduce(function (a, b) { return a + b; }, 0);
  var totalEl = document.getElementById(hostId + 'Total');
  if (totalEl) totalEl.innerHTML = ktnFmtNum(total) + '<span class="unit">回</span>';
  host.innerHTML = ktnTrendSvg(dates, vals, markers, chartSegs);
  var peakEl = document.getElementById(hostId + 'Peak');
  if (peakEl) {
    var maxIdx = vals.indexOf(Math.max.apply(null, vals));
    peakEl.textContent = ktnFmtMD(dates[maxIdx]) + ' 閲覧数ピーク';
  }
  return { dates: dates, vals: vals, segs: segs, total: total };
};

/* ══════════════════════════════════
   シェア機能
══════════════════════════════════ */
function doShare() {
  const url = location.href;
  const title = document.title || '個展なび';
  if (navigator.share) {
    navigator.share({ title, url }).catch(() => { });
  } else {
    navigator.clipboard.writeText(url)
      .then(() => showToast('URLをコピーしました'))
      .catch(() => {
        /* clipboard API 非対応フォールバック */
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('URLをコピーしました');
      });
  }
}

/* ══════════════════════════════════
   コピーボタン共通（.ktn-copy-btn data-copy="..."）
══════════════════════════════════ */
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.ktn-copy-btn');
  if (!btn) return;
  e.preventDefault();
  var text = btn.dataset.copy || '';
  if (!text) return;
  function ok() { showToast('コピーしました'); }
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    ok();
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(ok).catch(fallback);
  } else {
    fallback();
  }
});

function closeAllPanels() {
  document.querySelectorAll('.ktn-ddmenu').forEach(el => el.classList.remove('open'));
  document.querySelectorAll('.ktn-ddbtn').forEach(el => el.classList.remove('open'));
}

function toggleDD(id, btn) {
  const m = document.getElementById(id);
  if (!m) return;
  const was = m.classList.contains('open');
  document.querySelectorAll('.ktn-ddmenu').forEach(el => el.classList.remove('open'));
  document.querySelectorAll('.ktn-ddbtn').forEach(el => el.classList.remove('open'));
  if (!was) { m.classList.add('open'); btn.classList.add('open'); }
}
document.addEventListener('click', e => {
  if (!e.target.closest('.ktn-ddw')) {
    closeAllPanels();
  }
});



/* ══ SIDEBAR / FOOTER / BOTTOM NAV JS ══ */

/* ─── SVGアイコン定義 ─── */
const ICONS = {
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7.5"/><path d="M21 21l-4.5-4.5" stroke-linecap="round"/></svg>`,
  notice: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  guide: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>`,
  /* ホーム: 個展なびロゴの「額縁+縦ライン」をモチーフにしたオリジナルアイコン */
  home: `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 102.05 102.05" width="28" height="28"><defs><style>.cls-1{fill:currentColor;}</style></defs><path class="cls-1" d="M0,0v102.05h80.09c-1.22-.8-2.57-2.87-3.34-4.33-2.48-5.91-4.85-14.23-13.31-20.15-1.9-1.23-2.03-2-1.94-2.48.11-.83.82-1.52,2.3-1.3,11.09,1.95,15.22,3.96,21.07,7.61,7.85,5.36,9.57,10.76,9.65,14.09.15,2.3-.18,5.11-2.61,6.56h10.14V0H0Z"/></svg>`,
  login: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  register: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>`,
};

/* ─── ロール定義 ─── */
const KTN_ROLES = {
  user: {
    label: 'myページ', url: '/p5', bg: '#e8a0c8', page: 'p5',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.7" width="22" height="22"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    iconSm: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" width="18" height="18"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  },
  creator: {
    label: 'myクリエイター', url: '/p3', bg: '#a8aa9a', page: 'p3',
    /* フレーム（額縁）アイコン */
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.7" width="22" height="22"><rect x="3" y="3" width="18" height="18" rx="1"/><rect x="6" y="6" width="12" height="12" rx="0.5"/><line x1="3" y1="3" x2="6" y2="6"/><line x1="21" y1="3" x2="18" y2="6"/><line x1="3" y1="21" x2="6" y2="18"/><line x1="21" y1="21" x2="18" y2="18"/></svg>`,
    iconSm: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="1"/><rect x="6" y="6" width="12" height="12" rx="0.5"/><line x1="3" y1="3" x2="6" y2="6"/><line x1="21" y1="3" x2="18" y2="6"/><line x1="3" y1="21" x2="6" y2="18"/><line x1="21" y1="21" x2="18" y2="18"/></svg>`,
  },
  gallery: {
    label: 'myギャラリー', url: '/p4', bg: '#c4a882', page: 'p4',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.7" width="22" height="22"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    iconSm: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" width="18" height="18"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  },
  admin: {
    label: '管理者', url: '/p90-1', bg: '#8888aa', page: 'p90-1',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.7" width="22" height="22"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
    iconSm: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" width="18" height="18"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
  },
};

/* 管理者のアイコンは種類（A＝admin／L＝LIAISON+ 対応／E＝編集・問合せ）で見分ける（2026-10-29）：文字と色を変え、名前を「管理者-A」などに */
const KTN_ADMIN_LV_BG = { A: '#4a4a6a', L: '#7a5a8a', E: '#4f7a68' };
function ktnRoleDef(r) {
  const rd = KTN_ROLES[r];
  if (r !== 'admin' || !window.KTN || !KTN.adminLevel) return rd;
  const lv = KTN.adminLevel();
  const mark = '<span class="ktn-role-lv">' + lv + '</span>';
  return Object.assign({}, rd, { label: (KTN.ADMIN_LEVELS[lv] || {}).label || '管理者', bg: KTN_ADMIN_LV_BG[lv] || rd.bg, icon: mark, iconSm: mark });
}

/* ─── ページ→対応navアイテムのマップ ─── */
const PAGE_NAV_MAP = {
  'p1': 'p1',
  'p10-1': 'p10-1',
  'p60': 'p60',
  'p61': 'p61',
  'p5': 'p5',
  'p3': 'p3',
  'p4': 'p4',
  'p90-1': 'p90-1',
};

/* curRole / curPage は上部で宣言済み */

function updateActiveState() {
  // サイドバー（data-page属性で一致判定）
  document.querySelectorAll('.ktn-sidebar__item[data-page]').forEach(el => {
    el.classList.toggle('is-active', el.dataset.page === curPage);
  });
  // ボトムナビ
  document.querySelectorAll('.ktn-bottom-nav__item[data-page]').forEach(el => {
    el.classList.toggle('is-active', el.dataset.page === curPage);
  });
}

function handleNav(e, page, url) {
  /* コンポーネントデモ（#mainPlaceholder あり）ではページ切替をシミュレート。
     本番プロトタイプページでは curPage を書き換えず（ヘッダー状態が壊れるため）
     ローカルHTMLファイルへ実遷移する（未制作ページは404になる） */
  if (!document.getElementById('mainPlaceholder')) {
    e.preventDefault();
    var hash = (url || '').indexOf('#') >= 0 ? url.slice(url.indexOf('#')) : '';
    location.href = 'kotennavi-' + page + '.html' + hash;
    return;
  }
  e.preventDefault();
  curPage = page;
  document.querySelectorAll('.dbar [onclick^="setP"]').forEach(b => b.classList.remove('on'));
  renderAll();
}

function ktnLogout(e) {
  if (e) e.preventDefault();
  if (window.KTN && KTN.toast) KTN.toast('ログアウトしました');
  setTimeout(function () { location.href = './kotennavi-p1.html'; }, 600);   /* デモ：トップへ。本番はログアウトの API のあと */
}
window.ktnLogout = ktnLogout;

function renderSidebar() {
  const roleNav = document.getElementById('ktnRoleNav');
  const noticeDot = document.getElementById('ktnNoticeDot');
  if (noticeDot) noticeDot.style.display = 'none';


  if (curRole === 'guest') {
    if (roleNav) roleNav.innerHTML = `
      <a href="kotennavi-p11.html" class="ktn-sidebar__item" data-page="p11" onclick="handleNav(event,'p11','kotennavi-p11.html')">
        <div class="ktn-sidebar__icon">${ICONS.login}</div>
        <span class="ktn-sidebar__label">ログイン</span>
      </a>
      <a href="kotennavi-p11-1.html" class="ktn-sidebar__item" data-page="p11-1" onclick="handleNav(event,'p11-1','kotennavi-p11-1.html')">
        <div class="ktn-sidebar__icon">${ICONS.register}</div>
        <span class="ktn-sidebar__label">新規登録</span>
      </a>
    `;
    if (noticeDot) noticeDot.style.display = 'none';
  } else {
    /* お知らせの青い点：ログイン中で、あなた宛またはニュースに未読があるときだけ（KTN.notice・docs/notifications.md） */
    if (noticeDot) noticeDot.style.display = (window.KTN && KTN.notice && KTN.notice.hasUnread(curRole)) ? 'block' : 'none';
    /* 管理者はユーザーのロールを持たない（ウォッチ・興味あり！・チェックイン・購入などのユーザーの機能は使わない・2026-11-16 ユーザー指示）。
       myページのアイコンの代わりにログアウトを置く */
    const roles = curRole === 'admin' ? ['admin'] : ['user'];
    if (curRole === 'user+creator') roles.push('creator');
    else if (curRole === 'user+gallery') roles.push('gallery');

    if (roleNav) roleNav.innerHTML = (curRole === 'admin' ? `
      <a href="kotennavi-p1.html" class="ktn-sidebar__item" onclick="ktnLogout(event)">
        <div class="ktn-sidebar__icon">${ICONS.logout}</div>
        <span class="ktn-sidebar__label">ログアウト</span>
      </a>` : '') + roles.map(r => {
      const rd = ktnRoleDef(r);
      /* やること（LIAISON+ の取引で自分の番）の数字。myページ＝購入者として、クリエイター・ギャラリー＝出品者として
         （docs/notifications.md）。数字があるとき押すと一覧が開く（ktnRoleNavClick）。旧ヘッダーの赤いボタンは廃止したので
         myページのアイコンにも出す（2026.09.28・旧：ヘッダーと重複するため myページには出さない） */
      const badge = ktnTodoBadge(r, 'ktn-sidebar__badge');
      return `
        <a href="${rd.url}" class="ktn-sidebar__item" data-page="${rd.page}" data-todo-role="${r}" onclick="ktnRoleNavClick(event,'${r}','${rd.page}','${rd.url}')">
          <div class="ktn-sidebar__role">
            <div class="ktn-sidebar__role-fallback" style="background:${rd.bg}">${rd.icon}</div>
          </div>
          ${badge}
          <span class="ktn-sidebar__role-label">${rd.label}</span>
        </a>
      `;
    }).join('');
  }
  // DOM更新後に確実にアクティブ状態を適用
  requestAnimationFrame(() => updateActiveState());
}

function renderBottomNav() {
  const inner = document.getElementById('ktnBottomNavInner');
  /* ボトムナビを持たないページ（管理・編集系）で throw すると
     _runPage / renderAll が途中で死に、ページモジュール（KTN.pages）や
     ロール切替の再描画が動かなくなるため必ず null ガードする */
  if (!inner) return;
  let html = `
    <a href="/p1" class="ktn-bottom-nav__item ktn-bottom-nav__item--home" data-page="p1" onclick="handleNav(event,'p1','/p1')">
      <div class="ktn-bottom-nav__icon"><img src="./images/kotennavi-logo3.svg" alt="" width="24" height="24"></div>
      <span class="ktn-bottom-nav__label">Top</span>
    </a>
    <a href="/p10" class="ktn-bottom-nav__item" data-page="p10" onclick="handleNav(event,'p10','/p10')">
      <div class="ktn-bottom-nav__icon">${ICONS.search}</div>
      <span class="ktn-bottom-nav__label">検索</span>
    </a>
    <div class="ktn-bottom-nav__divider"></div>
  `;

  if (curRole === 'guest') {
    html += `
      <a href="/p61" class="ktn-bottom-nav__item" data-page="p61" onclick="handleNav(event,'p61','/p61')">
        <div class="ktn-bottom-nav__icon">${ICONS.notice}</div>
        <span class="ktn-bottom-nav__label">お知らせ</span>
      </a>
      <a href="/p60" class="ktn-bottom-nav__item" data-page="p60" onclick="handleNav(event,'p60','/p60')">
        <div class="ktn-bottom-nav__icon">${ICONS.guide}</div>
        <span class="ktn-bottom-nav__label">ガイド</span>
      </a>
      <a href="kotennavi-p11.html" class="ktn-bottom-nav__item" data-page="p11" onclick="handleNav(event,'p11','kotennavi-p11.html')">
        <div class="ktn-bottom-nav__login-btn">${ICONS.login}</div>
        <span class="ktn-bottom-nav__label">ログイン</span>
      </a>
      <a href="kotennavi-p11-1.html" class="ktn-bottom-nav__item" data-page="p11-1" onclick="handleNav(event,'p11-1','kotennavi-p11-1.html')">
        <div class="ktn-bottom-nav__icon">${ICONS.register}</div>
        <span class="ktn-bottom-nav__label">新規登録</span>
      </a>
    `;
  } else {
    html += `
      <a href="/p61" class="ktn-bottom-nav__item" data-page="p61" onclick="handleNav(event,'p61','/p61')" style="position:relative">
        ${(window.KTN && KTN.notice && KTN.notice.hasUnread(curRole)) ? '<span class="ktn-bottom-nav__dot"></span>' : ''}
        <div class="ktn-bottom-nav__icon">${ICONS.notice}</div>
        <span class="ktn-bottom-nav__label">お知らせ</span>
      </a>
      <a href="/p60" class="ktn-bottom-nav__item" data-page="p60" onclick="handleNav(event,'p60','/p60')">
        <div class="ktn-bottom-nav__icon">${ICONS.guide}</div>
        <span class="ktn-bottom-nav__label">ガイド</span>
      </a>
    `;
    const ur = KTN_ROLES['user'];
    /* やること（購入者として）の数字。サイドバーと同じ（docs/notifications.md） */
    const urBadge = ktnTodoBadge('user', 'ktn-bottom-nav__badge');
    /* 管理者はユーザーのロールを持たない＝myページの代わりにログアウト（2026-11-16） */
    if (curRole === 'admin') html += `
      <a href="kotennavi-p1.html" class="ktn-bottom-nav__item" onclick="ktnLogout(event)">
        <div class="ktn-bottom-nav__icon">${ICONS.logout}</div>
        <span class="ktn-bottom-nav__label">ログアウト</span>
      </a>
    `;
    else html += `
      <a href="${ur.url}" class="ktn-bottom-nav__item" data-page="${ur.page}" data-todo-role="user" onclick="ktnRoleNavClick(event,'user','${ur.page}','${ur.url}')">
        <div class="ktn-bottom-nav__role" style="background:${ur.bg};border-radius:9px">${ur.iconSm}</div>
        ${urBadge}
        <span class="ktn-bottom-nav__label">myページ</span>
      </a>
    `;
    let extraRole = null;
    if (curRole === 'user+creator') extraRole = 'creator';
    else if (curRole === 'user+gallery') extraRole = 'gallery';
    else if (curRole === 'admin') extraRole = 'admin';
    if (extraRole) {
      const er = ktnRoleDef(extraRole);
      const erBadge = ktnTodoBadge(extraRole, 'ktn-bottom-nav__badge');
      html += `
        <a href="${er.url}" class="ktn-bottom-nav__item" data-page="${er.page}" data-todo-role="${extraRole}" onclick="ktnRoleNavClick(event,'${extraRole}','${er.page}','${er.url}')">
          <div class="ktn-bottom-nav__role" style="background:${er.bg};border-radius:9px">${er.iconSm}</div>
          ${erBadge}
          <span class="ktn-bottom-nav__label">${er.label}</span>
        </a>
      `;
    }
  }

  inner.innerHTML = html;
  requestAnimationFrame(() => updateActiveState());
}

/* ══════════════════════════════════
   フッター（全ページ共通・単一ソース）
   #ktnFooter を持つページにのみ描画（持たないページは null ガードで無視）
══════════════════════════════════ */
function renderFooter() {
  const el = document.getElementById('ktnFooter');
  if (!el) return;
  el.innerHTML = `
    <div class="ktn-footer__inner">
      <div class="ktn-footer__upper">

        <div class="ktn-footer__brand">
          <a href="/p1" class="ktn-footer__logo" onclick="handleNav(event,'p1','/p1')">
            <img src="./images/kotennavi-logo1.svg" alt="個展なび">
          </a>
          <p class="ktn-footer__tagline">
            展覧会を探すなら、個展なび。<br>
            展覧会を発信するなら、個展なび。
          </p>
          <div class="ktn-footer__sns">
            <a href="https://www.facebook.com/" target="_blank" rel="noopener" class="ktn-footer__sns-link">Facebook</a>
            <a href="https://x.com/" target="_blank" rel="noopener" class="ktn-footer__sns-link">X (Twitter)</a>
          </div>
        </div>

        <div class="ktn-footer__col">
          <!-- 列名は「展覧会」でなく「さがす」＝ランキング（P10-8）は展覧会だけでなく
               作品・クリエイター・ギャラリーも含む横断ハブで、展覧会の列に置くと
               他3種のランキングがそこにある理由が読めないため（追174-84）。
               このフッターは全ページ共通なので、この1行がランキング本体4枚への
               唯一の follow される入口になる（本体は index,follow だが、従来の入口
               ＝P10-1〜3・P10-5〜7 はすべて noindex,nofollow だった）。 -->
          <p class="ktn-footer__col-title">探す</p>
          <ul class="ktn-footer__links">
            <li><a href="/p10" onclick="handleNav(event,'p10','/p10')">展覧会を探す</a></li>
            <li><a href="/p10-8" onclick="handleNav(event,'p10-8','/p10-8')">年間ランキング</a></li>
            <li><a href="/p70" onclick="handleNav(event,'p70','/p70')"><span class="lb-dot li"><span class="lb-dot-inner"></span>LIAISON</span>オンライン展示</a></li>
          </ul>
        </div>

        <div class="ktn-footer__col">
          <p class="ktn-footer__col-title">ご利用について</p>
          <ul class="ktn-footer__links">
            <li><a href="/p60" onclick="handleNav(event,'p60','/p60')">ご利用ガイド</a></li>
            <li><a href="/p60-2" onclick="handleNav(event,'p60-2','/p60-2')">展覧会を掲載する</a></li>
            <li><a href="/p61" onclick="handleNav(event,'p61','/p61')">お知らせ</a></li>
          </ul>
          <p class="ktn-footer__col-title" style="margin-top:20px">ユーザー登録</p>
          <ul class="ktn-footer__links">
            <li><a href="kotennavi-p11-1.html" onclick="handleNav(event,'p11-1','kotennavi-p11-1.html')">新規ユーザー登録(無料)</a></li>
            <li><a href="kotennavi-p11.html" onclick="handleNav(event,'p11','kotennavi-p11.html')">ログイン</a></li>
            <li><a href="kotennavi-p11-2.html" data-guest="login" data-guest-action="apply">クリエイター申込</a></li>
            <li><a href="kotennavi-p11-3.html" data-guest="login" data-guest-action="apply">ギャラリー申込</a></li>
          </ul>
        </div>

        <div class="ktn-footer__col">
          <p class="ktn-footer__col-title">企業情報</p>
          <ul class="ktn-footer__links">
            <li><a href="/p60-8" onclick="handleNav(event,'p60-8','/p60-8')">会社概要</a></li>
            <li><a href="/p60-11" onclick="handleNav(event,'p60-11','/p60-11')">問合せ</a></li>
          </ul>
        </div>

      </div><!-- /upper -->

      <div class="ktn-footer__liaison-band">
        <div class="ktn-footer__liaison-logo">
          <svg width="100px" height="53px" viewBox="0 0 420 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M 30 180 Q 210 30, 390 180" stroke="rgba(255,255,255,0.5)" stroke-width="4" fill="none" stroke-linecap="round"/>
            <defs><path id="footLiArch" d="M 70 165 Q 210 45, 350 165"/></defs>
            <text font-family="'Cinzel',serif" font-size="40" font-weight="700" letter-spacing="7" fill="rgba(255,255,255,0.7)">
              <textPath href="#footLiArch" startOffset="50%" text-anchor="middle">LIAISON</textPath>
            </text>
            <text x="210" y="206" font-family="'Montserrat',sans-serif" font-size="10" font-weight="600" letter-spacing="4" fill="rgba(192,57,43,0.7)" text-anchor="middle">Now on View</text>
          </svg>
          <svg width="110px" height="58px" viewBox="0 0 480 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M 20 200 Q 240 33 460 200" stroke="rgba(180,140,20,0.5)" stroke-width="5" fill="none" stroke-linecap="round"/>
            <defs>
              <path id="footLpArch" d="M 80 184 Q 240 56 400 184"/>
              <linearGradient id="footLpGrad" x1="0" y1="0" x2="480" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="rgba(180,140,20,0.6)"/>
                <stop offset="50%" stop-color="rgba(220,180,40,0.7)"/>
                <stop offset="100%" stop-color="rgba(180,140,20,0.6)"/>
              </linearGradient>
            </defs>
            <text font-family="'Bodoni Moda','DM Serif Display',serif" font-size="58" font-weight="600" letter-spacing="8" fill="url(#footLpGrad)">
              <textPath href="#footLpArch" startOffset="50%" text-anchor="middle">LIAISON</textPath>
            </text>
            <circle cx="432" cy="183" r="22" fill="rgba(180,140,20,0.5)"/>
            <text x="432" y="183" font-family="serif" font-size="42" font-weight="900" fill="rgba(255,240,200,0.7)" text-anchor="middle" dominant-baseline="central">+</text>
            <text x="240" y="228" font-family="'Montserrat',sans-serif" font-size="10" font-weight="600" letter-spacing="4" fill="rgba(180,140,20,0.6)" text-anchor="middle">Now on View + Shop</text>
          </svg>
        </div>
        <p class="ktn-footer__liaison-desc">
          オンラインで作品が見られる展覧会。会場の展示作品をそのままネットで鑑賞・購入できます。<br>
          LIAISON+では会期後も作品の購入申込ができます。
        </p>
        <a href="/p70" class="ktn-footer__liaison-link" onclick="handleNav(event,'p70','/p70')">詳しく見る →</a>
      </div>

    </div><!-- /inner -->

    <div class="ktn-footer__bottom">
      <span class="ktn-footer__copy">©2010 kotennavi Co., Ltd. All rights reserved.</span>
      <div class="ktn-footer__policy">
        <a href="/p60-10" onclick="handleNav(event,'p60-10','/p60-10')">プライバシーポリシー</a>
        <a href="/p60-9" onclick="handleNav(event,'p60-9','/p60-9')">利用規約</a>
        <a href="/p60-11" onclick="handleNav(event,'p60-11','/p60-11')">問合せ</a>
      </div>
    </div>
  `;
}




/* ══════════════════════════════════
   ページのタグ（2026.10.13 作り直し・handoff 追174-322）
   上のタグバー（.ktn-tagbar）と、ページの下の「タグ」の欄（.ktn-sub-tags）の単一ソース。
   載せるのは、表示しているページに付いているタグ。
     ・タグ（k と v を持つ）＝押すと、その種別の検索（P10 系）へ、その条件で着地する。上のタグバーと下の欄の両方に出す
     ・登録する人が自由に入れたタグ（tag）も、すべてリンクにする（2026.10.14・ユーザー確認）。タグは技法・素材も含めてすべて自由入力で、
       決まった一覧は無い（追174-76 追記4）。検索の選択肢に無い言葉でも、検索の受け口（KTN.urlTags）が選択肢を足して着地させる。
       旧＝検索の選択肢の例（21個）にある言葉だけをリンクにしていた（例の並びを決まった一覧と取り違えていた）
     ・記事だけのタグ（制作日記など）は、記事の検索が無いので、投稿者の記事一覧（P3-2・P4-2）をそのタグで絞って開く（to）
   search＝行き先の検索：展覧会 P10／作品 P10-1／クリエイター P10-2／ギャラリー P10-3。
     記事（P7）・レビュー（P8）は専用の検索が無いので、結びついた展覧会・投稿者のタグを出して、展覧会の検索へ飛ばす（ゲストも使える）。
     作品・クリエイター・ギャラリーの検索はログインが要るので、リンクに data-guest="login" を付ける（ゲストにはログインを促す）。
   k＝検索の条件のキー（検索のページの data-f と同じ）：st（live＝開催中）／day（その日に開催＝「今日」）／weekend（今週末）／when（opensoon＝もうすぐ開催・endsoon＝もうすぐ終了）／
     area（都道府県）／tarea（東京6エリア）／tag（技法・素材）／genre（6区分）／type（solo＝個展・group）／liaison（li・lp）／
     行きやすさ（展覧会＝kids お子さまと行ける・attend 在廊あり・free 入場無料・barrierfree バリアフリー・parking 駐車場あり・card クレジットカードOK・bonus 来場者特典あり・onsite 会場での作品販売あり。
     ギャラリー＝barrierfree・parking・card・rental レンタルギャラリー）。当てはまるものだけを載せる。
     ほかに（2026.10.14）：pop（人気）・new（新着＝公開から14日以内・KTN.NEW_DAYS）は、そのコンテンツ自身が当てはまるときだけ。
     「もうすぐ開催」「今日から開催」「もうすぐ終了」（when:opensoon・opentoday・endsoon）は、展覧会の検索と同じ境目（pages.js SOON_DAYS＝3日）で当たるときだけ。
     会場のギャラリー・出展クリエイター（to＝行き先のページ）は ktnPeopleTags で作る。LIAISON のあと（文字だけのタグの前）に並べる。
     作品＝st（販売中 sale・商談中 negot・SOLD sold ほか）と price（〜5万円 ~5・5〜10万円 5-10・10〜30万円 10-30・30万円〜 30-）。クリエイター・ギャラリー＝st:upcoming（開催予定の展覧会がある）・liaison:lp。
   並びは、開催の状態・期間 → エリア → ジャンル・タグ → 形式 → 行きやすさ → 人気・新着 → LIAISON（作品は 販売の状態・価格帯 を形式の位置に）。期間の言葉は、表示している展覧会がその条件に当たるときだけ載せる
     （開催中なら「開催中・今日・今週末」、会期の前なら「もうすぐ開催」、終わったら載せない。展覧会のページ P2 は、会期の状態で入れ替える）。
     「今日」の値（day:月.日）は当日の日付。プロトタイプは検索のデモの今日（07.08）に合わせてある。
     クリエイターは活動のエリアを持たないので、area を付けない。街の名前（渋谷など）はデータに無いので使わない。
   下位ページ（P2-1・P3-1・P6-2 など）は、親のタグをそのまま使う（親が下位ページの分まで受け持つ）。P10 系・P1・P5 系・ガイド・管理のページには出さない。
   ページの中で内容が切り替わるとき（P7 の記事の種類・P6 の作品）は、KTN.setPageTags() で入れ替える。
   本番：タグは、それぞれのコンテンツのデータから出す（ここの値はデモ）。
══════════════════════════════════ */
/* 会場のギャラリー・出展クリエイター（展覧会のタグ・2026-10-14 ユーザー確認）。押すとそのページへ移る（to＝行き先。検索ではない）。
   会場のギャラリーは1つなので、いつも名前を出す。出展クリエイターは、KTN_PEOPLE_MAX 人までなら全員の名前を出し、
   それより多いときは、開くたびにランダムに KTN_PEOPLE_PICK 人の名前を出し、続けて「出展クリエイター（N人）」で出展者のページ（P2-4）へ飛ばす。
   出展者が3桁になる展覧会がある。だれを載せるかを決めず、開くたびに選び直すことで、どの出展者にも同じように機会がある（2026.10.26 ユーザー指示）。
   本番：creators には出展クリエイター全員を渡す（ランダムに選ぶのはここ）。
   個人のページはゲストも見られるので、ログインの案内（data-guest）を付けない */
var KTN_PEOPLE_MAX = 3;
var KTN_PEOPLE_PICK = 2;
function ktnPeopleTags(gallery, creators, total) {
  var out = gallery ? [{ to: gallery.to, label: gallery.name }] : [];
  var list = (creators || []).slice();
  var n = total || list.length;
  if (n && n <= KTN_PEOPLE_MAX) list.forEach(function (p) { out.push({ to: p.to, label: p.name }); });
  else if (n) {
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
    list.slice(0, KTN_PEOPLE_PICK).forEach(function (p) { out.push({ to: p.to, label: p.name }); });
    out.push({ to: './kotennavi-p2-4.html', label: '出展クリエイター(' + n + '人)' });
  }
  return out;
}
KTN.peopleTags = ktnPeopleTags;
var PAGE_TAGS = {
  'p2': { search: 'p10', items: [
    { k: 'st', v: 'live', label: '開催中' }, { k: 'day', v: '07.08', label: '今日' }, { k: 'weekend', v: '1', label: '今週末' },
    { k: 'area', v: '東京' }, { k: 'tarea', v: '東京西部' }, { k: 'genre', v: 'アート' },
    { k: 'tag', v: '絵画' }, { k: 'tag', v: '現代美術' }, { k: 'tag', v: '油彩' }, { k: 'tag', v: 'オノマトペ' }, { k: 'tag', v: '言語' },
    { k: 'type', v: 'solo', label: '個展' },
    { k: 'attend', v: '1', label: '在廊あり' }, { k: 'free', v: '1', label: '入場無料' }, { k: 'barrierfree', v: '1', label: 'バリアフリー' }, { k: 'bonus', v: '1', label: '来場者特典あり' },
    { k: 'pop', v: '1', label: '人気の展覧会' }, { k: 'liaison', v: 'lp', label: 'LIAISON+' }
  ].concat(ktnPeopleTags({ name: 'Gallery SOIL 渋谷', to: './kotennavi-p4.html' }, [{ name: '田中透', to: './kotennavi-p3.html' }], 1)) },
  'p3': { search: 'p10-2', items: [
    { k: 'st', v: 'live', label: '開催中' }, { k: 'st', v: 'upcoming', label: '開催予定' }, { k: 'genre', v: 'アート' },
    { k: 'tag', v: '絵画' }, { k: 'tag', v: '現代美術' }, { k: 'tag', v: 'オノマトペ' },
    { k: 'liaison', v: 'lp', label: 'LIAISON+' }
  ] },
  'p4': { search: 'p10-3', items: [
    { k: 'st', v: 'live', label: '開催中' }, { k: 'st', v: 'upcoming', label: '開催予定' }, { k: 'area', v: '東京' }, { k: 'tarea', v: '東京西部' }, { k: 'genre', v: 'アート' }, { k: 'tag', v: '現代美術' }, { k: 'tag', v: '絵画' },
    { k: 'barrierfree', v: '1', label: 'バリアフリー' }, { k: 'card', v: '1', label: 'クレジットカードOK' }, { k: 'rental', v: '1', label: 'レンタルギャラリー' },
    { k: 'liaison', v: 'lp', label: 'LIAISON+' }
  ] },
  /* 作品は、表示している作品のタグを pages.js が入れる（KTN.setPageTags）。ここは入る前の値 */
  'p6': { search: 'p10-1', items: [ { k: 'genre', v: 'アート' }, { k: 'tag', v: '絵画' }, { k: 'tag', v: '現代美術' }, { k: 'tag', v: '油彩' }, { k: 'tag', v: '抽象' }, { k: 'tag', v: 'オノマトペ' }, { to: './kotennavi-p3.html', label: '田中 透' } ] },
  /* 記事（P7）は、掲載先（展覧会・作品など）と投稿者（クリエイター・ギャラリー）のページのタグを合わせたもの（下の ktnComposeTags・pages.js switchP7Context が入れる） */
  /* レビューは、対象の展覧会のタグ */
  'p8': { search: 'p10', items: [
    { k: 'st', v: 'live', label: '開催中' }, { k: 'area', v: '東京' }, { k: 'tarea', v: '東京西部' }, { k: 'genre', v: 'アート' },
    { k: 'tag', v: '絵画' }, { k: 'tag', v: '現代美術' }, { k: 'tag', v: 'オノマトペ' }, { k: 'type', v: 'solo', label: '個展' },
    { k: 'attend', v: '1', label: '在廊あり' }, { k: 'free', v: '1', label: '入場無料' }, { k: 'barrierfree', v: '1', label: 'バリアフリー' }, { k: 'bonus', v: '1', label: '来場者特典あり' }, { k: 'pop', v: '1', label: '人気の展覧会' }
  ].concat(ktnPeopleTags({ name: 'Gallery SOIL 渋谷', to: './kotennavi-p4.html' }, [{ name: '田中透', to: './kotennavi-p3.html' }], 1)) }
};
/* いくつかのページのタグを合わせる（2026-10-14・記事 P7＝掲載先のページ＋投稿者のページ。ユーザー指示「オーナーページと投稿先と同じに」）。
   それぞれのタグに行き先の検索（s）を持たせる（作品のタグは作品の検索へ、クリエイターのタグはクリエイターの検索へ）。
   同じ言葉は最初のもの（掲載先）を残す。own＝その記事だけのタグ（投稿者の記事一覧へ飛ぶ to の形）。最後に並べる */
function ktnComposeTags(pages, own) {
  var seen = {}, linked = [], plain = [];
  function key(t) { return String(t.label || t.v).replace(/\s/g, ''); }
  pages.forEach(function (pg) {
    var def = PAGE_TAGS[pg]; if (!def) return;
    def.items.forEach(function (t) {
      var k = key(t); if (seen[k]) return; seen[k] = 1;
      var it = {}; for (var p in t) it[p] = t[p];
      if (it.k) it.s = def.search;
      (it.k || it.to ? linked : plain).push(it);
    });
  });
  (own || []).forEach(function (t) { var k = key(t); if (!seen[k]) { seen[k] = 1; plain.push(t); } });
  return linked.concat(plain);
}
KTN.composeTags = ktnComposeTags;
PAGE_TAGS['p7'] = { search: 'p10', items: ktnComposeTags(['p6', 'p3'], [{ to: './kotennavi-p3-2.html?tag=' + encodeURIComponent('制作日記'), label: '制作日記', tag: 1 }]) };
/* 検索の受け口：URL の ?f=tag:… に、タグの選択肢に無い言葉があれば、選択肢の一覧に足して返す（2026-10-14）。
   タグは自由入力なので、ページのタグから来た言葉が選択肢の例に無いことがある。選択肢を作る前に呼ぶ（作ったあとに足すと、押したときの処理が付かない）。
   本番は選択肢が「実際に使われているタグ」すべてなので、ふつうは足すものが無い */
/* ══ タグの表記をそろえる（2026-12-23 ユーザー判断・handoff 追174-544）══
   ① 機械的なゆれ：文字の正規化（NFKC＝全角の英数字→半角・半角のカタカナ→全角・①→1 など）と、前後・続く空白、先頭の「#」を外す。
      ひらがなとカタカナは自動でそろえない（作品名や固有名詞に近い言葉で使い分けていることがあるため＝管理者が「まとめる」で判断する）
   ② まとめた記録（まとめ元 → まとめ先＝P90-3 の「タグ」のタブで管理者がまとめたもの）にあれば、まとめ先に置き換える
   本番：保存のとき（と検索のとき）に同じ規則で直す。まとめた記録はタグのデータに持つ。デモの記録は見本＋このタブで P90-3 でまとめたもの（sessionStorage） */
KTN.TAG_ALIAS_SEED = { '抽象的': '抽象画' };
KTN.tagAlias = function (add) {
  var o = {}; try { o = JSON.parse(sessionStorage.getItem('ktn-tag-alias') || '{}'); } catch (e) {}
  if (add) { Object.keys(add).forEach(function (k) { o[k] = add[k]; }); Object.keys(o).forEach(function (k) { if (add[o[k]]) o[k] = add[o[k]]; }); try { sessionStorage.setItem('ktn-tag-alias', JSON.stringify(o)); } catch (e) {} }
  var m = {}; Object.keys(KTN.TAG_ALIAS_SEED).forEach(function (k) { m[k] = KTN.TAG_ALIAS_SEED[k]; }); Object.keys(o).forEach(function (k) { m[k] = o[k]; });
  return m;
};
KTN.tagNormalize = function (v) {
  var t = String(v || '').normalize ? String(v || '').normalize('NFKC') : String(v || '');
  t = t.replace(/^[#＃]\s*/, '').replace(/\s+/g, ' ').trim();
  var al = KTN.tagAlias(), to = al[t];
  return to ? { tag: to, from: t } : { tag: t, from: '' };
};
/* 編集画面のタグの欄（共通・P2-11・P6-11・P7-11）：.p211-tag-area の中の入力欄で Enter／空白を押すとタグを足す。
   表記をそろえ（KTN.tagNormalize）、同じタグはもう一度足さない。まとめ先に置き換えたときは、その場で知らせる。
   前は3つのページに同じ処理が別々にあった（P6-11・P7-11 は入れた文字をそのまま差し込んでいた） */
document.addEventListener('keydown', function (e) {
  var inp = e.target; if (!inp || !inp.classList || !inp.classList.contains('p211-tag-input')) return;
  var area = inp.parentNode; if (!area || !area.classList.contains('p211-tag-area')) return;
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  var r = KTN.tagNormalize(inp.value); if (!r.tag) { inp.value = ''; return; }
  var have = [].some.call(area.querySelectorAll('.p211-tag'), function (s) { return (s.firstChild && s.firstChild.nodeValue || '').trim() === r.tag; });
  if (!have) {
    var tag = document.createElement('span'); tag.className = 'p211-tag is-added';
    tag.appendChild(document.createTextNode(r.tag));
    var del = document.createElement('button'); del.type = 'button'; del.className = 'p211-tag__del'; del.textContent = '✕'; del.setAttribute('aria-label', '外す');
    del.addEventListener('click', function () { tag.remove(); });
    tag.appendChild(del); area.insertBefore(tag, inp);
  }
  inp.value = '';
  if (KTN.charCount) try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {}
  if (r.from && KTN.toast) KTN.toast('「' + r.from + '」は「' + r.tag + '」として登録しました(同じ意味のタグをそろえています)');
  else if (have && KTN.toast) KTN.toast('「' + r.tag + '」はもう付いています');
});
KTN.urlTags = function (list) {
  var out = (list || []).slice();
  try { new URLSearchParams(location.search).getAll('f').forEach(function (f) {
    if (f.indexOf('tag:') === 0) { var t = f.slice(4); if (t && out.indexOf(t) === -1) out.push(t); }
  }); } catch (e) {}
  return out;
};
/* そのページのタグ（下位ページは、末尾の -N を1段ずつ削って親のものを使う） */
/* 並び：自由入力のタグ（# の付くもの）は、ほかのタグのあと（2026-10-14・ユーザー指示）。
   サイトが決めた条件（開催の状態・エリア・行きやすさ・人 など）を先に、自由入力のタグをまとめて最後に。それぞれの中の順は元のまま */
function ktnTagOrder(items) {
  var free = function (t) { return t.k === 'tag' || t.tag; };
  return items.filter(function (t) { return !free(t); }).concat(items.filter(free));
}
function ktnPageTags(page) {
  var p = page || '';
  while (p) { if (PAGE_TAGS[p]) return PAGE_TAGS[p]; if (p.indexOf('-') === -1) break; p = p.replace(/-[^-]+$/, ''); }
  return null;
}
/* 特集のページ（検索エンジンに載る一覧）がある言葉は、そちらへ飛ばす（2026-10-14・ユーザー確認）。
   利用者は整理された一覧を見られ、特集のページへの内部リンクも増える（露出）。特集のページが無い言葉だけ、検索へ飛ばす。
   展覧会：都道府県・東京6エリア → P10-4-2（?ax=）、ジャンル → P10-4-4（?gn=・「その他」は特集が無い）、お子さまと行ける・在廊あり → P10-4-5（?ac=）。
   ギャラリー：都道府県・東京6エリア → P10-7-2（?ax=）。特集のページはゲストも見られるので、ログインの案内（data-guest）を付けない。
   スラッグは特集のページと同じもの（都道府県＝KTN.P10_PREF_SLUGS、東京6エリア・ジャンル・行きやすさ＝下の表。pages.js の KTN.axis と一字一句そろえる） */
var KTN_TAREA_SLUG = { '東京都心部': 'tokyo-central', '東京東部': 'tokyo-east', '東京西部': 'tokyo-west', '東京南部': 'tokyo-south', '東京北部': 'tokyo-north', '東京23区以外': 'tokyo-outer' };
var KTN_GENRE_SLUG = { 'アート': 'art', '写真': 'photo', 'クラフト': 'craft', '建築': 'arch', 'ファッション': 'fashion' };
var KTN_ACCESS_SLUG = { kids: 'with-children', attend: 'artist-present' };
function ktnTagAxis(search, it) {
  search = it.s || search;
  var ax = it.k === 'area' ? (KTN.P10_PREF_SLUGS || {})[it.v] : it.k === 'tarea' ? KTN_TAREA_SLUG[it.v] : '';
  if (search === 'p10') {
    if (ax) return './kotennavi-p10-4-2.html?ax=' + ax;
    if (it.k === 'genre' && KTN_GENRE_SLUG[it.v]) return './kotennavi-p10-4-4.html?gn=' + KTN_GENRE_SLUG[it.v];
    if (KTN_ACCESS_SLUG[it.k]) return './kotennavi-p10-4-5.html?ac=' + KTN_ACCESS_SLUG[it.k];
  }
  if (search === 'p10-3' && ax) return './kotennavi-p10-7-2.html?ax=' + ax;
  return '';
}
/* also＝一緒に付ける条件（例：作品の価格帯は LIAISON+ の条件と一緒のときだけ効く＝作品の検索の決まり・追174-159） */
function ktnTagHref(search, it) {
  search = it.s || search;
  return ktnTagAxis(search, it) || './kotennavi-' + search + '.html?f=' + encodeURIComponent(it.k + ':' + it.v) +
    (it.also || []).map(function (a) { return '&f=' + encodeURIComponent(a); }).join('');
}
/* ログインの案内：作品・クリエイター・ギャラリーの検索へ飛ぶリンクだけ（特集のページへ飛ぶものには付けない） */
function ktnTagGate(search, it) { search = it.s || search; return search !== 'p10' && !ktnTagAxis(search, it) ? ' data-guest="login"' : ''; }
/* 表示する文字：自由入力のタグ（tag）には先頭に「# 」を付ける（2026-10-14・ユーザー確認）。
   サイトが決めた条件（開催中・エリア・行きやすさ など）と見分けるため。形と色は同じ。検索の選択肢「# 絵画」・絞り込みの表示「# オノマトペ ×」とそろえる */
function ktnTagText(t) { return ((t.k === 'tag' || t.tag) ? '# ' : '') + ktnTagEsc(t.label || t.v); }
function ktnTagEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/* タグバー用SVGアイコン */
const TB_ICONS = {
  pin: `<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
};

/* 一行に収まらないとき（2026-10-14）：左右の矢印（‹ ›）と、はみ出している側の端のぼかしを付ける。
   矢印は、はみ出しているときだけ出し、端まで送るとその側を消す（1回で 160px）。ぼかしは「続きがある」の目印。
   矢印のボタンはここで足すので、各ページの HTML は入れ物（#ktnTagbar > #ktnTagbarInner）だけでよい。
   指で送れる端末（hover が無い）では矢印を出さない（CSS）。ぼかしは残す */
function ktnTagbarSync() {
  var bar = document.getElementById('ktnTagbar'), inner = document.getElementById('ktnTagbarInner');
  if (!bar || !inner) return;
  var max = inner.scrollWidth - inner.clientWidth, x = inner.scrollLeft;
  var over = max > 2, more_l = over && x > 2, more_r = over && x < max - 2;
  bar.classList.toggle('is-over', over);
  bar.classList.toggle('is-more-l', more_l);
  bar.classList.toggle('is-more-r', more_r);
  var l = document.getElementById('ktnTagbarL'), r = document.getElementById('ktnTagbarR');
  if (l) l.classList.toggle('is-hidden', !more_l);
  if (r) r.classList.toggle('is-hidden', !more_r);
}
function ktnTagbarSetup() {
  var bar = document.getElementById('ktnTagbar'), inner = document.getElementById('ktnTagbarInner');
  if (!bar || !inner || bar.dataset.arrows) return;
  bar.dataset.arrows = '1';
  /* 見出し「Tags」（2026-10-14・ユーザー指示＝タグだと分かるように）。タグと一緒に流れないよう、横に送る列の外に置く。
     見出し・矢印・タグの列を、ページの幅（--w-page）の枠に入れて、本文の左端（20px）にそろえる */
  var frame = document.createElement('div');
  frame.className = 'ktn-tagbar__frame';
  var lbl = document.createElement('span');
  lbl.className = 'ktn-tagbar__label';
  lbl.textContent = 'Tags';
  bar.insertBefore(frame, inner);
  frame.appendChild(lbl);
  [].slice.call(bar.querySelectorAll('.ktn-tagbar__arr, .ktn-tagbar__label')).forEach(function (n) { if (n !== lbl && n.parentNode === bar) bar.removeChild(n); });
  frame.appendChild(inner);
  bar = frame;
  function arrow(id, side, label, mark, dir) {
    var b = document.getElementById(id);
    if (!b) {
      b = document.createElement('button');
      b.type = 'button'; b.id = id; b.className = 'ktn-tagbar__arr ktn-tagbar__arr--' + side;
      b.setAttribute('aria-label', label); b.textContent = mark;
      if (side === 'l') bar.insertBefore(b, inner); else bar.appendChild(b);
    }
    b.addEventListener('click', function () { inner.scrollBy({ left: dir * 160, behavior: 'smooth' }); });
  }
  arrow('ktnTagbarL', 'l', '前のタグ', '‹', -1);
  arrow('ktnTagbarR', 'r', '次のタグ', '›', 1);
  inner.addEventListener('scroll', ktnTagbarSync, { passive: true });
  window.addEventListener('resize', ktnTagbarSync);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ktnTagbarSync);
}
/* 上のタグバー：検索の条件にあるタグだけを出す。無ければタグバーごと出さない */
function renderTagbar(page) {
  var el = document.getElementById('ktnTagbarInner');
  if (!el) return;
  var tagbar = document.getElementById('ktnTagbar');
  // 管理・編集ページ（mgmt-page）にタグバーは出さない
  var def = document.body.classList.contains('mgmt-page') ? null : ktnPageTags(page);
  var list = def ? ktnTagOrder(def.items).filter(function (t) { return t.to || t.k && !(t.k === 'genre' && (t.s || def.search) === 'p10' && !ktnTagAxis(def.search, t)); }) : [];
  if (!list.length) { if (tagbar) tagbar.style.display = 'none'; el.innerHTML = ''; return; }
  if (tagbar) tagbar.style.display = '';
  el.innerHTML = list.map(function (t) {
    if (t.to) return '<a href="' + t.to + '" class="ktn-tagbar__tag">' + ktnTagText(t) + '</a>';
    var gate = ktnTagGate(def.search, t);
    var ico = (t.k === 'area' || t.k === 'tarea') ? TB_ICONS.pin : '';
    return '<a href="' + ktnTagHref(def.search, t) + '" class="ktn-tagbar__tag"' + gate + '>' + ico + ktnTagText(t) + '</a>';
  }).join('');
  ktnTagbarSetup();
  el.scrollLeft = 0;
  ktnTagbarSync();
  if (window.requestAnimationFrame) requestAnimationFrame(ktnTagbarSync);
}
/* ページの下の「タグ」の欄（[data-page-tags]）：付いているタグを全部出す。検索の条件にあるものはリンク、無いものは文字だけ */
function renderPageTags(page) {
  var def = ktnPageTags(page);
  document.querySelectorAll('[data-page-tags]').forEach(function (ul) {
    var box = ul.closest('.ktn-sub-tags');
    if (!def || !def.items.length) { ul.innerHTML = ''; if (box) box.hidden = true; return; }
    if (box) box.hidden = false;
    ul.innerHTML = ktnTagOrder(def.items).map(function (t) {
      if (t.to) return '<li><a class="ktn-tag-pill" href="' + t.to + '">' + ktnTagText(t) + '</a></li>';
      return t.k ? '<li><a class="ktn-tag-pill" href="' + ktnTagHref(def.search, t) + '"' + ktnTagGate(def.search, t) + '>' + ktnTagText(t) + '</a></li>'
                 : '<li><span class="ktn-tag-pill ktn-tag-pill--plain">' + ktnTagEsc(t.v) + '</span></li>';
    }).join('');
  });
}
/* ページの中で内容が切り替わるときに、タグを入れ替える（P7 の記事の種類・P6 の作品）。
   items は { k, v, label } の並び、または文字の並び（文字はタグ＝tag として扱う）。search を省くと、いまの行き先のまま */
KTN.setPageTags = function (items, search) {
  var page = window.ktnState && window.ktnState.page, cur = ktnPageTags(page);
  var root = page; while (root && !PAGE_TAGS[root] && root.indexOf('-') !== -1) root = root.replace(/-[^-]+$/, '');
  PAGE_TAGS[root] = { search: search || (cur && cur.search) || 'p10', items: (items || []).map(function (t) {
    return typeof t === 'string' ? { k: 'tag', v: t } : t;
  }) };
  renderTagbar(page); renderPageTags(page);
};

/* ══════════════════════════════════
   Q&A（FAQ）共通データ ＝ Drupal「Q&A」コンテンツタイプの静的ミラー（単一ソース）
   ─ 本文の実体は1つ。各FAQページ／取引ページは cat×aud×side でフィルタして
     参照表示する＝ページ間で文言がずれる二重管理を避ける。
   ─ cat: 'exhibition-edit'（展覧会の登録・編集）
          'venue-print'（会場に置く印刷物＝P2-6/P2-7。p60-6/p60-7チャプター）
          'article-edit'（記事の登録・編集＝p2-13/p3-19/p4-19/p6-15/p7-11。p60-6/p60-7チャプター）
          'liaison'（リエゾン/リエゾン+ サービス全般＝p70-1/p70-2 ハブ）
          'liaison-txn'（取引フロー＝取引6ページ＋p70-11/p70-12 ハブ）
   ─ aud: 'common'（全ロール可視）/ 'creator' / 'gallery'（exhibition-edit の編別）
     本番（Drupal）は audience が複数term。静的版は common＝全ロール可視で簡略化。
   ─ side（liaison-txn のみ）: 'seller'（出品者＝creator+gallery共通）/ 'buyer'（購入者＝user）
     ＝出品者FAQは creator/gallery で同一なので seller 1本に集約しドリフトを防ぐ。
   ─ phase（liaison-txn のみ・任意）: 取引状態キーの配列（setDemoState と同語彙）。
     'applied'(S0)/'new'(S1)/'payment'(S2)/'paid'(S3)/'receipt'(S4)/'confirming'(S5)。
     省略＝常時表示。デスク（p3-16/p4-16/p5-15）で現phaseに連動して出し分ける。
══════════════════════════════════ */
window.KTN = window.KTN || {};
KTN.QA = [
  // A. はじめに・基本
  { id: 'EXH-01', cat: 'exhibition-edit', aud: 'common', grp: 'はじめに・基本', q: '誰が展覧会を登録できますか？', a: 'クリエイター機能・ギャラリー機能をお使いの方が、ご自分のページから登録できます。ゲスト・一般ユーザーは登録できません。' },
  { id: 'EXH-42', cat: 'exhibition-edit', aud: 'common', grp: 'はじめに・基本', q: 'どんな展覧会を登録できますか？', a: 'クリエイターが制作した作品を展示・販売する展覧会を登録できます。個展・グループ展のほか、アートフェア・公募展・展示即売会も登録できます。会期と会場が決まっていることが必要です。会場は、ギャラリー・美術館のほか、カフェ・店舗・公共の施設・野外などでもかまいません。クリエイターの作品ではない物を販売するイベントは登録できません。事務局が個展なびの趣旨に合わないと判断したものは、掲載をお断りすることがあります。' },   /* 2026-12-29 ユーザー判断 */
  { id: 'EXH-44', cat: 'exhibition-edit', aud: 'common', grp: 'はじめに・基本', q: 'ワークショップや教室は登録できますか？', a: '展覧会としては登録できません。展覧会にあわせて開くワークショップは、その展覧会の記事でお知らせください。あなたが開くワークショップや教室は、{{cg:クリエイターページ|ギャラリーページ}}の記事でお知らせください。' },   /* 同上 */
  { id: 'EXH-02', cat: 'exhibition-edit', aud: 'common', grp: 'はじめに・基本', q: '登録にどれくらい時間がかかりますか？', a: '「必須」の項目だけなら、約5分で登録できます。「＋ 追加項目」を入力するほど展覧会のページが充実し、来場のきっかけが増えます。' },
  { id: 'EXH-03', cat: 'exhibition-edit', aud: 'common', grp: 'はじめに・基本', q: '必須項目はどれですか？', a: '「必須」マークの付いた項目(展覧会名・会期・会場・出展クリエイター・お問い合わせ先 など)です。これだけで公開申請できます。' },
  { id: 'EXH-28', cat: 'exhibition-edit', aud: 'common', grp: 'はじめに・基本', q: '必須の項目のほかに、入力できる項目はありますか？', a: 'あります。「＋ 追加項目」の欄を開くと、タグ・英語タイトル、関連イベント・主催・関連情報・ウェブリンク、サブ画像、スケジュールの詳細(カレンダー)、クリエイター在廊予定、開催場所の詳細情報、会場利用案内(撮影・入場料・作品販売・特典など)を入力できます。どれも個展なびならではの詳しい情報で、展覧会に足を運ぶ方にとって、ありがたい情報になります。入力しなくても公開できます。' },   /* 2026-12-29「＋ 追加項目」とは何ですか？ を書き直して移した */
  { id: 'EXH-04', cat: 'exhibition-edit', aud: 'common', grp: 'はじめに・基本', q: '入力を途中でやめても大丈夫ですか？(下書き)', a: '「下書き保存」で途中まで保存できます。次に同じ登録画面を開くと自動で続きが復元されます。下書きはサイトには公開されません。' },
  { id: 'EXH-05', cat: 'exhibition-edit', aud: 'gallery', grp: 'はじめに・基本', q: 'クリエイターとギャラリーで登録方法は違いますか？', a: '基本は同じです。ギャラリーは「誰の作品／誰の展覧会か(出展クリエイター)」を指定する点だけが異なります。' },
  // B. 公開までの流れ（管理者確認）
  { id: 'EXH-06', cat: 'exhibition-edit', aud: 'common', grp: '公開までの流れ(管理者確認)', q: '登録したらすぐ公開されますか？', a: 'いいえ。登録した内容は、個展なび事務局が確認してから公開されます。確認には日数がかかることがありますので、会期が近い場合は、お早めにご登録ください。' },
  { id: 'EXH-40', cat: 'exhibition-edit', aud: 'common', grp: '公開までの流れ(管理者確認)', q: '「今すぐ公開する」を選んだのに、展覧会が公開されていません。', a: '新しく登録した展覧会は、個展なび事務局が内容を確認したあとに公開されます。「今すぐ公開する」は、確認が済みしだい公開する設定です。確認が済むと、ご登録のメールアドレスにお知らせします。確認の状況につきましては、展覧会の管理ページ(展覧会の一覧)でご確認ください。' },   /* 問合せが多い（2026.12.20 ユーザー指示） */
  { id: 'EXH-08', cat: 'exhibition-edit', aud: 'common', grp: '公開までの流れ(管理者確認)', q: '公開日を指定できますか？', a: '公開予定日を予約できます。指定しない場合は、確認完了後に公開されます。' },
  { id: 'EXH-09', cat: 'exhibition-edit', aud: 'common', grp: '公開までの流れ(管理者確認)', q: '確認までどれくらいかかりますか？', a: '確認にかかる日数はお約束していません。展覧会の登録が集中する時期などにより前後するため、会期が近い場合は、お早めに展覧会をご登録ください。' },
  { id: 'EXH-10', cat: 'exhibition-edit', aud: 'common', grp: '公開までの流れ(管理者確認)', q: '確認で差し戻されることはありますか？', a: '情報が不足していたり、登録できる展覧会の条件に合わなかったりする場合、修正のお願い(差し戻し)をすることがあります。' },
  { id: 'EXH-45', cat: 'exhibition-edit', aud: 'common', grp: '公開までの流れ(管理者確認)', q: '公開した展覧会は、個展なびの SNS でも紹介されますか？', a: '公開した展覧会は、個展なびの公式 SNS(X・Facebook・Threads・Instagram)でもご紹介しています。投稿をシェア・リポストしていただくと、あなたのフォロワーの方にも届きます。ぜひ展覧会の告知にお役立てください。' },   /* 2026-12-29 ユーザー指示（P90-4 の告知） */
  // C. 会場について
  { id: 'EXH-11', cat: 'exhibition-edit', aud: 'common', grp: '会場について', q: '開催場所の候補には、どんな会場が出ますか？', a: '開催場所の候補には、あなたがこれまでに登録した展覧会の会場が出ます。候補に無い会場は、会場名を入力してください。' },
  { id: 'EXH-12', cat: 'exhibition-edit', aud: 'common', grp: '会場について', q: '新しい会場を入力したら、何を記入すればよいですか？', a: '「開催場所の詳細情報」に、住所・最寄り駅・アクセス・電話番号・ウェブサイト・地図(Google マップ)の URL など、わかる情報をご記入ください。場所名読み(カナ)と住所は必須です。' },
  { id: 'EXH-46', cat: 'exhibition-edit', aud: 'common', grp: '会場について', q: '候補から選んだ会場の情報が変わっています。', a: '「開催場所の詳細情報」に、住所など変わった情報をご記入ください。事務局が展覧会を確認するときに、会場のページに反映します。確認が済んだあとの変更につきましては、展覧会の編集画面の「開催場所」にある「問合せ」からご連絡ください。' },   /* 2026-12-29 ユーザー指示（EXH-41 から会場を分けた） */
  { id: 'EXH-13', cat: 'exhibition-edit', aud: 'common', grp: '会場について', q: '同じ名前の会場が複数あって選べません。', a: '候補の「確認 ↗」から各会場ページを開いて見分けられます。正しい会場を選んでください。' },
  { id: 'EXH-48', cat: 'exhibition-edit', aud: 'common', grp: '会場について', q: '入場料や撮影の可否は、どこに入れますか？', a: '「会場利用案内」(＋ 追加項目)で、特典・撮影・クリエイター在廊・入場料・作品販売・お子さま連れなどを選べます。展覧会のページに、来場の情報として表示されます。' },   /* 2026-12-29 */
  // D. 出展クリエイター
  { id: 'EXH-15', cat: 'exhibition-edit', aud: 'common', grp: '出展クリエイター', q: '出展クリエイターは必須ですか？', a: 'はい、必須です。個展なびに登録できるのは、クリエイターが制作した作品を展示・販売する展覧会です。展覧会ごとに、作品を出展するクリエイターを1人以上ご登録ください。' },
  { id: 'EXH-16', cat: 'exhibition-edit', aud: 'common', grp: '出展クリエイター', q: '出展クリエイターの候補には、どんなクリエイターが出ますか？', a: '出展クリエイターの候補には、あなたがこれまでに登録した展覧会の出展クリエイターが出ます。候補に無いクリエイターは、名前を入力して追加し、リストの「詳細」からプロフィールをご記入ください。' },
  { id: 'EXH-17', cat: 'exhibition-edit', aud: 'common', grp: '出展クリエイター', q: '同姓同名・同ジャンルのクリエイターがいて選び分けられません。', a: '候補の「確認 ↗」からクリエイターページを開いて確認し、正しい方を選んでください。' },
  { id: 'EXH-18', cat: 'exhibition-edit', aud: 'gallery', grp: '出展クリエイター', q: 'ギャラリーは誰でも出展クリエイターに指定できますか？', a: 'できます。登録されていないクリエイターも、名前を入力して追加できます(クリエイターと同じです)。' },
  { id: 'EXH-19', cat: 'exhibition-edit', aud: 'creator', grp: '出展クリエイター', q: 'グループ展など、自分以外も出展者に追加できますか？', a: 'できます。過去の展覧会のクリエイターは候補から選べます。登録されていないクリエイターは、名前を入力して追加できます。複数人を追加できます。' },
  { id: 'EXH-41', cat: 'exhibition-edit', aud: 'common', grp: '出展クリエイター', q: '候補から選んだクリエイターの情報が変わっています。', a: '出展クリエイターのリストの「詳細」に、プロフィールなど変わった情報をご記入ください。事務局が展覧会を確認するときに、クリエイターページに反映します。確認が済んだあとの変更につきましては、展覧会の編集画面の「出展クリエイター」にある「問合せ」からご連絡ください。' },   /* 2026.12.20 ユーザー指示 */
  // E. スケジュール・会期
  { id: 'EXH-20', cat: 'exhibition-edit', aud: 'common', grp: 'スケジュール・会期', q: '定休日はどう設定しますか？', a: '「休み」で曜日を選びます(例：月・火 休み)。祝日をまとめて休みにするときは、「祝日」を選びます。' },
  { id: 'EXH-21', cat: 'exhibition-edit', aud: 'common', grp: 'スケジュール・会期', q: '特定の日だけ休み・開場時間が違うときは？', a: '「開催スケジュール詳細」(＋ 追加項目)のカレンダーで、その日を押して、臨時休業・臨時開館・開場時間の変更を設定します。曜日の休み(定休日)より優先されます。' },
  { id: 'EXH-23', cat: 'exhibition-edit', aud: 'common', grp: 'スケジュール・会期', q: '会期中の在廊予定を知らせたい。', a: '「在廊予定」で期間×曜日×メモを設定できます(例：2/19〜3/4 の土日祝)。展覧会ページや日別カレンダーに表示されます。' },
  { id: 'EXH-50', cat: 'exhibition-edit', aud: 'common', grp: 'スケジュール・会期', q: '常設展は登録できますか？', a: '展示替えがあるときは、展示替えで区切った期間を会期として登録できます。会期(始まる日と終わる日)が決まっていない常設展は、登録できません。' },   /* 2026-12-30 ユーザー判断 */
  // F. 関連イベント
  { id: 'EXH-47', cat: 'exhibition-edit', aud: 'common', grp: '展覧会の説明・関連情報', q: '展覧会説明には、何を書けばよいですか？', a: '展覧会のテーマや見どころ、作品や制作についての紹介などをご記入ください(3,000字まで)。展覧会のページの「この展覧会について」に表示されます。' },   /* 2026-12-29 */
  { id: 'EXH-25', cat: 'exhibition-edit', aud: 'common', grp: '展覧会の説明・関連情報', q: 'トークやワークショップを掲載したい。', a: '「関連イベント」(＋ 追加項目)で追加します。タイトル・日時・場所・詳細や申込の URL を入力してください。1日に何回か行うときは、時間の欄にまとめて記入してください(例：①11:00〜 ②14:00〜)。内容が違うものは、分けて追加します。' },
  { id: 'EXH-31', cat: 'exhibition-edit', aud: 'common', grp: '展覧会の説明・関連情報', q: '主催・協賛などのクレジットや、公式サイトのリンクはどこに入れますか？', a: '「関連イベント・主催・ウェブリンクなど」(＋ 追加項目)の「主催・協賛・協力など」と「ウェブリンク」に入力します。' },   /* 2026-12-29 前は「開催者名や公式サイトのリンクは入れられますか？」 */
  { id: 'EXH-30', cat: 'exhibition-edit', aud: 'common', grp: '展覧会の説明・関連情報', q: 'タグや英語タイトルは入れた方がいいですか？', a: '入力しなくても公開できますが、入れることをおすすめします。タグには、技法・素材・テーマなど、展覧会を表す言葉を入れてください。個展なびの検索で、その言葉で探している方の結果に表示され、同じタグの展覧会の一覧にもつながります。英語タイトルは、展覧会のページに表示されます。' },   /* 2026-12-29 効果を言い切らない形に */
  // G. 画像・タグ・任意項目
  { id: 'EXH-29', cat: 'exhibition-edit', aud: 'common', grp: '画像', q: '画像は何枚載せられますか？', a: 'メイン画像1枚(必須)と、サブ画像を最大9枚まで(＋ 追加項目)掲載できます。' },
  // H. LIAISON / LIAISON+
  { id: 'EXH-49', cat: 'exhibition-edit', aud: 'common', grp: '記事', q: '展覧会について、どんな記事を書けますか？', a: '会期の前から後まで、いつでも書けます。たとえば、会期前は制作や搬入の様子、会期中は展示の様子やお客様の声、会期のあとはお礼(THANK YOU)のメッセージなど。文章のほか、画像・動画も載せられます。展覧会のページのオーナーメニュー「記事管理」から作成すると、その展覧会のページに掲載されます。' },   /* 2026-12-29 */
  { id: 'EXH-32', cat: 'exhibition-edit', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'LIAISON とは何ですか？', a: '会場の展示と連動して、展覧会の作品をオンラインでも見てもらえるサービスです。費用はかかりません。会場に来られない方や、来場の前後にもう一度作品を見たい方にも、作品を届けられます。詳しくは、{{link:./kotennavi-p70.html|LIAISON・LIAISON+ とは}}をご覧ください。' },
  { id: 'EXH-33', cat: 'exhibition-edit', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'LIAISON+ は何が違いますか？', a: 'LIAISON の展示に加えて、作品をオンラインで販売できます。会場での販売が優先で、会期のあとも、販売期間の終わりまで購入の申込を受け付けられます(アフターセール)。購入の申込・お支払い・発送の連絡は取引の画面で進み、代金は個展なびがお預かりしてお振り込みします。掲載・展示は無料で、作品が売れたときにサービス利用料がかかります。詳しくは、{{link:./kotennavi-p70-2.html|LIAISON+ 作品販売ガイド}}をご覧ください。' },
  { id: 'EXH-34', cat: 'exhibition-edit', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'LIAISON は、いつから使えますか？', a: '展覧会を登録したあと、展覧会のページのオーナーメニュー「展示設定・作品管理」から、作品を登録して展示できます。作品は会期のあいだ公開され、会期の前でも、プレビューで見え方を確かめられます。詳しくは、{{link:./kotennavi-p70-1.html|LIAISON 作品出品ガイド}}をご覧ください。' },
  { id: 'EXH-51', cat: 'exhibition-edit', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'LIAISON+ は、いつから使えますか？', a: 'LIAISON+ の利用申請をして、承認されると使えます(本人確認と、代金を受け取る口座の登録があります)。利用申請は、{{link:./kotennavi-p11-4.html|LIAISON+ 利用申請}}から行えます。承認のあとは、展覧会ごとに「展示設定・作品管理」で LIAISON+ に切り替えられます。LIAISON で展示している展覧会も、あとから切り替えられます。詳しくは、{{link:./kotennavi-p70-2.html|LIAISON+ 作品販売ガイド}}をご覧ください。' },   /* 2026-12-30 */
  { id: 'EXH-35', cat: 'exhibition-edit', aud: 'gallery', grp: 'LIAISON / LIAISON+', q: 'ギャラリーが出品した作品は、ギャラリーページに公開されますか？', a: 'いいえ。ギャラリーの作品在庫は非公開で、展覧会に出品されたときに公開されます。' },
  // I. 編集・修正・クローン
  { id: 'EXH-36', cat: 'exhibition-edit', aud: 'common', grp: '編集・修正・クローン', q: '公開後に内容を修正できますか？', a: '編集できます。確認が済んだ展覧会の変更は、保存するとすぐに反映されます。ただし、開催期間・開催場所・出展クリエイターは、確認のあとは変えられません。告知した内容や、LIAISON・LIAISON+ の作品の出品と食い違わないようにするためです。変更が必要な場合は、展覧会の編集画面の、その項目にある「問合せ」からご連絡ください。' },
  { id: 'EXH-38', cat: 'exhibition-edit', aud: 'common', grp: '編集・修正・クローン', q: '過去の展覧会をベースに新しく作れますか？', a: '「クローン」で過去の展覧会を複製し、内容を変えて新規登録できます。' },
  { id: 'EXH-39', cat: 'exhibition-edit', aud: 'common', grp: '編集・修正・クローン', q: '登録した展覧会を削除・非公開にしたい。', a: '管理者の確認が完了する前なら、展覧会管理ページから削除できます。確認が完了すると、ウォッチしている方への通知と個展なび公式SNSでの告知が行われるため、それ以降は削除・非公開はできません。' },

  /* ─── cat:'article-edit'（記事の登録・編集＝p2-13/p3-19/p4-19/p6-15/p7-11）───
     p60-6（クリエイター編）／p60-7（ギャラリー編）FAQの「記事の登録・編集」チャプターで描画。
     展覧会（exhibition-edit）との最大の違い＝管理者確認を経ない即時公開・削除に制限がない点。 */
  { id: 'ART-01', cat: 'article-edit', aud: 'common', grp: 'はじめに・基本', q: '誰が記事を投稿できますか？', a: 'クリエイター機能・ギャラリー機能をお使いの方が投稿できます。{{cg:クリエイターページ|ギャラリーページ}}のほか、展覧会や作品のページのオーナーメニュー「記事管理」からも投稿できます。' },
  { id: 'ART-02', cat: 'article-edit', aud: 'common', grp: 'はじめに・基本', q: '投稿にどれくらい時間がかかりますか？', a: 'タイトルと本文だけなら約5分で投稿できます。テキスト・画像・動画のブロックを自由に組み合わせて記事を作成できます。' },
  { id: 'ART-03', cat: 'article-edit', aud: 'common', grp: 'はじめに・基本', q: '記事はすぐ公開されますか？', a: 'はい。展覧会の登録と異なり管理者確認はなく、「下書き」を選ばずに保存すると即座に公開されます。' },
  { id: 'ART-08', cat: 'article-edit', aud: 'common', grp: 'はじめに・基本', q: '記事種別は何を選べばいいですか？', a: 'レポート・インタビュー・お知らせなど、内容に近いものを選んでください。当てはまらない場合は「＋ その他」から自由入力できます。' },
  { id: 'ART-04', cat: 'article-edit', aud: 'common', grp: '掲載先について', q: '記事の掲載先はどう決まりますか？', a: '記事を作成したページによって決まり、あとから変更はできません(例：展覧会の記事管理から作成した記事は、その展覧会のページに掲載されます)。どこから投稿した記事も、あなたの{{cg:クリエイターページ|ギャラリーページ}}にも表示されます。' },
  { id: 'ART-05', cat: 'article-edit', aud: 'common', grp: '掲載先について', q: '1つの記事を複数の場所に掲載できますか？', a: '掲載先は1つの記事につき1つです(展覧会・作品から投稿した記事も、{{cg:クリエイターページ|ギャラリーページ}}には表示されます)。ほかの展覧会や作品のページにも載せたいときは、そのページの記事管理から投稿してください。' },
  { id: 'ART-06', cat: 'article-edit', aud: 'creator', grp: '掲載先について', q: 'クリエイターページには、どんな記事を投稿できますか？', a: '制作ノート・出展予定の展覧会の予告・主宰する教室やワークショップの案内・制作にまつわる近況など、あなたの活動をファンに伝える記事を投稿できます。' },
  { id: 'ART-07', cat: 'article-edit', aud: 'gallery', grp: '掲載先について', q: 'ギャラリーページには、どんな記事を投稿できますか？', a: '会場からのお知らせ・展覧会レポート・取扱作家の紹介など、ギャラリーの活動を伝える記事を投稿できます。' },
  { id: 'ART-10', cat: 'article-edit', aud: 'common', grp: '下書き・編集・削除', q: '入力を途中でやめても大丈夫ですか？(下書き)', a: '「一時保存(下書き)」で保存できます。下書きは記事管理にのみ表示され、公開ページ・記事一覧・検索には出ません。あとから記事管理で仕上げると公開できます。' },
  { id: 'ART-11', cat: 'article-edit', aud: 'common', grp: '下書き・編集・削除', q: '公開後に内容を修正できますか？', a: 'いつでも編集できます。保存すると、すぐに反映されます。' },
  { id: 'ART-13', cat: 'article-edit', aud: 'common', grp: '下書き・編集・削除', q: '投稿した記事を削除したい。', a: '記事管理から、いつでも削除できます。' },
  { id: 'ART-14', cat: 'article-edit', aud: 'common', grp: '下書き・編集・削除', q: '記事に「公開停止」と表示されています。', a: 'ご依頼・ご報告を受けて、事務局が記事の公開を止めている状態です。公開停止のあいだも、記事の編集や削除はできます。公開に戻すのは事務局です。' },   /* 公開停止の説明（2026.12.19） */

  /* ─── cat:'profile-edit'（プロフィール編集＝p3-11／ギャラリー情報編集＝p4-11・p60-6/p60-7 FAQ「プロフィール編集」章）
     hideGroup で描画するため grp は表示に使わないが分類上そろえておく。 */
  { id: 'PRO-01', cat: 'profile-edit', aud: 'creator', grp: 'ページの内容', q: 'クリエイターページでは、何を編集できますか？', a: 'プロフィール画像・表示名(英語表記も)・ジャンル・作品ブランド・自己紹介・詳しいプロフィール(略歴)・取扱ギャラリー・店舗・あなたのアトリエ・工房の紹介・SNS や外部のリンクを、ご自分で編集できます。掲載した展覧会・作品・記事とあわせて、あなたの活動をまとめて紹介するページになります。展覧会の掲載だけでなく、ぜひクリエイターページも充実させてください。編集は、オーナーメニューの「クリエイターページ編集」からできます。本名・住所などの「本人確認情報」は公開されません。' },   /* 2026-12-30 ユーザー指示（前は「公開ページにはどの情報が表示されますか？」＝非公開の話が中心で後ろ向きだった） */
  { id: 'PRO-01G', cat: 'profile-edit', aud: 'gallery', grp: 'ページの内容', q: 'ギャラリーページでは、何を編集できますか？', a: 'ロゴ・ギャラリー名(英語表記も)・主な取扱いジャンル・ギャラリー紹介文・所在地・電話番号・メールアドレス・営業時間・最寄り駅・利用案内・SNS や外部のリンクを、ご自分で編集できます。開催中・これまでの展覧会や記事とあわせて、ギャラリーをまとめて紹介するページになります。展覧会の掲載だけでなく、ぜひギャラリーページも充実させてください。編集は、オーナーメニューの「ギャラリーページ編集」からできます。「ご担当者情報」は公開されません。' },   /* 同上 */
  { id: 'PRO-04G', cat: 'profile-edit', aud: 'gallery', grp: 'ページの内容', q: 'ご担当者の「ギャラリーとのご関係」は何を選べばよいですか？', a: 'オーナー・運営者、スタッフ、広報委託先(代理店など)のうち、いちばん近いものを選んでください。ご担当者は、運営者・スタッフ、または正式に広報を依頼された代理の方に限ります。' },   /* 2026-12-30 組み直し */
  { id: 'PRO-06', cat: 'profile-edit', aud: 'common', grp: 'ページの内容', q: 'ジャンルとタグは、どう使い分けますか？', a: 'ジャンルは、活動にいちばん近いものを選んでください(いくつか選ぶこともできますが、1つをおすすめします)。技法・素材・テーマなどは、展覧会や作品を登録するときに、タグでいくつでも入れられます。' },   /* 2026-12-30 前は「ジャンルは複数選べますか？」 */
  { id: 'PRO-05', cat: 'profile-edit', aud: 'common', grp: 'LIAISON+ をお使いの方', q: '「作品の発送地」は何に使われますか？', a: 'LIAISON+ の利用申請が承認されると入力する欄です。LIAISON+ で出品するときの発送地の初期値で、出品ごとに変えられます。送料の目安の計算や、発送の手続きの基準になります。実際の発送は、ご自身で手配してください。' },   /* 2026-12-30 組み直し */
  { id: 'PRO-07', cat: 'profile-edit', aud: 'common', grp: 'LIAISON+ をお使いの方', q: '事業者番号(インボイス制度)の登録は必須ですか？', a: 'いいえ、任意です。LIAISON+ の利用申請が承認されると入力する欄で、インボイス制度に登録している場合だけご入力ください。入力した番号は、購入者が受け取る領収書に記載されます。免税事業者などで番号が無いときは、空欄のままでかまいません(領収書には「未登録」と記載されます)。' },   /* 2026-12-30 組み直し */

  /* ─── cat:'insight'（インサイト＝p3-12／p4-12・p60-6/p60-7 FAQ「インサイト」章） ─── */
  /* 4つのまとまり：インサイトについて（共通）／クリエイターページ（ギャラリーページ）のインサイト＝P3-12・P4-12／展覧会のインサイト＝P2-14／作品のインサイト＝P6-12。grpId＝見出しの id（各インサイトのガイドのボタンの着く所）・grpAud＝audience ごとの見出し */
  { id: 'INS-10', cat: 'insight', aud: 'common', grp: 'インサイトについて', grpId: 'insight-about', q: 'インサイトには、どんな種類がありますか？', a: 'インサイトは3種類あります。あなたの{{cg:クリエイターページ|ギャラリーページ}}のインサイトは、ウォッチャーや閲覧数など、あなた全体の数です。展覧会のインサイトは展覧会ごとの数、作品のインサイトは作品ごとの数です。それぞれのページのオーナーメニューの「インサイト」から開けます。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-02', cat: 'insight', aud: 'common', grp: 'インサイトについて', grpId: 'insight-about', q: '集計期間は変えられますか？', a: '閲覧数の推移だけ、「Period」で切り替えられます({{cg:クリエイターページ|ギャラリーページ}}・作品のインサイトは過去7日・30日・90日・全期間、展覧会のインサイトは会期前・会期中・終了後・全期間)。ほかの数は、現在までの累計です。「過去30日」と書いてある数だけは、過去30日の分です。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-08', cat: 'insight', aud: 'common', grp: 'インサイトについて', grpId: 'insight-about', q: '「うちウォッチャー」とは何ですか？', a: 'チェックインや興味あり！をしたときに、あなたをウォッチしていた人の数です。会場に来てくれた人や、興味を寄せてくれた人のうち、どれだけがウォッチャーだったかが分かります。だれがしたかは表示されません。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-03', cat: 'insight', aud: 'common', grp: 'インサイトについて', grpId: 'insight-about', q: 'インサイトの「ヒント」は何ですか？', a: 'そのページの使い方として、次にできることを1つご紹介しています。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-07', cat: 'insight', aud: 'common', grp: 'クリエイターページのインサイト', grpId: 'insight-page', grpAud: { gallery: 'ギャラリーページのインサイト' }, q: 'このインサイトでは、何が分かりますか？', a: 'あなたをウォッチしている人(ウォッチャー)の数と増え方、新しいウォッチャーがどこからウォッチしたか、チェックインや興味あり！のうちウォッチャーがどれだけいたか、会場に来た人(リピーター)、閲覧数、展覧会・記事・作品ごとの数、LIAISON+ の作品の反応が分かります。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-01', cat: 'insight', aud: 'common', grp: 'クリエイターページのインサイト', grpId: 'insight-page', grpAud: { gallery: 'ギャラリーページのインサイト' }, q: '「ページ閲覧数」に含まれるのはどのページですか？', a: 'あなたの{{cg:クリエイターページ|ギャラリーページ}}(展覧会・作品・記事・プロフィールなどのタブを含む)の閲覧数です。あなたの展覧会・記事・作品のページの閲覧数は、「閲覧数」の章に分けて出しています。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-09', cat: 'insight', aud: 'common', grp: 'クリエイターページのインサイト', grpId: 'insight-page', grpAud: { gallery: 'ギャラリーページのインサイト' }, q: '「新しいウォッチャー」は、どう数えていますか？', a: 'ウォッチのボタンが押されたページで数えています。あなたの展覧会・{{cg:クリエイターページ|ギャラリーページ}}・作品や記事のページ(右のカラムのカードなど、そのページの中のボタンも含みます)と、会場でのチェックインです。検索ページや、ほかの方のページのおすすめなどから押されたものは「検索・そのほか」に入ります。展覧会・記事ごとの数は、「展覧会・記事・作品ごとの数」の表で確かめられます。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-04', cat: 'insight', aud: 'common', grp: 'クリエイターページのインサイト', grpId: 'insight-page', grpAud: { gallery: 'ギャラリーページのインサイト' }, q: '「作品販売のうごき」は何を表していますか？', a: '作品のページの閲覧から、興味あり！・購入の申込・取引の完了までを、段階ごとの人数で表しています。LIAISON+ を使っているときに表示されます。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-11', cat: 'insight', aud: 'common', grp: '展覧会のインサイト', grpId: 'insight-exhibition', q: 'このインサイトでは、何が分かりますか？', a: 'その展覧会の興味あり！・チェックイン(うちウォッチャー)・ページ閲覧数、閲覧数の推移(会期前・会期中・終了後)、チェックインの傾向(曜日・チェックインの経路・チェックインしたときの評価)、初めてチェックインした人、新しいウォッチャー、この展覧会の記事と作品への関心が分かります。LIAISON+ の展覧会では、作品の閲覧から購入の申込・取引の完了までの段階も分かります。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-12', cat: 'insight', aud: 'common', grp: '展覧会のインサイト', grpId: 'insight-exhibition', q: '「ほかの出展者・会場」の数は何ですか？', a: 'この展覧会から、あなた以外の出展クリエイターや会場のギャラリーを新しくウォッチした人の数です。だれのウォッチャーになったかは表示されません。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-13', cat: 'insight', aud: 'common', grp: '展覧会のインサイト', grpId: 'insight-exhibition', q: 'チェックインの「会場の QR」と「その他」の違いは何ですか？', a: '「会場の QR」は、会場に置いたチェックインの QR コード(会場フライヤーの QR を含みます)を読み取ってチェックインした人です。「その他」は、展覧会のページからチェックインした人です。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-14', cat: 'insight', aud: 'common', grp: '展覧会のインサイト', grpId: 'insight-exhibition', q: '「初めてチェックインした人」とは何ですか？', a: 'この展覧会のチェックインが、あなたの展覧会への最初のチェックインだった人の割合です。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-15', cat: 'insight', aud: 'common', grp: '作品のインサイト', grpId: 'insight-artwork', q: 'このインサイトでは、何が分かりますか？', a: 'その作品の閲覧数と興味あり！(うちウォッチャー)、閲覧数の推移、出展した展覧会ごとの興味あり！・お問い合わせ・購入申込、作品販売のうごきが分かります。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */
  { id: 'INS-16', cat: 'insight', aud: 'common', grp: '作品のインサイト', grpId: 'insight-artwork', q: '展覧会ごとの興味あり！の合計が、サマリーの数と合わないのはなぜですか？', a: '展覧会ごとの数は、その展覧会の会期中に付いた分だけを数えているためです。サマリーは、これまでのすべての興味あり！の数です。' },   /* 2026-12-30 4つのまとまりに分けた（追174-637） */

  /* ─── cat:'audience-mgmt'（オーディエンス管理＝p3-13／p4-13・p60-6/p60-7 FAQ「オーディエンス管理」章） ─── */
  { id: 'AUD-01', cat: 'audience-mgmt', aud: 'common', grp: 'オーディエンス管理', q: '「ウォッチャー」「チェックイン」の一覧は何を表示していますか？', a: 'あなたをウォッチしているユーザー、あなたの展覧会にチェックインしたユーザーの一覧です。' },
  { id: 'AUD-02', cat: 'audience-mgmt', aud: 'common', grp: 'オーディエンス管理', q: '新しいウォッチ・チェックインの通知はどこで止められますか？', a: 'myページの「通知設定」の「ウォッチ・チェックイン・コメントのお知らせ」で切り替えられます。オフにしてもオーディエンスの一覧はいつでも確認できます。' },
  { id: 'AUD-03', cat: 'audience-mgmt', aud: 'common', grp: 'オーディエンス管理', q: '一覧の並べ替え・絞り込みは何ができますか？', a: 'ウォッチャーは登録日時順、チェックインは展覧会別・日時順などで並べ替え・絞り込みができます。' },
  { id: 'AUD-04', cat: 'audience-mgmt', aud: 'common', grp: 'オーディエンス管理', q: '特定のユーザーのウォッチ・チェックインをこちらから解除できますか？', a: 'いいえ、ウォッチ・チェックインの解除はユーザー本人のみが行えます。' },

  /* ─── cat:'venue-print'（会場に置く印刷物＝P2-6 作品リスト・P2-7 会場フライヤー。p60-6/p60-7「会場に置く印刷物」章・P2-6/P2-7 のガイドの行き先・2026-10-22）─── */
  { id: 'VPR-01', cat: 'venue-print', aud: 'common', grp: '会場に置く印刷物', q: '会場に置く印刷物には何がありますか？', a: '2つあります。会場フライヤーは、来場者にスマホでチェックインしてもらうための A4 の1枚で、受付や壁に置きます。作品リストは、出展作品の題・価格などの一覧で、印刷して配ったり、QR コードを掲示して来場者のスマホで開いてもらったりできます。展覧会のオーナーメニュー「会場に置く印刷物」を選ぶと、会場フライヤーのページが開きます。作品リストは、そのページの上の案内の「作品リスト」から開けます。' },
  { id: 'VPR-02', cat: 'venue-print', aud: 'common', grp: '会場に置く印刷物', q: '来場者がチェックインの QR を読み取ると、何が起きますか？', a: 'スマホで展覧会のページが開き、チェックインの画面が出ます。チェックインした来場者の myページには、この展覧会に来た記録が残ります。あわせてクリエイター・ギャラリーをウォッチしてもらうと、次の展覧会のお知らせが届くようになります。チェックインとウォッチの数は、あなたのインサイトとオーディエンス管理で確認できます。' },
  { id: 'VPR-03', cat: 'venue-print', aud: 'common', grp: '会場に置く印刷物', q: '来場者は個展なびのアカウントが必要ですか？', a: 'チェックインには必要です。アカウントの無い来場者も、QR を読み取ったその場で無料登録できます。フライヤーにもその旨が入っています。' },
  { id: 'VPR-04', cat: 'venue-print', aud: 'common', grp: 'チェックインクーポン', q: 'フライヤーにクーポンの案内が入るのはどんなときですか？', a: '個展なびのキャンペーンでチェックインクーポンを実施していて、あなたの展覧会が対象のときだけです。対象になるのは、会期のあとにも販売期間がある LIAISON+ の展覧会です。チェックインした来場者が受け取り、会期が終わったあと、オンラインでの作品購入に使えます(会期中のご購入には、会場でもオンラインでも使えません)。値引きは個展なびの負担で、あなたの受取金額は変わりません。詳しくは{{perksGuide}}をご覧ください。' },
  { id: 'VPR-05', cat: 'venue-print', aud: 'common', grp: 'チェックインクーポン', q: 'クーポンの案内を入れたくありません。', a: 'LIAISON+ の作品管理の「購入者のためのクーポン」で、展覧会ごとに対象から外せます。変えられるのは会期が始まる前までです(会期が始まると、置いてある印刷物と食い違わないよう、どちらにも変えられません)。外したあとは、フライヤーを印刷し直してください。' },
  { id: 'VPR-06', cat: 'venue-print', aud: 'common', grp: '表示の違い', q: 'LIAISON の展覧会や、オンラインの作品が無い展覧会でも使えますか？', a: 'はい。会場フライヤーは、チェックインの案内だけの形になります(オンラインでの購入やクーポンの案内は、LIAISON+ でオンラインに作品がある展覧会のときだけ入ります)。作品リストは、オンラインに作品がある展覧会で使えます。' },
  { id: 'VPR-07', cat: 'venue-print', aud: 'common', grp: '表示の違い', q: '会期が終わったあとも印刷できますか？', a: 'いいえ。会場に置くためのものなので、会期が終わるとオーナーメニューに「会場に置く印刷物」が出なくなります。' },
  { id: 'VPR-08', cat: 'venue-print', aud: 'common', grp: '印刷', q: 'きれいに印刷するには？', a: '各ページの「印刷する」から、A4・縦で印刷してください。ブラウザの印刷の設定で、余白を「なし」、背景のグラフィックを「オン」にすると、見本どおりに出ます。PDF に保存して、お店で印刷することもできます。' },

  /* ─── cat:'inquiry'（届いた作品へのお問合わせ＝出品者側：p3-20/p4-20/p6-14・p60-6/p60-7「作品へのお問合わせ」章）
         cat:'inquiry-send'（作品へのお問合わせを送る側＝ユーザー：p6-13/p5-16・p60-5「作品へのお問合わせ」章）（2026.09.28） ─── */
  { id: 'INQ-01', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: '問合せはどこから届きますか？', a: '作品ページの「作品について問合せる」から、ログインしているユーザーが送ります(ギャラリーの場合は、LIAISON・LIAISON+ で出品している作品のページから届きます)。届くとメールでお知らせし、オーナーメニューに未返信の件数が表示されます。' },
  { id: 'INQ-02', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: '届いたお問い合わせはどこで確認できますか？', a: 'オーナーメニューの「作品への問合せ」で、すべての作品のお問い合わせをまとめて確認できます。作品ページのオーナーメニュー「この作品への問合せ」では、その作品のお問い合わせだけを確認できます。どちらも未返信のお問い合わせが上に並びます。' },
  { id: 'INQ-03', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: '返信はどうすればよいですか？', a: '一覧の行を開くと、お問い合わせの種類と内容が表示され、その場で返信できます。返信の内容は、送信者にメールでお知らせします。' },
  { id: 'INQ-04', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: '同じ方と何度もやり取りできますか？', a: '1件のお問い合わせに返信できるのは1回です。送信者が続けて質問したいときは、作品ページからあらためてお問い合わせが届きます。これまでのお問い合わせと返信は、一覧でいつでも確認できます。' },
  { id: 'INQ-05', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: '返信しなくてもよいですか？', a: '返信は必須ではありません。返信しない場合は「返信せずに終える」を選ぶと、対応済になります。送信者には通知されません。' },
  { id: 'INQ-06', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: '送信者のメールアドレスはわかりますか？', a: 'いいえ。送信者はニックネームで表示され、メールアドレスや本名はお伝えしていません。あなたのメールアドレスも送信者には伝わりません。やり取りは個展なびの中で行います。' },
  { id: 'INQ-07', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: 'LIAISON+ の作品について、購入の相談は届きますか？', a: 'LIAISON+ で販売中の作品は、購入のご相談をお問い合わせではなく「購入申込」から受け付けます(送信者には購入申込をご案内しています)。お支払い・発送などのやり取りは、取引デスクで行います。' },
  { id: 'INQ-08', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: 'お問い合わせが届いたお知らせのメールは止められますか？', a: 'いいえ。お問い合わせが届いたことを見逃さないよう、このお知らせは止めることができません(myページの「通知設定」の「必ずお届けするメール」)。' },
  { id: 'INQ-09', cat: 'inquiry', aud: 'common', grp: '作品への問合せ', q: '迷惑なお問い合わせが続く場合はどうすればよいですか？', a: '返信する必要はありません。「返信せずに終える」で対応済みにできます。それでも続く場合や、利用規約に反する内容の場合は、{{contact}}から事務局へご相談ください。' },
  { id: 'INQ-S01', cat: 'inquiry-send', aud: 'user', grp: '作品への問合せ', q: '作品について、出品者に問い合わせるには？', a: '作品ページの「作品について問合せる」(または、ページ右上の「…」メニューの「問合せする」)から送れます(ログインが必要です)。お問い合わせは公開されず、作品の出品者(クリエイターまたはギャラリー)とあなただけのやり取りになり、出品者にはニックネームだけが表示されます。返信は1回で、届くとメールでお知らせします(返信の時期は出品者の判断によります)。送ったお問い合わせと返信は、myページの myメニューの「問合せ履歴」で確認できます。作品の購入は、お問い合わせではなく「購入申込をする」からお申込みください。' },   /* 2026-12-28 前の8問（質問の仕方・誰に届く・返信の時期・続けて質問・どこで確認・購入したいとき・メールアドレス・コメントとの違い）を1問に（ユーザー指示） */

  /* ─── cat:'portfolio-mgmt'（ポートフォリオ管理＝p3-14／作品インベントリー＝p4-14・p60-6/p60-7 FAQ「作品の管理」章） ─── */
  { id: 'POR-01', cat: 'portfolio-mgmt', aud: 'common', grp: '作品の管理', q: '「掲載中」「売約済」タブの違いは何ですか？', a: '「掲載中」は現在サイトに表示されている作品、「売約済」はLIAISON+等で購入が成立し非公開・アーカイブされた作品です。' },
  { id: 'POR-02', cat: 'portfolio-mgmt', aud: 'common', grp: '作品の管理', q: '販売中・商談中の作品は削除できますか？', a: '商談中・申込がある作品は削除できません。取り下げたい場合は、先に販売状態を変更するか、担当窓口へご相談ください。' },
  { id: 'POR-03', cat: 'portfolio-mgmt', aud: 'creator', grp: '作品の管理', q: '新規作品はどこから登録しますか？', a: '「新規作品を作成 →」から登録できます。作者は自動的にご自身になります。' },
  { id: 'POR-04', cat: 'portfolio-mgmt', aud: 'gallery', grp: '作品の管理', q: '新規作品を登録するとき、作者に選べないクリエイターがいるのはなぜですか？', a: '作者に指定できるのは、このギャラリーが作成した展覧会(管理者確認済み)に出展クリエイターとしてリンクされているクリエイターのみです。取り扱う作品の真正性を担保するためのルールで、未登録・出展実績のない作家の作品は登録できません。' },
  { id: 'POR-05', cat: 'portfolio-mgmt', aud: 'common', grp: '作品の管理', q: '展覧会への出品設定やLIAISON設定はここで行いますか？', a: 'いいえ。作品そのものの情報(名称・仕様・画像など)はここで管理し、展覧会への出品やLIAISON設定は各展覧会の出品管理から行います。' },
  { id: 'POR-07', cat: 'portfolio-mgmt', aud: 'common', grp: '作品の管理', q: '作品編集画面で作者欄が固定表示になっていて選べないのはなぜですか？', a: '作品の作者は、新規作品の作成に進んだ入口(ポートフォリオ管理／インベントリー管理、または展覧会のLIAISON・LIAISON+出品管理)に応じて自動的に決まり、作品編集画面内では変更できません。作者を変えたい場合は、正しい作者の入口からあらためて新規作成してください。' },
  { id: 'POR-08', cat: 'portfolio-mgmt', aud: 'common', grp: '作品の管理', q: '「クローンで作成」を使うとどうなりますか？', a: '既存の作品の情報(画像・説明・仕様など)を引き継いだ新しい作品として複製されます。作品タイトルとメイン画像は複製後に必ず更新してください(他の項目は元の作品の内容をそのまま引き継ぎます)。複製後は元の作品とは別の作品として扱われ、独立して展覧会への出品やLIAISON設定ができます。' },
  { id: 'POR-09', cat: 'portfolio-mgmt', aud: 'common', grp: '作品の管理', q: '作品に「公開停止」と表示されています。', a: 'ご依頼・ご報告を受けて、事務局が作品の公開を止めている状態です。公開停止のあいだも、作品の編集や削除はできます(購入の申込がある作品・取引が完了した作品は削除できません)。公開に戻すのは事務局です。' },   /* 公開停止の説明（2026.12.19） */
  { id: 'POR-10', cat: 'portfolio-mgmt', aud: 'common', grp: '作品の管理', q: '一覧で、作品の画像が切れて見えます。', a: '一覧のカードでは、画像の中央を正方形に切り抜いて表示しています。作品のページでは、画像の全体を表示します。' },   /* 2026-12-29 カードの画像の比率を固定したため */

  /* ─── cat:'account-profile'／'account-security'／'account-notify'（myページ管理＝p5-11/p5-12/p5-13）
     aud:'user'（ユーザー本人向け・p60-5「よくある質問-ユーザー編」の新設章で描画・2026.08.22新設）。
     LIAISON+取引（購入確定・支払・発送・受取確認）に関するFAQはcat:'liaison-txn' side:'buyer'に既に集約済み
     （p70-11「リエゾン+取引ガイド購入者編」）のため、ここでは重複させずアカウント設定固有の内容のみ扱う。
     p5-14/p5-15/p5-16のガイドリンクはp70-11側の該当章へ直接結線する（p60-5には作らない）。 */
  { id: 'ACC-P05', cat: 'account-profile', aud: 'user', grp: 'プロフィール編集', q: 'プロフィールでは、何を変更できますか？', a: 'myページの myメニューの「プロフィール編集」で、ニックネーム・プロフィール画像・自己紹介を変更できます。どれも myページに表示され、ほかの人にも見えます。' },   /* 2026-12-29 */
  { id: 'ACC-P06', cat: 'account-profile', aud: 'user', grp: 'プロフィール編集', q: 'ニックネームは、どこに表示されますか？', a: 'myページなど、サイトの中であなたの名前として表示されます。ユーザー登録したときは、メールアドレスの @ より前の部分が、そのままニックネームになっています。公開してよいかご確認ください。本名でなくてもかまいません。何度でも変更できます。' },   /* 2026-12-29（最初の値がメールアドレスの一部なので、公開されることに気づけるように） */
  { id: 'ACC-P03', cat: 'account-profile', aud: 'user', grp: 'プロフィール編集', q: 'ログインID(メールアドレス)は変更できますか？', a: 'できます。ログインIDはメールアドレスで、公開されません。プロフィール編集の「ログインID(メールアドレス)」の「変更する」から新しいアドレスを入れると、確認メールが届きます。メールのリンクを開くと変更が完了し、それまでは変更前のアドレスでログインできます。' },   /* 2026-12-29 前の「ユーザーID(URL)はあとから変更できますか？」（ACC-P02）と「メールアドレスはこのページで変更できますか？」を1問に（ユーザーID＝メールアドレス・URL の変更はない） */

  { id: 'ACC-S01', cat: 'account-security', aud: 'user', grp: 'パスワード管理', q: 'パスワードの条件はありますか？', a: '8文字以上でご設定ください。英大文字・小文字・数字・記号を組み合わせると強度が上がります。' },
  { id: 'ACC-S02', cat: 'account-security', aud: 'user', grp: 'パスワード管理', q: 'パスワードを忘れてしまいました。', a: 'ログイン画面の「パスワードをお忘れの方」から、登録しているメールアドレスに再設定用のメールをお送りします。メールのリンクから、新しいパスワードを設定できます。' },
  { id: 'ACC-S03', cat: 'account-security', aud: 'user', grp: 'パスワード管理', q: 'パスワードを変更すると、ほかの端末はログアウトされますか？', a: '安全のため、ほかの端末ではログアウトされることがあります。新しいパスワードで、もう一度ログインしてください。' },

  { id: 'ACC-N01', cat: 'account-notify', aud: 'user', grp: '通知設定', q: '通知メールをすべて停止できますか？', a: 'アカウント・セキュリティ(登録・パスワードやメールアドレスの変更・退会)、LIAISON+の取引の連絡、お問い合わせへの返信、個展なびからのお知らせ(ニュース＝メンテナンス・障害・利用規約の変更など)は、安全な利用と取引に欠かせないため停止できません。リマインダー、ウォッチ新着、個展なびからのおすすめは、myページの myメニューの「通知設定」で、それぞれ止められます。止めても、サイト内のお知らせは届きます。{{for:creator gallery admin|クリエイター・ギャラリー向けのウォッチ・チェックイン・コメントのお知らせとインサイトの月次レポートも、同じページで止められます。}}' },
  { id: 'ACC-N02', cat: 'account-notify', aud: 'user', grp: '通知設定', q: '設定はすぐに反映されますか？', a: 'はい。項目ごとのスイッチで「受け取る」「受け取らない」を切り替えると、その時点で保存されます。' },
  { id: 'ACC-N03', cat: 'account-notify', aud: 'user', grp: '通知設定', q: '取引の連絡メールはオフにできますか？', a: 'いいえ。LIAISON+の取引の連絡(購入確定・お支払い・発送・受取確認・取引完了・キャンセルなど)は、相手のいる取引で期限を過ぎないようにするため、すべて停止できません。取引の状況はいつでも取引ワークスペースでもご確認いただけます。' },
  { id: 'ACC-N04', cat: 'account-notify', aud: 'user', grp: '通知設定', q: 'スマホにプッシュ通知を受け取れますか？', a: 'はい。プッシュ通知で届くのは、LIAISON+ の取引で、あなたの対応が必要になったときの知らせです(そのほかのお知らせはメールとサイト内のお知らせで届きます)。設定は端末ごとで、iPhone では、先に個展なびをホーム画面に追加してください。{{pushGuide}}は「スマホで使う」のページにあります。' },
  { id: 'ACC-R00', cat: 'account-review', aud: 'user', grp: 'レビュー', q: 'チェックインとは何ですか？', a: '訪れた展覧会を記録する機能です。展覧会のページの「チェックイン」や、会場のフライヤーの QR から、訪れた日を残せます。あわせて、評価・レビュー・写真1枚も残せます(どれも任意です)。記録は myページのチェックインの一覧に年ごとにまとまり、myカレンダーにも並びます。' },   /* 2026-12-28 レビューはチェックインのついでに残すもの＝チェックインを先に（ユーザー指摘） */
  { id: 'ACC-R01', cat: 'account-review', aud: 'user', grp: 'レビュー', q: '書いたレビューを直せますか？', a: 'はい。レビューのページの「レビューを編集」から、チェックイン日・評価・本文・写真を直せます。直した内容は、保存するとすぐに公開のページに反映されます。' },
  { id: 'ACC-R02', cat: 'account-review', aud: 'user', grp: 'レビュー', q: 'レビューを取り消したいときは？', a: 'レビューの本文を空欄にして保存することはできません。取り消すときは、myページのチェックインの一覧から、そのチェックインのレビューを削除してください。' },
  { id: 'ACC-R03', cat: 'account-review', aud: 'user', grp: 'レビュー', q: 'レビューに書いてはいけないことは？', a: 'クリエイター・ギャラリーや来場者を傷つける内容、個人を特定できる情報、展覧会と関係のない内容(宣伝など)は、お控えください。規約に反するレビューは、事務局が非公開にすることがあります。詳しくは「掲載内容に関する対応方針」をご覧ください。' },
  { id: 'ACC-R04', cat: 'account-review', aud: 'user', grp: 'レビュー', q: 'レビューに「公開停止」と表示されています。', a: 'ご依頼・ご報告を受けて、事務局がレビューの公開を止めている状態です。公開停止のあいだも、レビューの編集や削除はできます。公開に戻すのは事務局です。' },   /* 公開停止の説明（2026.12.19） */
  { id: 'ACC-W01', cat: 'account-withdraw', aud: 'user', grp: '退会', q: '退会すると、何が消えますか？', a: 'プロフィール・アカウントの情報、ウォッチ・興味あり！・チェックインの記録、コレクションルームの内容が削除され、元に戻せません。取引が完了した記録は、法令に基づき一定の期間保持します。' },
  { id: 'ACC-W02', cat: 'account-withdraw', aud: 'user', roles: 'creator gallery admin', grp: '退会', q: 'クリエイター・ギャラリー機能を使っていても退会できますか？', a: 'はい。退会しても、クリエイター・ギャラリーのページと、登録した展覧会はサイトに残ります。登録した記事・作品は非公開になり、退会のあとは編集・削除はできなくなります。' },
  { id: 'ACC-W03', cat: 'account-withdraw', aud: 'user', grp: '退会', q: '退会できないのはどんなときですか？', a: '未完了の取引(発送待ち・受取確認待ちなど)があるとき、開催予定・開催中の LIAISON+ の展覧会があるとき、LIAISON+ の最後の取引が終わってから2週間が過ぎていないときは、退会できません。退会のページに理由が表示されます。' },
  { id: 'ACC-W04', cat: 'account-withdraw', aud: 'user', grp: '退会', q: 'メールが多いので退会したいのですが？', a: 'メールは、退会しなくても myページの「通知設定」で止められます。' },

  /* ─── cat:'creator-apply'（クリエイター機能申込＝p11-2）／cat:'gallery-apply'（ギャラリー機能申込＝p11-3）───
     どちらも申込ページ下部にアコーディオンFAQとして描画（KTN.renderQA '#p112Faq' / '#p113Faq' guide）。
     KTN.renderQA は KTN.QA.filter() でカテゴリ抽出するため配列順＝表示順（定義位置を動かすだけで並びが変わる）。
     2026.07.26 全体を「①申込のプリミティブな条件（対象・無料・基本ルール）→②運用の詳細・エッジケース→③ここで解決しない場合（必ず最後）」の3層に並べ替え。
     creator-apply と gallery-apply で共有するQ&A（CAP-02/08/09/10/11/12/13）はcat配列で共通化＝物理位置は両カテゴリに影響する。
     CAP-06（代理申込）・CAP-05（本名・住所の公開有無）は2026-07-26 gallery-apply から除外（ギャラリーには不要／ご担当者は本人確認を要さないため）。
     GAP-03（法人名の要否）は2026-07-26 廃止しGAP-02へ統合。GAP-02はさらに同日「スペースを持たないギャラリスト」向け質問に差し替え。 */
  { id: 'CAP-11', cat: ['creator-apply', 'gallery-apply'], aud: 'common', grp: 'よくあるご質問', q: '個展以外の展覧会も掲載できますか？', a: 'はい、掲載できます。「個展なび」という名称ですが、個展のほか、グループ展・二人展・企画展、アートフェアなど、さまざまな展覧会を掲載いただけます。' },
  { id: 'CAP-01', cat: 'creator-apply', aud: 'common', grp: 'よくあるご質問', q: 'クリエイター機能の利用は無料ですか？', a: 'はい、無料です。クリエイターページの作成、展覧会・作品・記事の掲載まで、費用は一切かかりません。' },
  { id: 'CAP-03', cat: 'creator-apply', aud: 'common', grp: 'よくあるご質問', q: '企業・団体・展覧会名で申し込めますか？', a: 'いいえ。クリエイター機能は、クリエイター(個人・ユニット)のための機能です。企業・団体・展覧会名ではお申込みいただけません。活動されている個人名かユニット名でお申込みください。' },
  { id: 'CAP-04', cat: 'creator-apply', aud: 'common', grp: 'よくあるご質問', q: 'クリエイター名は本名でないといけませんか？', a: 'いいえ。本名でも活動名でも構いません。ただし個人名かユニット名でご登録ください(企業・団体・展覧会名は登録できません)。' },
  { id: 'GAP-00', cat: 'gallery-apply', aud: 'common', grp: 'よくあるご質問', q: 'ギャラリーではなく美術館や展示スペースですが申し込めますか？', a: 'はい、お申込みいただけます。個展なびでの「ギャラリー」は、貸し画廊・企画ギャラリーに限らず、美術館・展示スペースなど、展覧会を主催する会場全般を指す総称です。名称にとらわれず、ぜひお申込みください。' },
  { id: 'GAP-01', cat: 'gallery-apply', aud: 'common', grp: 'よくあるご質問', q: 'ギャラリー機能の利用は無料ですか？', a: 'はい、無料です。ギャラリーページの作成、展覧会・記事の掲載まで、費用は一切かかりません。' },
  { id: 'GAP-02', cat: 'gallery-apply', aud: 'common', grp: 'よくあるご質問', q: 'スペースを持たないギャラリストですが、申し込めますか？', a: 'はい、お申込みいただけます。ただし個展なびのギャラリーページには、ギャラリー情報として住所・地図が表示される仕様のため、スペースをお持ちでない場合も、ご登録いただく住所が公開されることをあらかじめご了承ください。なお、展覧会を掲載する際は、展覧会情報の登録画面に会場情報を別途ご入力いただけるため、ギャラリーの登録住所とは異なる会場で開催する展覧会も掲載できます。' },
  { id: 'CAP-05', cat: 'creator-apply', aud: 'common', grp: 'よくあるご質問', q: '本名・住所などの本人確認情報は公開されますか？', a: '公開されません。ご本人の確認・ご連絡、掲載情報の内容確認が必要となった場合、および将来 LIAISON+(作品販売)の利用申請時の本人確認にのみ使用します。' },
  { id: 'CAP-06', cat: 'creator-apply', aud: 'common', grp: 'よくあるご質問', q: '本人に代わって申し込めますか？(代理申込)', a: 'できます。「申込者について」で「代理人」を選び、代理人の氏名・本人との関係をご入力ください。クリエイター情報は、登録されるご本人のものをご入力ください。' },
  { id: 'CAP-07', cat: ['creator-apply', 'gallery-apply'], aud: 'common', grp: 'よくあるご質問', q: '作品の展示・販売(LIAISON／LIAISON+)はすぐ使えますか？', a: 'LIAISON(無料のオンライン展示)は、クリエイター機能・ギャラリー機能のご利用開始後、利用申請なしでそのままお使いいただけます。販売もできる LIAISON+ は、別途利用申請が必要です。' },   /* 2026-12-28 GAP-06 と同じ問いだったので共通の1問に */
  { id: 'GAP-04', cat: 'gallery-apply', aud: 'common', grp: 'よくあるご質問', q: '複数のギャラリースペースを運営しています。それぞれ掲載できますか？', a: 'はい、できます。ギャラリーページは1スペースにつき1ページとなります。複数のギャラリースペースを運営されている場合は、スペースごとに別のメールアドレスでユーザー登録のうえ、それぞれお申込みください。' },
  { id: 'GAP-05', cat: 'gallery-apply', aud: 'common', grp: 'よくあるご質問', q: '誰を「ご担当者」として登録すればよいですか？', a: 'ギャラリーページの管理・展覧会の掲載を担当し、掲載内容について個展なびからの連絡・確認に対応いただける方をご担当者としてご登録ください。' },
  { id: 'GAP-08', cat: 'gallery-apply', aud: 'common', grp: 'よくあるご質問', q: 'ご担当者のお名前や電話番号は公開されますか？', a: '公開されません。ギャラリーページ・展覧会の情報についてご連絡するときの窓口として使います。見られるのは、ご担当者と個展なび事務局だけです。' },   /* 2026-12-30 PRO-03G から移した（クリエイターの本人確認情報は CAP-05） */
  { id: 'GAP-07', cat: 'gallery-apply', aud: 'common', grp: 'よくあるご質問', q: 'ギャラリーに代わって申し込めますか？(代理申込)', a: 'ギャラリーのオーナー・運営者・スタッフの方のほか、ギャラリーから正式に広報を依頼された方(広報の委託先など)が、ギャラリーに代わってお申し込みいただけます。「ギャラリーとのご関係」で最も近いものを選んでください。ギャラリーの関係者ではない方(ギャラリーを借りて展覧会を開くクリエイターの方など)は、お申し込みいただけません。展覧会を開くクリエイターの方は、クリエイター機能をお申込みください。' },   /* 2026-12-28 ギャラリーの代理申込（クリエイターの CAP-06 とは別・ギャラリーの関係者ではない人が申し込んでくることがあるため） */
  { id: 'CAP-12', cat: ['creator-apply', 'gallery-apply'], aud: 'common', grp: 'よくあるご質問', q: '自分の展覧会情報をもとに、すでにクリエイター・ギャラリーページができているようです。このページを引き継ぐことはできますか？', a: 'はい、引き継げます。個展なびでは、他の方が投稿された展覧会情報をもとに、事務局があらかじめクリエイター・ギャラリーのページを作成している場合があります(この時点ではまだオーナーは設定されていません)。この機能にお申込みいただく際、心当たりのあるページがあれば「既存の掲載ページ」欄にURLや名称をご記入ください。事務局で確認のうえ、そのページのオーナーをご本人に切り替え、これまでの展覧会情報を引き継ぎます。ご記入がなくても事務局が名寄せして引き継げる場合があり、その結果は設定完了メールでお知らせします。なお、お申込みの内容を事務局で確認のうえ、ページを引き継げるかどうかを判断します。すでに別の方が管理しているページの場合など、ご希望に沿えないことがあります。' },
  { id: 'CAP-13', cat: ['creator-apply', 'gallery-apply'], aud: 'common', grp: 'よくあるご質問', q: '以前この機能を申し込んだのですが、ログイン方法が分からなくなりました。', a: 'クリエイター・ギャラリー機能は、お申込み時のユーザーアカウントに紐づいています。もう一度お申込みいただく必要はありません。ログイン方法が分からない場合は、ログイン画面の「パスワードをお忘れの方」から、ご登録のメールアドレスでパスワードを再設定してログインしてください。ログインすると、これまでのクリエイター・ギャラリーページや機能をそのままご利用いただけます。ご登録のメールアドレスもご不明な場合は、お手数ですが{{contact}}より事務局までご連絡ください。' },
  { id: 'CAP-02', cat: ['creator-apply', 'gallery-apply'], aud: 'common', grp: 'よくあるご質問', q: '申し込んでから、いつ使えるようになりますか？', a: 'お申込み後、個展なび事務局が申込内容を確認し、設定作業を行います。少々お時間をいただき、設定が完了しましたら設定完了メールでお知らせします。確認にかかる日数はお約束していないため、お早めのお申込みをおすすめします。' },
  { id: 'CAP-10', cat: ['creator-apply', 'gallery-apply', 'watch'], aud: 'common', grp: 'よくあるご質問', q: '「ウォッチ」とは何ですか？', a: '気になるクリエイター・ギャラリーをウォッチしておくと、新しい展覧会や記事が公開されたときに、お知らせで届きます(メールも選べます)。その展覧会は、あなたの myカレンダーにも自動で並びます。フォローのような機能です。' },
  { id: 'CAP-08', cat: ['creator-apply', 'gallery-apply'], aud: 'common', grp: 'よくあるご質問', q: 'ギャラリー機能を使っていますが、クリエイター機能も使えますか？', a: 'クリエイター機能とギャラリー機能は、いずれか一方のご利用となります。両方を同時にご利用いただくことはできません。ご不明な場合は{{contact}}よりご連絡ください。' },
  { id: 'CAP-09', cat: ['creator-apply', 'gallery-apply'], aud: 'common', grp: 'よくあるご質問', q: 'ここで解決しない場合は？', a: 'ここで解決しない場合は、{{contact}}よりご連絡ください。' },

  /* ─── cat:'liaison'（リエゾン/リエゾン+ サービス全般＝p70-1/p70-2 ハブ）───
     出典＝p70-1「よくある質問」5問。aud=common（全ロール向けサービス案内）。 */
  { id: 'LIA-01', cat: 'liaison', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'LIAISON は本当に無料ですか', a: 'はい、ご利用に費用は一切かかりません。出展料・月会費・登録料、すべて無料です。' },
  { id: 'LIA-02', cat: 'liaison', aud: 'common', grp: 'LIAISON / LIAISON+', q: '会期の途中から公開することはできますか', a: 'できます。「公開する」を実行したタイミングから展示が始まります。ただし LIAISON は展覧会と連動する性質のため、会期初日からの公開を推奨いたします。' },
  { id: 'LIA-03', cat: 'liaison', aud: 'common', grp: 'LIAISON / LIAISON+', q: '作品画像はどんなサイズが適していますか', a: '長辺2,000px以上、JPEG(品質80以上)またはPNG形式、ファイルサイズ10MB以下を推奨します。アップロード後は自動的に長辺1,200pxにリサイズされ、ウォーターマークが付与されます。' },
  { id: 'LIA-04', cat: 'liaison', aud: 'common', grp: 'LIAISON / LIAISON+', q: '画像の著作権はどうなりますか', a: '著作権はクリエイターに帰属します。個展なびは展示目的での利用のみ行います。アップロード時の自動ウォーターマーク付与と長辺1,200pxへのリサイズにより、二次利用への対策を行っています。' },
  { id: 'LIA-05', cat: 'liaison', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'あとから LIAISON+(販売あり)に切り替えられますか', a: 'できます。LIAISON+ の利用申請が承認されると、展覧会編集画面で切り替えができます。すでに公開中の作品は一度非公開にしてから、販売情報(価格・送料設定)をご入力ください。' },
  /* P70「リエゾンとは」のよくある質問（2026-12-03 にページの直書きから Q&A のデータへ・文は今のまま） */
  { id: 'LIA-06', cat: 'liaison-about', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'LIAISON と LIAISON+ は同時に使えますか', a: '展覧会ごとにいずれかを選べます。複数の展覧会を持つ方が、ある展覧会は LIAISON、別の展覧会は LIAISON+ で運用することもできます。' },
  { id: 'LIA-07', cat: 'liaison-about', aud: 'common', grp: 'LIAISON / LIAISON+', q: '料金は本当に無料ですか', a: 'LIAISON は完全に無料です。LIAISON+ も出展そのものは無料で、販売が成立した時のみサービス利用料({{rate}}・作品代金と送料・梱包費の合計に対して)が発生します。月会費や登録料はいただいておりません。' },
  { id: 'LIA-08', cat: 'liaison-about', aud: 'common', grp: 'LIAISON / LIAISON+', q: '個展なびのアカウントがあれば、すぐに出展できますか', a: 'アカウントに加えて、クリエイター機能またはギャラリー機能のお申込みが必要です。LIAISON+ のご利用には、さらに LIAISON+ 機能の利用申請を行っていただきます。' },
  { id: 'LIA-09', cat: 'liaison-about', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'ギャラリーが作品を出展するのに事前の申請は必要ですか', a: 'クリエイターと同じ流れで、追加の申請は不要です。展覧会を登録すると個展なびが内容を確認し、出展クリエイターのページをリンク付けして公開します。公開後、その展覧会の出展クリエイターの作品を出品できます。クリエイター機能を使っているクリエイターの作品を出品すると、そのクリエイターへ通知が送られます。' },
  { id: 'LIA-10', cat: 'liaison-about', aud: 'common', grp: 'LIAISON / LIAISON+', q: 'スマートフォンからでも利用できますか', a: 'はい。個展なびはスマートフォン・タブレット・PCすべてに最適化されています。出展者の方は会場でのリアルタイム操作が必要な場面もあるため、スマートフォンでのご利用を推奨しています。' },
  /* ウォッチ（P60-5・2026-12-03） */
  /* 興味あり！と myカレンダー（P60-5・2026-12-28 ユーザー指示＝ウォッチ・興味あり！・チェックインが個展なびのユーザーの機能の特徴） */
  { id: 'INT-01', cat: 'interest', aud: 'user', grp: '興味あり！', q: '「興味あり！」とは何ですか？', a: '行きたい展覧会に付けておく印です。付けた展覧会は myページの「興味あり！」にまとまり、myカレンダーにも会期に合わせて自動で並びます。「今日から開催」「もうすぐ終了」のときには、お知らせで届きます。' },
  { id: 'INT-02', cat: 'interest', aud: 'user', grp: '興味あり！', q: '興味あり！を付けた展覧会は、どこで見られますか？', a: 'myページの「興味あり！」で見られます。' },
  { id: 'INT-03', cat: 'interest', aud: 'user', grp: '興味あり！', q: '興味あり！を取り消すには？', a: '展覧会のページで、もう一度「興味あり！」のボタンを押すと取り消せます。' },
  { id: 'MYP-01', cat: 'mypage', aud: 'user', grp: 'myページ', q: 'myページには、何がありますか？', a: '次のページがあります。「カレンダー」＝ウォッチ・興味あり！・チェックインした展覧会が、会期に合わせて並ぶ myカレンダー。「ウォッチ」＝ウォッチしているクリエイター・ギャラリー。「チェックイン」＝訪れた展覧会の記録(年ごと)。「興味あり！」＝興味あり！を付けた展覧会。「コレクションルーム」＝LIAISON+ で購入した作品。' },
  { id: 'MYC-01', cat: 'mypage', aud: 'user', grp: 'myページ', q: '「myカレンダー」とは何ですか？', a: 'ウォッチ・興味あり！・チェックインした展覧会が、会期に合わせて自動で並ぶ、あなただけの展覧会カレンダーです。myページの「カレンダー」で見られ、日付を選ぶと、その日に開いている展覧会が分かります。' },
  { id: 'ACC-P01', cat: 'mypage', aud: 'user', grp: 'myページ', q: 'myページは、ほかの人にも見えますか？', a: 'はい。myページは公開されていて、ほかのユーザーやゲストも見られます。表示されるのは、ニックネーム・プロフィール画像・自己紹介と、ウォッチ・興味あり！・チェックイン(レビュー)の一覧です。メールアドレスなどの登録の情報は表示されません。コレクションルームは、公開にしたときだけ表示されます。' },   /* 2026-12-28 書き直し（前は「公開myページにはどの情報が表示されますか？」＝居住地・姓名は今の P5-11 に無い・活動の一覧が抜けていた） */
  { id: 'WAT-01', cat: 'watch', aud: 'user', grp: 'ウォッチ', q: 'ウォッチしているクリエイター・ギャラリーは、どこで見られますか？', a: 'myページの「ウォッチリスト」で見られます。' },   /* 2026-12-28 WAT-02（やめ方）の答えの中から独立させた（ユーザー指摘） */
  { id: 'WAT-02', cat: 'watch', aud: 'user', grp: 'ウォッチ', q: 'ウォッチをやめるには？', a: 'クリエイター・ギャラリーのページで、もう一度「ウォッチ」のボタンを押すとやめられます。' },

  /* ─── cat:'liaisonplus-apply'（リエゾンプラス機能申込＝p11-4）───
     申込ページ（p11-4）下部にアコーディオンFAQとして描画（KTN.renderQA '#p114Faq' guide）。
     すでにクリエイター／ギャラリー機能を持つ人が「販売あり」の追加機能を申し込む前提。
     「なぜ本人確認・口座が必要か」「リエゾンとの違い」「会場優先・キャンセル・サービス利用料・振込」を本文（About ゾーン）と整合。 */
  { id: 'LAP-09', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'LIAISON+ を使うには、先にクリエイター／ギャラリー機能が必要ですか？', a: 'はい。LIAISON+ は、すでにクリエイターまたはギャラリー機能をご利用中の方向けの追加機能です。まだ機能をお持ちでない場合は、先にクリエイター機能またはギャラリー機能をお申込みください。' },
  { id: 'LAP-02', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'LIAISON と LIAISON+ は何が違いますか？', a: 'LIAISON は、会期中の展覧会と連動して出品作品を「オンラインで展示」できる機能です。LIAISON+ は、その展示に加えて「作品の販売」までを行える機能です。販売＝実際に金銭のやり取りが発生するため、LIAISON+ のご利用には利用申請(このフォーム)と、本人確認・振込先口座のご登録が必要になります。' },
  { id: 'LAP-01', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'LIAISON+ の利用は有料ですか？', a: 'オンライン展示の掲載は無料です。費用がかかるのは作品が売れたとき(取引成立時)のサービス利用料のみで、初期費用・月額費用はありません。サービス利用料は作品代金・送料・梱包費の合計(税込)に対して計算され、決済にかかる手数料もこの中に含まれます(別途負担はありません)。料率は{{rate}}です。' },
  { id: 'LAP-08', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'サービス利用料はどのように計算され、売上はどのように精算されますか？', a: 'サービス利用料の料率は{{rate}}で、作品代金・送料・梱包費の合計(税込)に対して計算します(決済にかかる手数料もこの中に含まれるため、別途のご負担はありません)。売上は、取引完了後、サービス利用料を差し引いた金額を、あらかじめ定められた振込日にご登録の口座へお振込します(振込手数料は利用者のご負担)。振込日や下限額などの詳しい精算のしくみは、承認後にご案内する精算設定ページでご確認・設定いただけます。' },
  { id: 'LAP-03', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'なぜ本人確認情報や口座情報が必要なのですか？', a: 'LIAISON+ は作品の売買が発生する販売サービスのためです。(1)なりすましの防止・出品作品の真正性の確認、また特定商取引法に基づき、購入者から請求があった場合に氏名・住所・電話番号をお伝えできるようにしておくため、個展なび独自の本人確認をお願いしています(常時公開されるわけではありません)。これは決済パートナーであるStripe社が行う確認とは別の手続きです。(2)売れた作品の売上をお振込するため、振込先口座が必要です。口座情報そのものは個展なびではお預かりせず、決済パートナーであるStripe社の画面で直接ご登録いただきます。' },
  { id: 'LAP-12', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'Stripeという名前が出てきました。個展なびとは別のサービスですか？', a: 'Stripe(ストライプ)は、世界中の多くのオンラインサービスで使われている決済インフラの会社で、個展なびとは別の会社です。個展なびは売上のお振込処理をStripe社に委託しており、振込先口座の登録・変更のみStripe社の画面で行っていただきます。それ以外の通常のご利用(お申込み・精算設定・登録口座の確認など)はすべて個展なびの画面内で完結するため、Stripeのダッシュボードへ日常的にログインいただく必要はありません。' },
  { id: 'LAP-13', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'Stripeと契約する必要はありますか？直接連絡が来ることはありますか？', a: 'はい。個展なびの審査を通過したあと、Stripe 社の画面で決済代行の契約をし、振込先口座・本人情報・本人確認書類を入力していただきます(個展なびを通さず、Stripe 社の画面に直接入力します)。個展なびの申込とは別の確認なので、あらためて入力が必要です。入力が終わると個展なびの画面に戻り、ふだんの利用はすべて個展なびの画面で完結します。Stripe 社の審査によっては、Stripe 社から追加の書類の提出などの連絡が届くことがあります。' },
  { id: 'LAP-04', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: '申し込んでから、いつ使えるようになりますか？', a: 'お申込み後、個展なび事務局にて審査を行います。通常3〜5営業日以内に審査結果をメールでご連絡します。承認されると、展覧会の編集で LIAISON+ を選べるようになり、展覧会のオーナーメニューの「LIAISON+ 展示設定・作品管理」から出品設定を行えます。' },
  { id: 'LAP-06', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: '会場で作品が売れた場合はどうなりますか？', a: 'LIAISON+ は会場での販売を優先する「会場優先型」です。会期中に会場で作品が売れたときは、出品者が「会場売約済」に設定します(システムが自動で判定するのではなく、会場の販売状況に合わせて出品者が操作します)。設定すると、オンラインの申込者へ自動でキャンセル通知が送られます(サービス利用料は発生しません)。なお、オンラインの販売期間は会期に合わせて柔軟に設定でき(最大で会期終了後2週間まで)、この販売期間中に購入申込を受け付けます。申し込まれた作品は、会場での販売状況に合わせて申込順に取引を進めます。' },
  { id: 'LAP-10', cat: 'liaisonplus-apply', aud: 'gallery', grp: 'よくあるご質問', q: 'ギャラリーとして、所属クリエイターの作品を出品できますか？', a: '出品できるのは、個展なびで確認・公開された展覧会の出展クリエイターの作品に限られます。作品の真正性についてはギャラリーが責任を負います。売上はギャラリーの登録口座へお振込します。' },
  { id: 'LAP-14', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: '購入者への領収書は個展なびが発行するのですか？', a: 'いいえ。作品が売れた際に購入者へ交付される領収書は、個展なびのシステムが、出品者(あなた)がご登録の氏名または屋号・登録番号(インボイス制度の適格請求書発行事業者登録番号)をもとに、出品者ご本人の名義で作成・発行します。個展なび自身の名称や登録番号が記載されることはありません。登録番号は任意項目のため未登録でも構いませんが、その場合の領収書は税務上の適格請求書(インボイス)には該当しない旨が購入者にも案内されます。登録番号をお持ちの場合は、基本情報編集ページからいつでも登録・変更できます。' },
  { id: 'LAP-15', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: '購入の申込などの知らせを、スマホで受け取れますか？', a: 'はい。LIAISON+ を使い始めると、購入の申込・支払いなど、あなたの対応が必要になったときに、スマホにプッシュ通知でお知らせできます。会期中は早めの対応が要る場面があるので、オンにしておくことをおすすめします。iPhone では、先に個展なびをホーム画面に追加してください。{{pushGuide}}は「スマホで使う」のページにあります。' },
  { id: 'LAP-16', cat: 'liaisonplus-apply', aud: 'creator', grp: 'よくあるご質問', q: 'ユニットで活動しています。LIAISON+ の利用を申請できますか？', a: 'はい。本人確認と売上の振込先は、ユニットの代表者の方1人の情報で行います。クリエイター基本情報の本名・生年月日などには、代表者の方の情報をご登録ください。' },
  { id: 'LAP-11', cat: 'liaisonplus-apply', aud: 'common', grp: 'よくあるご質問', q: 'ここで解決しない場合は？', a: 'ここで解決しない場合は、{{contact}}よりご連絡ください。' },

  /* ─── cat:'liaisonplus-listing'（LIAISON+展示・販売設定＝p2-12-1）───
     個別の出品（価格・梱包費・会場優先・購入確定後キャンセル）に関する理解確認。
     従来はp11-4申込フォームの同意チェックボックスだったが、包括的な申込段階より実際に出品操作を行う
     このページの方が理解を得やすいとの判断で移設（2026.07.28）。QA形式＝毎回のチェック必須にはしない。 */
  { id: 'LPL-01', cat: 'liaisonplus-listing', aud: 'common', grp: '出品にあたって', q: '販売価格や梱包費・送料は、あとから変更できますか？', a: '販売価格・梱包費・送料は出品者が設定・負担するもので、購入確定後は変更できません(申込者がいる作品は価格欄自体がロックされます)。出品前に金額をよくご確認のうえ登録してください。' },
  { id: 'LPL-02', cat: 'liaisonplus-listing', aud: 'common', grp: '出品にあたって', q: '会場で作品が売れた場合はどうすればいいですか？', a: 'このサービスは会場での販売を優先する「会場優先型」です。会期中に会場で作品が売れたときは、この画面(申込者がいる場合はLIAISON+コンソール)から「会場売約済」に変更してください。オンラインの申込者へは自動でキャンセル通知が送られます(サービス利用料は発生しません)。' },
  { id: 'LPL-04', cat: 'liaisonplus-listing', aud: 'common', grp: '出品にあたって', q: '購入の申込などの知らせを、スマホで受け取れますか？', a: 'はい。購入の申込・支払いなど、あなたの対応が必要になったときに、スマホにプッシュ通知でお知らせできます。会期中は、会場で作品が売れたときの「会場売約済」など、早めの対応が要る場面があるので、オンにしておくことをおすすめします。iPhone では、先に個展なびをホーム画面に追加してください。{{pushGuide}}は「スマホで使う」のページにあります。' },
  { id: 'LPL-03', cat: 'liaisonplus-listing', aud: 'common', grp: '出品にあたって', q: '購入確定後、出品者からキャンセルできますか？', a: '原則としてキャンセルには応じられません。購入が確定する前であれば「会場売約済」「出品取消」で対応できますが、購入確定後は取引が完了するまでキャンセルできません。やむを得ない事情がある場合はサポートへご連絡ください。' },

  /* ─── cat:'liaison-txn' / side:'seller'（出品者の取引＝creator/gallery 共通）───
     取引デスク（p3-16/p4-16）・LIAISON+コンソール（p3-15/p4-15）・出品者ハブ（p70-12）が共通で描画する統合セット。
     旧 ctx（desk/console）分割は廃止＝取引デスクとコンソールで重複していたQ（申込対応・会場売約済・発送・キャンセル 等）を1問へ統合した（2026.07.13）。
     phase＝取引デスクの現状態連動（new/paid・省略＝常時表示）。コンソール／ハブは phase を無視して全問表示する。 */
  { id: 'TXN-S01', cat: 'liaison-txn', side: 'seller', aud: 'common', phase: ['new'], grp: '出品者の取引', q: '申込が来たら最初に何をすればいいですか？', a: 'コンソールの「取引中」タブに「購入確定待ち」として表示されます。取引デスクへ進み、まず会場でその作品がまだ販売されていないことを確認してください。会場で売れている場合はLIAISON+コンソールで「会場売約済」に変更してください(申込者全員に自動でキャンセル通知が送られます)。会場で売れていなければ申込内容を確認し、送料・梱包費・支払期限を設定して「購入を確定」してください。複数の申込がある場合は申込順に処理されます。' },
  { id: 'TXN-S02', cat: 'liaison-txn', side: 'seller', aud: 'common', phase: ['new'], grp: '出品者の取引', q: '会場で作品が売れてしまった場合は？(「会場売約済」ボタンの使い方)', a: 'まだ申込が入っていない場合は、展覧会の「LIAISON+ 展示設定・作品管理」画面で販売状態を「売約済」に変更してください。すでに申込が入っている場合は、LIAISON+コンソールの「会場売約済」ボタンを使います(会期中に会場で作品が実際に売れたときの操作です)。ボタンを押すと作品が「売約済」に変更され、申込者全員に自動でキャンセル通知が送られます。この操作は取り消せません。' },
  { id: 'TXN-S03', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '「会場売約済」と「出品取消」の違いは何ですか？', a: '「会場売約済」は会場での販売を理由に作品を売約済にします(作品の状態が「売約済」に変更されます)。「出品取消」はLIAISON+からの出品自体を取り下げます(作品の状態は変更されません)。どちらも申込者へ自動でキャンセル通知が送られ、いずれも取消できません。' },
  { id: 'TXN-S04', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '取引をキャンセルできますか？', a: '申込が入った後も、特定の申込だけをキャンセルすることはできません。会場で作品が売れた場合は「会場売約済」に、やむを得ない事情で販売を続けられない場合は「出品取消」で対応できますが、いずれも購入を確定する前に限られます(その作品への申込はすべて取り消されます)。いったん購入を確定したあとは、取引が完了するまで、「会場売約済」「出品取消」を含め出品者側から取引をキャンセルすることはできません。' },
  { id: 'TXN-S05', cat: 'liaison-txn', side: 'seller', aud: 'common', phase: ['new'], grp: '出品者の取引', q: '送料の設定の仕方は？', a: '購入者の郵便番号(都道府県)を参考に、実際の発送コストを入力してください。梱包費を購入者に求める場合は梱包費欄に入力します(出品者負担の場合は空欄のままで構いません)。送料・梱包費とも確定後は変更できませんので、慎重に入力してください。' },
  { id: 'TXN-S06', cat: 'liaison-txn', side: 'seller', aud: 'common', phase: ['paid'], grp: '出品者の取引', q: '発送方法はどれを選べばいいですか？', a: '小〜中型の作品はヤマト宅急便・佐川急便・ゆうパックが一般的です。大型の額装作品や割れ物はヤマト「らくらく家財宅急便」が梱包・取扱いの面で適しています。「送料を確認」ボタンで各社の送料目安を確認できます。' },
  { id: 'TXN-S07', cat: 'liaison-txn', side: 'seller', aud: 'common', phase: ['paid'], grp: '出品者の取引', q: '「発送待ち」になりました。作品の発送はいつ、どうすればいいですか？', a: '「発送待ち」は購入者の支払いが完了した状態です。支払い完了通知が届いたら、できるだけ早めに作品を梱包・発送してください。ただし、会期中で展示している作品は、会期が終了してからの発送で問題ありません。発送の際は「配送先情報」に表示された住所へ送り、取引デスクで発送方法と追跡番号を入力して「発送完了を通知する」を押すと、購入者に発送通知が届きます。' },
  { id: 'TXN-S08', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '販売期間が終了したのに、まだ「取引中」に表示されています。', a: '未処理の申込がある場合は、販売期間終了後も「取引中」タブに表示されます。すべての申込の処理(取引完了またはキャンセル)が完了すると、自動的に「終了」タブへ移動します。' },
  { id: 'TXN-S09', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '販売価格や販売状態を変更したいのですが。', a: '展覧会ページ→オーナーメニュー→「LIAISON+ 出品管理」から変更できます。ただし、申込者がいる作品は価格と状態の変更がロックされています。' },
  { id: 'TXN-S10', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '取引完了後、代金はいつ振り込まれますか？', a: '取引完了後、あらかじめ定められた振込日に、サービス利用料を差し引いた金額が登録口座に振り込まれます。振込スケジュールとサービス利用料の詳細は販売代金管理ページでご確認ください。' },
  { id: 'TXN-S11', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '売上サマリーの「うち未精算」とは何ですか？', a: '取引が完了しているが、まだ個展なびから振込まれていない金額の合計です。「販売代金管理」ページで精算予定日や振込先口座の確認・登録ができます。' },
  { id: 'TXN-S12', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '受け取った作品に問題があると購入者から連絡があった場合は？', a: 'まず取引メッセージで状況を確認し、誠実に対応してください。破損などの問題がある場合は、取引デスクの「取引について事務局に相談する」からご相談ください。取引メッセージのやり取りを保存しておくことをお勧めします。' },
  { id: 'TXN-S13', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '購入者の住所・氏名はいつまで確認できますか？', a: '個人情報保護のため、取引完了から{{dl.keep}}日後に、購入者の氏名・配送先住所(配送先情報)はこのページから削除され、取引メッセージは非公開になります(取引メッセージは削除されず、取引の記録として保存されます)。なお、取引明細・売上情報(個人情報を除く)はアーカイブと販売代金管理ページで引き続き確認できます。' },
  { id: 'TXN-S14', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '取引が完了した作品は、その後どうなりますか？', a: '作品はポートフォリオ(作品管理)に残り、クリエイターページへの公開/非公開もこれまで通り設定できます。ただし作品はご購入者の所有となるため、LIAISON / LIAISON+ の出品候補からは自動的に外れ、再出品や作品情報の編集はできません(クローンで複製した作品は新規作品として出品できます)。公開ページでは「売約済」と表示されます。会場売却などで手動設定した「売約済」はこの対象外で、状態の変更や再出品ができます。' },
  { id: 'TXN-S15', cat: 'liaison-txn', side: 'seller', aud: 'common', grp: '出品者の取引', q: '取引の知らせを、スマホで受け取れますか？', a: 'はい。購入の申込・支払いなど、あなたの対応が必要になったときに、スマホにプッシュ通知でお知らせできます。会期中は、会場で作品が売れたときの「会場売約済」など、早めの対応が要る場面があるので、オンにしておくことをおすすめします。iPhone では、先に個展なびをホーム画面に追加してください。{{pushGuide}}は「スマホで使う」のページにあります。' },

  /* ─── cat:'liaison-settlement' / side:'seller'（精算・振込＝creator/gallery共通）───
     販売代金管理（p3-17/p4-17）が KTN.renderQA({category:'liaison-settlement', side:'seller', style:'desk'}) で描画する専用セット。
     liaison-txn（取引フロー本体）とは別カテゴリ＝精算スケジュール・下限額・振込手数料・口座名義など「精算」固有の質問に限定する。 */
  { id: 'SET-01', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '精算はいつ行われますか？', a: '精算は月末締め・翌月20日払いです。月末(締め日)時点の残高が、あなたが設定した精算下限額以上の場合、翌月20日(20日が金融機関休業日にあたる場合は翌営業日)に一括で振込が実行されます。出品者が都度リクエストするオンデマンド精算はできません。' },
  { id: 'SET-02', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '精算下限額とは何ですか？', a: '1回の精算で振り込む最低金額です。月末(締め日)時点の残高がこの金額に満たない場合は振込を行わず、残高は翌月以降に繰り越されます(繰り越しに期限はありません)。精算下限額は「精算設定」からいつでも変更できます。' },
  { id: 'SET-03', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '振込手数料はどちらが負担しますか？', a: '振込手数料は出品者(あなた)のご負担です。精算金額から手数料を差し引いた金額が口座に振り込まれます。' },
  { id: 'SET-04', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '振込先口座の名義が本人確認情報の氏名と違う場合はどうなりますか？', a: '振込先口座の名義(カナ)は、本人確認情報にご登録の氏名と一致している必要があります。一致しない場合は保存時にエラーとなり、振込先として登録できません。名義が異なる正当な事情がある場合は個展なび事務局へご連絡ください。' },
  { id: 'SET-05', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '振込先口座はいつでも変更できますか？', a: 'はい、いつでも変更できます。変更した口座は次回以降の精算から反映されます(すでに処理が始まっている精算には反映されません)。' },
  { id: 'SET-06', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '精算履歴はいつまで確認できますか？', a: '期限なく、このページでいつでもご確認いただけます。取引ごとの内訳(作品名・送料・サービス利用料など)は、その展覧会の LIAISON+ コンソール(「終了した展覧会」から開きます)でご確認いただけます。' },
  { id: 'SET-07', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: 'Stripeから直接メールが届きました。対応が必要ですか？', a: '精算・振込の処理には決済パートナーであるStripe社のサービスを利用しており、運用状況によりStripeから直接、本人確認情報の再確認などのご案内メールが届くことがあります。これは正規のご案内です。期限内にご対応いただけないと、精算(振込)が一時停止する場合がありますので、内容をご確認のうえご対応ください。メールの送信元やご不明点がある場合は、個展なび事務局までご連絡いただければ確認いたします。' },
  { id: 'SET-08', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: 'Stripeのアカウントを自分で管理する必要がありますか？', a: 'いいえ。精算設定や口座情報の変更など、通常のご利用はすべてこのページ(個展なび)で完結し、Stripe側の画面を操作いただく必要はありません。初回のご登録時にのみ、Stripeの利用規約へのご同意など簡単な連携手続きをお願いする場合があります。' },
  { id: 'SET-09', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '振込日(20日)が土日祝日などの金融機関休業日にあたる場合はどうなりますか？', a: 'その場合は翌営業日に振り込まれます(決済パートナーであるStripe社の入金スケジュールに準じます)。年末年始などで休業日が続く場合も同様に、直後の営業日にまとめて処理されます。' },
  { id: 'SET-10', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '購入者がクーポンを使うと、受取金額は減りますか？', a: 'いいえ。値引き分は個展なびが負担します。受取金額とサービス利用料は、値引きの前の金額で計算するので変わりません。' },
  { id: 'SET-11', cat: 'liaison-settlement', side: 'seller', aud: 'common', grp: '精算・振込', q: '特典が2つ当てはまる取引はどうなりますか？', a: '1つの取引に効く特典は1つまでです。2つ当てはまるときは、割引の大きい方が自動で使われます。取引ごとの金額は、取引デスクと振込の明細で確認できます。' },

  /* ─── cat:'liaison-txn' / side:'buyer'（購入者の取引＝user）───
     取引ワークスペース（p5-15）・購入管理（p5-14）・購入者ハブ（p70-11）が共通で描画する統合セット。
     旧 ctx（desk/console）分割は廃止＝ワークスペースと購入管理で重複していたQ（流れ・キャンセル・支払・受取確認・領収書 等）を1問へ統合した（2026.07.13）。
     phase＝取引ワークスペースの現状態連動（applied/payment/paid/receipt・省略＝常時表示）。購入管理／ハブは phase を無視して全問表示する。 */
  /* 作品の購入（P60-5 の5章・2026-12-28）。この2問のあとに、購入者の取引の Q&A（TXN-B01・03・05・06・08・11）を P60-5 で選んで出す */
  { id: 'PUR-01', cat: 'purchase', aud: 'user', grp: '作品の購入', q: '作品はどうやって購入できますか？', a: 'LIAISON+ の展覧会の作品は、作品ページの「購入申込をする」から申し込めます(ログインが必要です)。オンラインでの購入は、会場での販売が優先です。申し込んだ順に、出品者が会場の在庫を確かめてから購入を確定し、会場で先に売れた作品の申込はキャンセルになります。' },
  { id: 'PUR-02', cat: 'purchase', aud: 'user', grp: '作品の購入', q: '支払う金額はいくらですか？', a: 'お支払い額は、販売価格＋送料＋梱包費から、使ったクーポンの値引きを引いた額です。送料と梱包費は、出品者が購入を確定するときに決まります。お支払いの前に、取引ワークスペースで内訳を確かめられます。' },
  { id: 'PUR-03', cat: 'purchase', aud: 'user', grp: '作品の購入', q: '申し込むと、すぐに支払いになりますか？', a: 'いいえ。申込の時点では、お支払いは発生しません。出品者が会場の在庫を確かめて購入を確定したあと、お支払いのご案内が届きます。' },   /* 2026-12-29 P70-3 の直書きから */
  { id: 'PUR-04', cat: 'purchase', aud: 'user', grp: '作品の購入', q: '申し込んだあと、出品者から連絡が来ません。', a: '出品者は会期が終わってからまとめて在庫を確かめることがあり、購入の確定までお時間をいただく場合があります(確定の期限は、会期の終わりの{{dl.kakuteiEnd}}日後か、申込の{{dl.kakuteiApply}}日後の遅い方です)。期限を過ぎても確定されないときは、申込は自動でキャンセルになり、お知らせが届きます。' },   /* 同上 */
  { id: 'PUR-05', cat: 'purchase', aud: 'user', grp: '作品の購入', q: '会場で先に売れた場合は、どうなりますか？', a: '出品者が「会場売約済にする」を押すと、申込はすべて自動でキャンセルになり、申し込んだ方にお知らせのメールが届きます。' },   /* 同上 */
  { id: 'PUR-06', cat: 'purchase', aud: 'user', grp: '作品の購入', q: '送料はいくらかかりますか？', a: '送料は出品者が作品ごとに決め、購入を確定するときのご案内でご確認いただけます。' },   /* 同上 */
  { id: 'TXN-B01', cat: 'liaison-txn', side: 'buyer', aud: 'common', grp: '購入者の取引', q: '申込してから購入完了まで、どんな流れですか？', a: '申込 → 購入確定(出品者が会場在庫を確認して確定)→ 支払 → 発送(出品者)→ 受取確認 → 完了確認(出品者)→ 取引完了、の順に進みます。各ステップで通知が届きますので、案内に従って操作してください。' },
  { id: 'TXN-B02', cat: 'liaison-txn', side: 'buyer', aud: 'common', phase: ['applied'], grp: '購入者の取引', q: '「申込済」と「購入確定待ち」はどう違いますか？', a: '「申込済」は、申込順であなたの番を待っている状態です(確定期限はまだ無く、取引ワークスペースにも進めません。キャンセルは購入管理ページから行えます)。番が来ると「購入確定待ち」に変わり、出品者が会場の在庫を確かめて購入を確定すると、支払いに進めます。確定期限は会期終了{{dl.kakuteiEnd}}日後か申込{{dl.kakuteiApply}}日後の遅い方で、それまでに出品者が操作しないと出品取消になり、申込者全員にキャンセルが届きます(次の方へは繰り上がりません)。前の方がキャンセルしたときは、あなたの順番が繰り上がります。' },
  { id: 'TXN-B03', cat: 'liaison-txn', side: 'buyer', aud: 'common', grp: '購入者の取引', q: '申込・購入をキャンセルできますか？', a: 'お支払い前であればキャンセルできます。「申込済」(順番待ち)の作品は購入管理ページの「申込をキャンセルする」から、「購入確定待ち」以降(支払待ちを含む)は取引ワークスペースからキャンセルします。キャンセル後も販売期間中であれば再申込できますが、申込順は最後尾になります。支払いが完了した後は原則キャンセルできません(出品者の発送が期限を過ぎた場合を除く)。' },
  { id: 'TXN-B04', cat: 'liaison-txn', side: 'buyer', aud: 'common', phase: ['applied'], grp: '購入者の取引', q: '郵便番号を変更したい場合は？', a: '郵便番号は申込時に送料を計算するために登録した情報のため、変更はできません。変更が必要な場合は申込をキャンセルし、正しい郵便番号で再申込ください。なお、再申込の場合は申込順の最後になります。' },
  { id: 'TXN-B05', cat: 'liaison-txn', side: 'buyer', aud: 'common', phase: ['payment'], grp: '購入者の取引', q: '支払い方法と支払いタイミングは？', a: '出品者の購入確定が完了すると支払いページへ案内されます。クレジットカードでのお支払いとなります。支払期限が設けられていますので、通知を受け取ったら速やかに対応してください。' },
  { id: 'TXN-B06', cat: 'liaison-txn', side: 'buyer', aud: 'common', phase: ['paid'], grp: '購入者の取引', q: '作品はいつ届きますか？', a: '会場で展示している作品は、基本的に会期が終わってから発送されます。発送の期限は、会期の終わりの{{dl.shipEnd}}日後か、お支払いの{{dl.shipPay}}日後の遅い方です。発送されると通知が届き、追跡番号も取引ワークスペースで確認できます。到着予定は配送業者・距離により異なります。' },
  { id: 'TXN-B07', cat: 'liaison-txn', side: 'buyer', aud: 'common', phase: ['receipt'], grp: '購入者の取引', q: '「受取確認」とは何をすればいいですか？', a: '作品が届いたら評価を入力し、取引ワークスペースで「受け取りを確認しました」ボタンを押してください。その後、出品者の取引完了確認が行われると代金が確定されます。受け取り後は速やかにご確認ください。' },
  { id: 'TXN-B08', cat: 'liaison-txn', side: 'buyer', aud: 'common', grp: '購入者の取引', q: '受け取った作品に問題があった場合は？', a: 'まず取引ワークスペースのメッセージ機能で出品者に連絡してください。解決しない場合は、取引ワークスペースの「取引について事務局に相談する」からご相談ください。受取確認後のキャンセルは原則受け付けられません。受け取り時に必ず状態をご確認ください。' },
  { id: 'TXN-B09', cat: 'liaison-txn', side: 'buyer', aud: 'common', grp: '購入者の取引', q: '取引完了後、領収書の発行や購入管理はいつまでできますか？', a: '取引完了後も、購入管理ではいつでも取引をご確認いただけます。領収書は取引ワークスペースの「領収書を発行」ボタンからPDF形式で発行できます。この領収書は出品者がご登録の氏名・登録番号をもとに個展なびのシステムが生成するもので、出品者本人の名義で発行されます(個展なびの名称・登録番号ではありません)。出品者が適格請求書発行事業者として登録番号を登録していない場合、その領収書は税務上の適格請求書(インボイス)には該当しませんのでご注意ください。' },
  { id: 'TXN-B10', cat: 'liaison-txn', side: 'buyer', aud: 'common', grp: '購入者の取引', q: '購入した作品はコレクションルームでどう扱われますか？公開されますか？', a: '取引完了後、作品はあなたのコレクションルーム(myページ)に収蔵されます。収蔵作品は既定では非公開です。あなたがコレクションルームを公開し、その作品も公開に設定した場合のみ、作品ページに「現在の所蔵」としてあなたのコレクションルームへの案内が表示されます。公開するかどうかはいつでも変更できます。' },
  { id: 'TXN-B11', cat: 'liaison-txn', side: 'buyer', aud: 'common', grp: '購入者の取引', q: 'クーポンはどう使いますか？', a: '購入の申込のときに選びます。1回の購入に使えるクーポンは1枚です(2枚以上あるときは、どれを使うか選べます)。使用期限までに申し込んだ購入には、そのあとで期限が来ても値引きが使われます。取引が成立しなかったとき(会場で先に売約済になったときなど)は、クーポンは戻ります。戻ったクーポンの使用期限は元のままで、そのときにすでに期限を過ぎていたら使えません。持っているクーポンは「キャンペーン・クーポン」で確認できます。' },
  { id: 'TXN-B12', cat: 'liaison-txn', side: 'buyer', aud: 'common', grp: '購入者の取引', q: '取引の知らせを、スマホで受け取れますか？', a: 'はい。出品者の購入確定・発送など、お支払いや受取の確認があなたの番になったときに、スマホにプッシュ通知でお知らせできます。お支払いには期限があるので、オンにしておくと安心です。iPhone では、先に個展なびをホーム画面に追加してください。{{pushGuide}}は「スマホで使う」のページにあります。' }
];

/* cat×aud×side でフィルタし、target に描画する。
   opts = {
     category : 'exhibition-edit' | 'liaison' | 'liaison-txn'   … 省略で全件
     audience : 'creator' | 'gallery'                            … common は常に可視。省略で aud フィルタ無し
     side     : 'seller' | 'buyer'                               … liaison-txn 用。side を持つ項目のみ絞る（side無し項目は常に可視）
     style    : 'guide'（既定）| 'desk'
   }
   ─ style:'guide' … group 見出し（.p60-faq-group）＋アコーディオン（.p70-faq-item）。p60/p70 ガイドページ用。
   ─ style:'desk'  … group 見出し無しのフラット（.p315-faq-item）。phase を data-faq-phase へ出力し、
                     取引デスク（p3-16/p4-16/p5-15）の現phase連動JSがそのまま出し分ける。
                     コンソール（p3-15/p4-15/p5-14）も同じフラット描画を流用（phase 無し＝常時表示）。
   ※ 旧 ctx（desk/console）軸は 2026.07.13 に廃止。取引デスクとコンソールで重複していたQを side 単位の統合セットへ集約した。 */
KTN.renderQA = function (target, opts) {
  var el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el || !KTN.QA) return;
  opts = opts || {};
  var cat = opts.category, aud = opts.audience, side = opts.side,
      style = opts.style || 'guide';
  /* cat は item 側・opts 側とも string か配列を許す（配列＝複数カテゴリで共有できる項目／複数カテゴリをまとめて描画）。
     いずれかが交差すれば該当。従来の string×string 呼び出しは挙動不変。 */
  var wantCats = cat == null ? null : (Array.isArray(cat) ? cat : [cat]);
  var inCat = function (xc) {
    if (!wantCats) return true;
    var has = Array.isArray(xc) ? xc : [xc];
    return has.some(function (c) { return wantCats.indexOf(c) >= 0; });
  };
  var items = KTN.QA.filter(function (x) {
    if (!inCat(x.cat)) return false;
    if (aud && !(x.aud === 'common' || x.aud === aud)) return false;
    if (side && x.side && x.side !== side) return false;
    if (opts.filter && !opts.filter(x)) return false;   /* 任意の絞り込み（2026-12-28・P60-2） */
    return true;
  });
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  /* ロールで出し分ける＝1問ごとの roles（'creator gallery admin' など）と答えの中の {{for:…|文}}。data-roles を付け、描いた時点のロールで hidden を決める（切り替えたら _applyRoleVis が付け外し・2026-12-29） */
  var rolesAttr = function (roles) {
    if (!roles) return '';
    var r = (window.ktnState && window.ktnState.role) || 'guest';
    var g = r === 'admin' ? 'admin' : r === 'guest' ? 'guest' : /creator/.test(r) ? 'creator' : /gallery/.test(r) ? 'gallery' : 'user';
    return ' data-roles="' + roles + '"' + ((' ' + roles + ' ').indexOf(' ' + g + ' ') < 0 ? ' hidden' : '');
  };
  /* 回答本文（プレーン単一ソース）内の {{contact}} トークンを、現在ページ＋該当QAを文脈として渡す
     お問合わせフォーム（p60-11）へのリンクに変換する。esc は & < > のみ置換するので {{contact}} はそのまま残る。 */
  var ansHtml = function (x) {
    var s = esc(x.a);
    if (s.indexOf('{{contact}}') >= 0) {
      var from = (window.ktnState && window.ktnState.page) || '';
      var href = './kotennavi-p60-11.html?from=' + encodeURIComponent(from) + '&qa=' + encodeURIComponent(x.id);
      s = s.split('{{contact}}').join('<a href="' + href + '" class="ktn-guide-link" target="_blank" rel="noopener">問合せフォーム</a>');   /* 別のタブで開く（2026-12-28・申込のフォームの入力が消えないように） */
    }
    /* {{pushGuide}}＝スマホのプッシュ通知の設定方法（P60-17「スマホで使う」・2026-10-21） */
    s = s.split('{{rate}}').join((KTN.feeRate ? KTN.feeRate() : 10) + '%');   /* 料率（P90-20 の設定から） */
    s = s.split('{{minPrice}}').join((KTN.feeMinPrice ? KTN.feeMinPrice() : 1000).toLocaleString() + '円');   /* 作品の最低価格（同上） */
    var dl9 = KTN.txnDl ? KTN.txnDl() : {}; s = s.replace(/\{\{dl\.(\w+)\}\}/g, function (m, k) { return dl9[k] != null ? dl9[k] : m; });   /* 取引の期限の日数（P90-20 の「取引の期限」） */
    s = s.split('{{pushGuide}}').join('<a href="./kotennavi-p60-17.html#push" class="ktn-guide-link">設定方法</a>');
    /* {{link:./kotennavi-pXX.html#id|名前}}＝サイトの中のページへのリンク（ガイドなど・2026-12-30）。サイトの外の URL は使わない */
    s = s.replace(/\{\{link:(\.\/kotennavi-[a-z0-9-]+\.html(?:#[A-Za-z0-9_-]+)?)\|([^}]+)\}\}/g, function (m, href, txt) { return '<a href="' + href + '" class="ktn-guide-link">' + txt + ' →</a>'; });
    /* {{for:ロール…|文}}＝その文を、書いたロールのときだけ出す（data-roles＝ロールを切り替えたら _applyRoleVis が付け外し。描いた時点のロールでも hidden を決める・2026-12-29） */
    s = s.replace(/\{\{for:([a-z ]+)\|([^}]*)\}\}/g, function (m, roles, txt) { return '<span' + rolesAttr(roles) + '>' + txt + '</span>'; });
    /* {{cg:クリエイターの言葉|ギャラリーの言葉}}＝クリエイターとギャラリーで言葉を出し分ける（2026-12-30）。opts.audience（P60-6＝creator・P60-7＝gallery）→ ログインのロール → どちらでもないとき（管理者・ゲストなど）は「・」でつなぐ */
    s = s.replace(/\{\{cg:([^|}]*)\|([^}]*)\}\}/g, function (m, c, g) {
      var who = aud === 'creator' || aud === 'gallery' ? aud : ((window.ktnState && window.ktnState.role) || '');
      return /creator/.test(who) ? c : /gallery/.test(who) ? g : c + '・' + g;
    });
    /* {{perksGuide}}＝作品販売ガイドの「特典とクーポン」（P70-2・2026-10-22） */
    s = s.split('{{perksGuide}}').join('<a href="./kotennavi-p70-2.html#perks" class="ktn-guide-link">作品販売ガイドの「特典とクーポン」</a>');
    return s;
  };
  var html = '';

  if (style === 'desk') {
    /* 取引デスク＝フラット。phase 配列があれば data-faq-phase（半角空白区切り）へ。省略＝常時表示。 */
    html = items.map(function (x) {
      var ph = (x.phase && x.phase.length) ? ' data-faq-phase="' + esc(x.phase.join(' ')) + '"' : '';
      return '<details class="p315-faq-item"' + ph + rolesAttr(x.roles) + '>'
           + '<summary class="p315-faq-item__q"><span class="p315-faq-item__q-mark">Q</span> ' + esc(x.q) + '</summary>'
           + '<div class="p315-faq-item__a"><p>' + ansHtml(x) + '</p></div>'
           + '</details>';
    }).join('');
    el.innerHTML = html;
    return;
  }

  /* guide（既定）＝group 見出し＋アコーディオン。hideGroup=true でページ側ゾーンヘッダーに委ね group 見出しを省く */
  var hideGroup = opts.hideGroup;
  var curGrp = null;
  items.forEach(function (x) {
    /* 見出しを出さない（hideGroup）ときは、分類（grp）が違っても1つの囲みにまとめる＝囲みの上の線が途中に1本余分に出ないように（2026-12-28 P60-5 のウォッチ） */
    if (x.grp !== curGrp && !(hideGroup && curGrp !== null)) {
      if (curGrp !== null) html += '</div>';
      curGrp = x.grp;
      /* grpId＝見出しの id（ガイドのボタンの着く所）・grpAud＝audience ごとの見出し（例：P60-7 では「ギャラリーページのインサイト」・2026-12-30） */
      var gLabel = (x.grpAud && aud && x.grpAud[aud]) || x.grp;
      html += (hideGroup ? '' : '<h3 class="p60-faq-group' + (x.grpId ? ' ktn-index-target" id="' + x.grpId : '') + '">' + esc(gLabel) + '</h3>') + '<div class="p70-faq">';
    }
    html += '<details class="p70-faq-item"' + rolesAttr(x.roles) + '><summary>' + esc(x.q) + '</summary>'
          + '<div class="p70-faq-item__body">' + ansHtml(x) + '</div></details>';
  });
  if (curGrp !== null) html += '</div>';
  el.innerHTML = html;
};

/* ══════════════════════════════════
   統合レンダリング
   ページ側で window.ktnRender() を定義するとヘッダーも再描画される
══════════════════════════════════ */
function renderAll() {
  if (typeof window.ktnRender === 'function') window.ktnRender();
  ktnP5Viewer();   /* P5 系：見ている人に合わせた帯とボタン（2026.12.26） */
  renderSidebar();
  renderBottomNav();
  renderFooter();
  renderTagbar(window.ktnState.page);
  renderPageTags(window.ktnState.page);
  updateActiveState(window.ktnState.page);
  syncAdminNote();
  ktnLiaisonGate();
  ktnAdminLvFilter();
  ktnAdminView();   /* 取引の画面を管理者として見る（?view=admin） */
  ktnTermsGate();   /* 規約の変更への同意（ログインのとき・ログインしたままの人は最初に開いたページで） */
  ktnEditDelete();
  ktnConsoleLinks();
  syncRoleOwnerOnly();
  syncAuthWall();
  syncInqLinks();
}

/* 作品への問合せ（P6-13）への案内［data-inq-link］はログインユーザーにだけ出す（ゲストは送信にログインが必要）。
   出品者本人・管理者には代わりに［data-inq-owner］＝「ほかのユーザーにはここに次の案内が表示されます」＋案内の見本（文言は
   ほかのユーザー向けの段落から写す・リンクにはしない）＋「届いたお問合わせは P6-14 で確認」（未返信件数つき）を出す＝入口の場所を知ってもらいつつ、本人が押しても意味のないリンクは見せない（2026.09.28）。 */
function syncInqLinks() {
  var r = ((window.KTN && KTN.role) || window.ktnState.role || 'guest').replace(/^user\+/, '');
  var visitor = r === 'login', owner = r === 'creator' || r === 'gallery' || r === 'admin';
  document.querySelectorAll('[data-inq-link]').forEach(function (el) { el.hidden = !visitor; });
  document.querySelectorAll('[data-inq-owner]').forEach(function (el) {
    el.hidden = !owner;
    if (!owner) return;
    var n = p6InqCount(r), a = el.querySelector('[data-inq-owner-link]'), c = el.querySelector('[data-inq-owner-count]');
    var pv = el.querySelector('[data-inq-owner-preview]'), src = el.parentNode.querySelector('.cmt-inq-note[data-inq-link]');
    if (pv && src) pv.textContent = src.textContent;
    if (a) a.href = './kotennavi-p6-14.html?work=' + p6InqWork(r);
    if (c) c.textContent = n ? '(未返信' + n + '件)' : '';
  });
}

/* 認証ウォール（層A）：`.ktn-authwall` を持つページで、ゲストのとき器だけ残して中身をログイン案内へ差し替える。
   隠す要素の指定は common.css 側（`body.ktn-gated` のセレクタリスト）が持つので、ページ側の結線は不要。
   「ログインすれば誰でも使える」機能限定。本人でないと永久に使えないページは P60-15 へ（handoff 追174-22）。 */
function syncAuthWall() {
  var wall = document.querySelector('.ktn-authwall');
  if (!wall) return;
  var gated = (window.ktnState.role === 'guest');
  document.body.classList.toggle('ktn-gated', gated);
  wall.hidden = !gated;
}

/* 管理者コメント欄（コンテンツ編集ページ共通）を role で表示切替。
   .ktn-admin-note を持つページなら自動で効くため、ページ側の結線は不要。 */
function syncAdminNote() {
  /* 編集画面の管理者コメントなどは管理者ならだれでも（P90 系から開く編集画面で E・L も使う）。
     キャンペーンの枠（data-admin-camp・P3-11/P4-11＝出品者の特典・P90-1-1＝購入者のクーポン〔2026-12-26 に P5-11 から移した〕）は admin だけ（L は P90-20 で見る・2026.10.29 案2） */
  var isAdmin = window.ktnState.role === 'admin';
  var full = isAdmin && (!KTN.adminLevel || KTN.adminLevel() === 'A');
  document.querySelectorAll('.ktn-admin-note').forEach(function (el) {
    el.hidden = el.hasAttribute('data-admin-camp') ? !full : !isAdmin;
  });
  ktnAdminOps();
  ktnAdminOwnerGate(isAdmin && !full);
}
/* 利用者本人の編集画面のうち、管理者は admin だけが開けるページ（2026-11-02）。
   P5-11（ユーザーのアカウント）＝管理者の入口は P90-1 ユーザー管理（admin だけ）なので、E・L が URL や P90-20 の台帳から開いても使えないようにする。
   本番は Drupal の権限で止める（画面で隠すだけにしない） */
KTN.ADMIN_OWNER_ONLY_A = { 'p5-11': 'ユーザーのアカウント' };
function ktnAdminOwnerGate(deny) {
  var page = window.ktnState.page;
  if (!KTN.ADMIN_OWNER_ONLY_A[page]) return;
  var wrap = document.querySelector('.ktn-mgmt-wrap'), old = document.getElementById('ktnAdminOwnerDeny');
  if (old) old.remove();
  if (wrap) wrap.hidden = !!deny;
  document.querySelectorAll('.ktn-mgmt-context').forEach(function (el) { el.hidden = !!deny; });
  if (!deny || !wrap) return;
  wrap.insertAdjacentHTML('beforebegin', '<div class="ktn-admin-deny" id="ktnAdminOwnerDeny" role="note"><p class="ktn-admin-deny__msg">' +
    '操作する権限がありません。</p><a class="ktn-action-btn" href="kotennavi-p90.html">管理者メニューへ →</a></div>');
}

/* ── 編集画面の「公開の状態と削除」（data-admin-ops・P2-11・P3-11・P4-11・P6-11・P7-11・P8-11・2026-11-01 ユーザー提案／2026-12-18 に P3-11・P4-11・P6-11 へ広げた）──
   対象ごとの非公開・削除は、この編集画面の管理者の欄で行う（P90-21-1 などの件の詳細には置かない＝機能を足しても件の詳細を直さなくて済む・2026.12.18 ユーザー指示）。
   管理者（E 以上＝編集画面を開ける人）が、内容を確かめたその場で非公開・公開に戻す・削除できる（P90-3 の一覧へ戻らなくてよい）。
   <div class="ktn-admin-note ktn-admin-ops" data-admin-ops="展覧会" data-name="…" data-status="public" data-back="…" hidden></div>
   data-status＝public／hidden（data-status-confirm があれば、P2-11 のデモの「確認前」＝確認待ちとして非公開を出さない）。
   出すのは編集のときだけ（新規・クローンでは出さない）。削除は理由のモーダル（KTN.adminDelete＝A-D-01J）のあと、元の画面へ戻る
   （?back=…＝P90-21 のお問合わせ・報告などから来たとき／無ければ data-back＝P90-3 のそのタブ）。保存していない変更があるときは先に知らせる。
   削除の決まりは P90 の一覧と同じ1か所から読む：data-cm＝KTN.CM_CFG のキー（creator・gallery）と data-cm-row＝その行の id で、deleteLevel（A だけ）・beforeDelete（LIAISON+ の状態の確かめ）・deleteNote を使う。
   一覧の設定が無い種類は data-del-level（例：作品＝A）。削除できない管理者には削除のボタンを出さない（一覧と同じ）。 */
function ktnOpsCm(el) {
  var f = el.dataset.cm && KTN.CM_CFG && KTN.CM_CFG[el.dataset.cm]; if (!f) return null;
  var cfg = f(), row = (cfg.rows || []).filter(function (r) { return r.id === el.dataset.cmRow; })[0];
  return { cfg: cfg, row: row || { title: el.dataset.name } };
}
function ktnOpsCanDelete(el) {
  var cm = ktnOpsCm(el), need = el.dataset.delLevel || (cm && cm.cfg.deleteLevel) || 'A';   /* 削除は A だけが初めの値（2026.12.25 ユーザー判断） */
  if (!KTN.ADMIN_LEVELS || !KTN.adminLevel) return true;
  return KTN.ADMIN_LEVELS[KTN.adminLevel()].n >= KTN.ADMIN_LEVELS[need].n;
}
var ktnEditDirty = false;
document.addEventListener('input', function (e) {
  if (e.target.closest && e.target.closest('.ktn-mgmt-wrap') && !e.target.closest('[data-admin-ops]')) ktnEditDirty = true;
});
function ktnAdminOpsBack(el) {
  /* ?back= → 開く前の管理ページ（P90-3・P90-5 など。リファラー） → data-back（P90-3 のそのタブ） */
  var b = (location.search.match(/[?&]back=([^&]+)/) || [])[1];
  if (b) return decodeURIComponent(b);
  var ref = (document.referrer || '').match(/kotennavi-p90-[\w-]+\.html[^#]*/);
  return ref ? ref[0] : (el.dataset.back || 'kotennavi-p90-3.html');
}
function ktnAdminOps() {
  document.querySelectorAll('[data-admin-ops]').forEach(function (el) {
    var isAdmin = window.ktnState && window.ktnState.role === 'admin';
    /* 新規・クローンでは出さない。モードは data-mode-var のグローバル変数（デモバーの切替）か、?mode= で見る */
    var mv = el.dataset.modeVar, mode = mv && typeof window[mv] === 'string' ? window[mv] : ((location.search.match(/[?&]mode=(\w+)/) || [])[1] || 'edit');
    if (!isAdmin || mode !== 'edit') { el.hidden = true; return; }
    el.hidden = false;
    var st = el.dataset.status || 'public';
    if (el.hasAttribute('data-status-confirm') && window.demoConfirmed === false) st = 'review';
    var chip = st === 'hidden' ? '<span class="ktn-review-status ktn-review-status--cancelled">非公開</span>'
      : st === 'review' ? '<span class="ktn-review-status ktn-review-status--pending">確認待ち</span>'
      : '<span class="ktn-review-status ktn-review-status--granted">公開中</span>';
    el.innerHTML = '<div class="ktn-admin-note__head"><span class="ktn-admin-note__badge">Admin</span><span class="ktn-admin-note__title">公開の状態と削除</span></div>' +
      '<div class="ktn-admin-ops__row"><span class="ktn-admin-ops__state">今の状態：' + chip + '</span><span class="ktn-admin-ops__acts">' +
        (st === 'review' ? '' : '<button type="button" class="ktn-op-btn ktn-op-btn--sm" data-ops="vis">' + (st === 'hidden' ? '公開に戻す' : '非公開にする') + '</button>') +
        /* 確認待ちの展覧会：オーナーに内容を問い合わせる（S-E-03・P90-5 と同じ・2026-11-14 ユーザー指示） */
        (st === 'review' && el.dataset.adminOps === '展覧会' && KTN.mailSend ? '<button type="button" class="ktn-op-btn ktn-op-btn--sm" data-ops="ask">内容を問合せる</button>' : '') +
        (ktnOpsCanDelete(el) ? '<button type="button" class="ktn-op-btn ktn-op-btn--sm ktn-op-btn--danger-outline" data-ops="del"' + (ktnOpsApply(el) ? ' disabled' : '') + '>削除</button>' : '') + '</span></div>' +
        ktnOpsApplyNote(el) +
        (st === 'review' && KTN.exhAsk ? KTN.exhAsk.html(el.dataset.nid) : '') +
      ktnAdminOpsLog(el);
  });
}
/* LIAISON+ の作品に申込がある展覧会は、管理者も削除できない（申込をキャンセルしてから・2026-11-17 ユーザー指示＝P90-5 の削除の依頼と同じ）。
   申込の数は data-lp-apply（デモ。本番は申込・取引中の件数を API で確かめる）。L・A には取引管理（P90-13）へのリンク、E には L に頼む案内 */
function ktnOpsApply(el) { return el.dataset.adminOps === '展覧会' ? (+el.dataset.lpApply || 0) : 0; }
function ktnOpsApplyNote(el) {
  var n = ktnOpsApply(el); if (!n) return '';
  var lv = KTN.adminLevel ? KTN.adminLevel() : 'A';
  return '<p class="p905-delreq__block">LIAISON+ の作品に申込が ' + n + ' 件あります。申込をキャンセルしてから削除してください。' +
    (lv === 'L' || lv === 'A' ? '<a class="ktn-guide-link" href="./kotennavi-p90-13.html?ex=' + encodeURIComponent(el.dataset.nid || '') + '" target="_blank" rel="noopener">取引管理で申込を見る →</a>' : 'キャンセルは LIAISON+ 対応の管理者に依頼してください。') + '</p>';
}
/* このコンテンツの記録（操作の記録＝KTN.AUDIT のうち、この NID の直近5件・2026-11-01）。全部は P90-28（admin だけ）へ「この〇〇の記録をすべて見る →」（〇〇＝data-kind か data-admin-ops） */
function ktnAdminOpsLog(el) {
  /* 記録は admin だけが見る（一覧もリンクも・2026-11-01 ユーザー指示）。LIAISON+ 対応・編集・問合せの管理者には出さない */
  var A = KTN.AUDIT; if (!A || !el.dataset.nid || !(KTN.isFullAdmin && KTN.isFullAdmin())) return '';
  var rows = A.of(el.dataset.nid).slice(0, 5);
  var more = '<a class="ktn-guide-link" href="./kotennavi-p90-28.html?nid=' + encodeURIComponent(el.dataset.nid) + '">この' + (el.dataset.kind || el.dataset.adminOps || '') + 'の記録をすべて見る →</a>';
  return '<div class="ktn-admin-ops__log"><p class="ktn-admin-ops__log-head">このコンテンツの記録</p>' +
    (rows.length ? '<ul class="ktn-admin-ops__log-list">' + rows.map(function (x) {
      return '<li><span class="ktn-admin-ops__log-at">' + x.at + '</span><span class="ktn-admin-ops__log-by">' + A.adminText(x.by) + (x.as ? '・なりすまし中' : '') + '</span>' +
        '<span class="ktn-admin-ops__log-act">' + x.act + '</span>' + (x.why || x.change ? '<span class="ktn-admin-ops__log-why">' + (x.why || '') + (x.why && x.change ? '／' : '') + (x.change || '') + '</span>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="ktn-admin-note__desc">まだ記録はありません。</p>') + more + '</div>';
}
/* デモ：この画面で操作したら記録に足す（本番はサーバーが記録する） */
function ktnAdminOpsRecord(el, act, why) { KTN.auditRecord(act, { t: el.dataset.auditType || '', nid: el.dataset.nid, name: el.dataset.name }, why); }
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-ops]'); if (!b) return;
  var el = b.closest('[data-admin-ops]'); if (!el) return;
  var kind = el.dataset.adminOps, name = el.dataset.name || '';
  var dirtyNote = ktnEditDirty ? '<p class="ktn-admin-ops__warn">保存していない変更があります。この操作では、変更は保存されません。</p>' : '';
  if (b.dataset.ops === 'ask') {
    var ow = document.querySelector('.ktn-mgmt-context__owner a');
    KTN.mailSend({ title: kind + '「' + name + '」の内容を問合せる', screen: 'p2-11', scene: 'ask', keys: ['confirm-incomplete', 'confirm-improper', 'confirm-duplicate'],
      lead: '確認待ちの展覧会のオーナー' + (ow ? '(' + ow.textContent.trim() + ')' : '') + 'に、内容の確認をお願いします。返信は add-event@ に届きます。',
      tokens: { userName: ow ? ow.textContent.trim() : '', exhibitionName: name, pageUrl: 'https://koten-navi.com/p2', policyUrl: 'https://koten-navi.com/content-policy', commonFooter: '──\n個展なび事務局' },
      done: 'お問い合わせを送りました(デモ)', onSent: function (x) { KTN.exhAsk.ask(el.dataset.nid, x.no, x.tpl.name); ktnAdminOpsRecord(el, '内容の問合せ', x.no + '「' + x.subject + '」'); ktnAdminOps(); } });
    return;
  }
  if (b.dataset.ops === 'vis') {
    if (el.dataset.status !== 'hidden') {
      /* 非公開＝理由のモーダル（必須） */
      var own = el.dataset.owner || ((document.querySelector('.ktn-mgmt-context__owner a') || {}).textContent || '').trim();
      KTN.adminHide({ kind: kind, name: name, pre: ktnEditDirty ? '保存していない変更があります(保存されません)。' : '',
        mail: typeof ktnHideMail === 'function' ? ktnHideMail(ktnState.page, own, kind, name, location.pathname.split('/').pop()) : null,   /* オーナー・投稿者へ必ず知らせる（2026.12.19） */
        onDone: function (r) { el.dataset.status = 'hidden'; ktnAdminOpsRecord(el, '非公開', KTN.reasonText(r)); ktnAdminOps(); } });
    } else {
      var own2 = el.dataset.owner || ((document.querySelector('.ktn-mgmt-context__owner a') || {}).textContent || '').trim();
      KTN.adminUnhide({ kind: kind, name: name, pre: ktnEditDirty ? '保存していない変更があります(保存されません)。' : '',
        mail: typeof ktnUnhideMail === 'function' ? ktnUnhideMail(ktnState.page, own2, kind, name, location.pathname.split('/').pop()) : null,
        onDone: function (r) { el.dataset.status = 'public'; ktnAdminOpsRecord(el, '公開に戻す', KTN.reasonText(r)); ktnAdminOps(); } });
    }
  } else {
    if (ktnOpsApply(el)) return;   /* 申込があるあいだは削除しない */
    var cm = ktnOpsCm(el);
    if (cm && cm.cfg.beforeDelete && cm.cfg.beforeDelete(cm.row) === false) return;   /* クリエイター・ギャラリー：LIAISON+ が申込なしか取消のときだけ（P90-7・P90-8 と同じ） */
    var cmNote = cm && cm.cfg.deleteNote ? cm.cfg.deleteNote(cm.row) : '';
    var back = ktnAdminOpsBack(el);
    /* 確認待ちの展覧会＝確認の結果としての削除。理由を選ぶと、オーナーに A-D-06 が自動で届く（2026-11-14） */
    var review = kind === '展覧会' && el.hasAttribute('data-status-confirm') && window.demoConfirmed === false;
    /* オーナーから削除の依頼が出ている展覧会を、ここ（P2-11）で削除したとき（2026-12-08 ユーザーの問い）：P90-5 で削除したのと同じに扱う＝
       依頼を処理したことにして P90-5 の「管理者の処理結果」に残し、オーナーへのお知らせ（S-D-01）の欄を出す（前は依頼が「依頼中」のまま残っていた） */
    var dq = kind === '展覧会' && KTN.exhDelReq ? KTN.exhDelReq.get(el.dataset.nid) : null, reqOpen = !!(dq && dq.status === 'requested');
    var owner = (document.querySelector('.ktn-mgmt-context__owner a') || {}).textContent || (dq && dq.who) || '';
    KTN.adminDelete({ kind: kind, name: name, reasons: review ? KTN.REVIEW_DELETE_REASONS : reqOpen ? ['オーナーの依頼による削除'].concat(KTN.DELETE_REASONS || []) : null,
      mail: reqOpen ? { screen: 'p90-5', keys: ['delreq-done'], heading: 'オーナーへのお知らせ(任意)', lead: 'オーナー(' + owner + ')に、展覧会を削除したことを知らせます。',
        tokens: function () { return { userName: owner, exhibitionName: name, requestedAt: dq.at || '', commonFooter: '(共通のフッター)' }; }, done: 'オーナーにお知らせを送りました(デモ)' } : null,
      note: cmNote + (reqOpen ? 'オーナーから削除の依頼(' + (dq.at || '') + '・' + (dq.reason || '') + ')が出ています。ここで削除すると、その依頼を処理したことになり、P90-5 の「管理者の処理結果」に残ります。' : '') + (ktnEditDirty ? '保存していない変更があります(保存されません)。' : '') + (review ? KTN.REVIEW_DELETE_NOTE : '削除すると元に戻せません。理由は、削除の通知として管理者あてのメールで届き、記録に残ります。') + '削除のあと、元の画面へ戻ります。',
      done: review ? '削除しました。オーナーに理由をお知らせしました(デモ)' : null,
      onDone: function (r) { if (review && KTN.exhAsk) KTN.exhAsk.clear(el.dataset.nid); ktnAdminOpsRecord(el, '削除', KTN.reasonText(r));
        if (reqOpen) { KTN.exhDelReq.remove(el.dataset.nid); KTN.exhDelReq.done({ nid: el.dataset.nid, title: name, who: dq.who || owner, role: dq.role || '', uid: dq.uid || '', term: (dq.start || '') + ' 〜 ' + (dq.end || ''), reqAt: dq.at, reqReason: dq.reason, result: 'deleted', why: KTN.reasonText(r) + '(P2-11 から削除)', by: KTN.adminMeText ? KTN.adminMeText() : '' }); return; }   /* オーナーへのお知らせを送れるように、ページは移らない */
        setTimeout(function () { location.href = back; }, 700); } });
  }
});
/* デモ：管理者が編集画面で保存したら「編集」を操作の記録に足す（本番はサーバーが足し、中身の前後はコンテンツの版で持つ・docs/admin-audit-log.md）。
   件の詳細から来たときは受付番号が「つながり」に入る（KTN.auditRecord・2026.12.19）。保存のエラーが出たときは足さない */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.p211-submit-bar__submit, .p211-submit-bar [id$="SaveBtn"]'); if (!b) return;
  var el = document.querySelector('[data-admin-ops]'); if (!el || el.hidden || !(window.ktnState && window.ktnState.role === 'admin')) return;
  setTimeout(function () {
    if (document.querySelector('.ktn-form-error:not([hidden])')) return;
    KTN.auditRecord('編集', { t: el.dataset.auditType || '', nid: el.dataset.nid, name: el.dataset.name });
    /* 依頼・報告による修正（件の詳細から開いた編集画面で保存した）なら、オーナー・投稿者へ S-FR-05 を必ず送る（2026-12-19 ユーザー指示）。オーナーのいないページは送らない */
    var bk = (location.search.match(/[?&]back=([^&]+)/) || [])[1], cm = bk ? decodeURIComponent(bk).match(/p90-(?:21|13)-1\.html\?(?:id|case)=([\w-]+)/) : null;
    var own = el.dataset.owner || ((document.querySelector('.ktn-mgmt-context__owner a') || {}).textContent || '').trim();
    if (cm && own && KTN.mailSend) KTN.mailSend({ title: 'オーナーへのお知らせ(任意)', screen: ktnState.page, keys: ['notice-fixed'], skipLabel: '送らない',   /* 送るかどうかを選ぶ（2026.12.20 ユーザー指示＝必須をやめた） */
      lead: own + ' さんに、問合せ・報告 ' + cm[1] + ' を受けて直したことを知らせるかどうかを選んでください(送るのが基本)。送るときは、直した箇所と理由を書いてください。依頼・報告した人の情報は書きません。',
      tokens: { userName: own, targetType: el.dataset.adminOps || '', targetName: el.dataset.name || '', targetUrl: '', policyUrl: 'https://koten-navi.com/content-policy', commonFooter: '(共通のフッター)' },
      done: 'お知らせを送りました(デモ)', onSent: function (m) { if (KTN.caseLink) KTN.caseLink.fromBack('掲載者にお知らせを送った(' + (m.no || 'S-FR-05') + '・件名「' + m.subject + '」)'); } });
  }, 0);
});
/* デモバーの切替（新規・編集・クローン・確認前／確認済）のあとに描き直す */
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.dbar')) setTimeout(ktnAdminOps, 0); });

/* 「本人・管理者のみ」表示する要素を role で表示切替（P3/P4/P5ヒーローの
   「プロフィールを編集」等）。本人ロールはページ種別で異なる（P3=creator/P4=gallery/P5=user+）ため
   body クラスから判定する。.p5-owner-only（本人/他のユーザー表示トグル）とは直交する
   別軸のゲートで、.ktn-role-owner-only を持つ要素なら自動で効くためページ側の結線は不要。 */
function syncRoleOwnerOnly() {
  /* デモバーの役割ボタンは 'user+creator'/'user+gallery' を渡す（getActions()の正規化と同じ扱いが必要）。 */
  var role = window.ktnState.role;
  if (role === 'user+creator') role = 'creator';
  else if (role === 'user+gallery') role = 'gallery';
  var ownerRole = document.body.classList.contains('p3-page') ? 'creator'
    : document.body.classList.contains('p4-page') ? 'gallery'
    : 'user+';
  var ok = role === ownerRole || role === 'admin';
  document.querySelectorAll('.ktn-role-owner-only').forEach(function (el) {
    el.hidden = !ok;
  });
}

/* ── トグルスイッチ（.ktn-switch）のラベルの幅（2026-12-28・後工程からの指摘）──
   ラベルは切り替えるたびに言葉が変わる（受け取る⇄受け取らない）。幅が変わると、隣の文の幅も変わってしまうので、
   2つの言葉の長い方を data-alt に入れ、CSS（.ktn-switch__label[data-alt]::after）で幅を取っておく。
   スイッチは HTML にも JS で作るものにもあるので、ページの中の変化を見て入れる。新しい言葉の組はここに足す */
var KTN_SWITCH_PAIRS = [['受け取る', '受け取らない'], ['公開中', '非公開'], ['出す', '出さない'], ['送る', '送らない'], ['対象にする', '対象にしない'], ['毎年', 'この年だけ']];
function ktnSwitchAlt() {
  [].forEach.call(document.querySelectorAll('.ktn-switch__label'), function (el) {
    var t = el.textContent.trim();
    for (var i = 0; i < KTN_SWITCH_PAIRS.length; i++) {
      var p = KTN_SWITCH_PAIRS[i];
      if (p.indexOf(t) >= 0) { var alt = p[0].length >= p[1].length ? p[0] : p[1]; if (el.getAttribute('data-alt') !== alt) el.setAttribute('data-alt', alt); return; }
    }
  });
}
document.addEventListener('DOMContentLoaded', function () {
  ktnSwitchAlt();
  if (!window.MutationObserver) return;
  var queued = false;
  new MutationObserver(function () {
    if (queued) return; queued = true;
    (window.requestAnimationFrame || setTimeout)(function () { queued = false; ktnSwitchAlt(); });
  }).observe(document.body, { childList: true, subtree: true });
});

/* ── DOMContentLoaded で初期化 ── */
document.addEventListener('DOMContentLoaded', function () {
  renderAll();
});

/* ══ ヘッダー パンくず / アクション定義 ══ */


/* ══════════════════════════════════
   ページ定義
══════════════════════════════════ */
const PAGES = {
  // P1 トップ
  /* トップはパンくずを持たない（2026-09-22）＝階層の起点で示す上位が無い。
     旧 [Top › 個展なびトップ] は自分を2回名乗っていた。bc なし＝renderBc が '' を返す。 */
  'p1': { n: '個展なびトップ', bc: null },
  // P2 展覧会
  'p2': { n: '展覧会', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', null]] },
  'p2-1': { n: '展覧会-スケジュール', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['スケジュール', null]] },
  'p2-2': { n: '展覧会-開催場所', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['開催場所', null]] },
  'p2-3': { n: '展覧会-記事・案内', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['記事・案内', null]] },
  'p2-4': { n: '展覧会-出展者', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['出展者', null]] },
  'p2-5': { n: '展覧会-LIAISON 作品一覧', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['LIAISON作品一覧', null]] },
  'p2-5-1': { n: '展覧会-LIAISON+ 作品一覧', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['LIAISON+ 作品一覧', null]] },
  'p2-7': { n: '展覧会-会場フライヤー', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['会場フライヤー', null]] },
  'p2-6': { n: '展覧会-作品リスト', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['作品リスト', null]] },
  'p2-11': { n: '展覧会-新規/編集/クローン', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['松田啓佑展［仮称］', 'kotennavi-p2.html'], ['展覧会を編集', null]] },
  'p2-12': { n: 'LIAISON 作品管理', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['LIAISON 作品管理', null]] },
  'p2-121': { n: 'LIAISON+ 作品管理', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['LIAISON+ 作品管理', null]] },
  'p2-13': { n: '展覧会-記事管理', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['記事管理', null]] },
  'p2-14': { n: '展覧会-インサイト', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['インサイト', null]] },
  'p2-15': { n: '展覧会-広告作成', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['広告作成', null]] },
  // 旧「展覧会-報告」は全表示系共通の報告フォーム 'p60-13'「問題を報告する」に統合（2026-07-24）。
  // P3 クリエイター
  'p3': { n: 'クリエイター', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', null]] },
  'p3-1':  { n: '展覧会', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['展覧会一覧', null]] },
  'p3-2':  { n: 'クリエイター-記事',   w: '--w-index',   bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['記事一覧', null]] },
  'p3-3':  { n: 'クリエイター-作品',   w: '--w-index',   bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['作品一覧', null]] },
  'p3-11': { n: 'クリエイター-編集', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['編集', null]] },
  'p3-12': { n: 'クリエイター-インサイト', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['インサイト', null]] },
  'p3-13': { n: 'クリエイター-オーディエンス管理', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['オーディエンス管理', null]] },
  'p3-14': { n: 'クリエイター-ポートフォリオ管理', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['ポートフォリオ管理', null]] },
  'p3-15': { n: 'クリエイター-LIAISON+ コンソール', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['LIAISON+ コンソール', null]] },
  'p3-15-1': { n: 'クリエイター-LIAISON+ コンソール(展覧会)', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['LIAISON+ コンソール', 'kotennavi-p3-15.html'], ['展覧会', null]] },   /* 最後は展覧会名に替わる（pages.js ktnConsoleRender） */
  'p3-16': { n: 'クリエイター-取引デスク', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['取引デスク', null]] },
  'p3-17': { n: 'クリエイター販売代金管理', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['販売代金管理', null]] },
  'p3-18': { n: 'クリエイター-展覧会管理', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['展覧会管理', null]] },
  'p3-19': { n: 'クリエイター-記事管理', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['記事管理', null]] },
  'p3-20': { n: 'クリエイター-作品への問合せ', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['作品への問合せ', null]] },
  'p3-21': { n: 'クリエイター-キャンペーン・特典', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['キャンペーン・特典', null]] },
  // P4 ギャラリー
  'p4': { n: 'ギャラリー', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', null]] },
  'p4-1': { n: 'ギャラリー-展覧会アーカイブ', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['展覧会アーカイブ', null]] },
  'p4-2': { n: 'ギャラリー-記事一覧', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['記事一覧', null]] },
  'p4-11': { n: 'ギャラリー-編集', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['編集', null]] },
  'p4-12': { n: 'ギャラリー-インサイト', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['インサイト', null]] },
  'p4-13': { n: 'ギャラリー-オーディエンス管理', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['オーディエンス管理', null]] },
  'p4-14': { n: 'ギャラリー-インベントリー管理', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['作品インベントリー管理', null]] },
  'p4-15': { n: 'ギャラリー-LIAISON+ コンソール', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['LIAISON+ コンソール', null]] },
  'p4-15-1': { n: 'ギャラリー-LIAISON+ コンソール(展覧会)', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['LIAISON+ コンソール', 'kotennavi-p4-15.html'], ['展覧会', null]] },   /* 最後は展覧会名に替わる（pages.js ktnConsoleRender） */
  'p4-16': { n: 'ギャラリー-取引デスク', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['取引デスク', null]] },
  'p4-17': { n: 'ギャラリー-販売代金管理', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['販売代金管理', null]] },
  'p4-18': { n: 'ギャラリー-展覧会管理', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['展覧会管理', null]] },
  'p4-19': { n: 'ギャラリー-記事管理', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['記事管理', null]] },
  'p4-20': { n: 'ギャラリー-作品への問合せ', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['作品への問合せ', null]] },
  'p4-21': { n: 'ギャラリー-キャンペーン・特典', bc: [['Top', '/'], ['ギャラリー', 'kotennavi-p10-3.html'], ['Gallery SOIL 渋谷', 'kotennavi-p4.html'], ['キャンペーン・特典', null]] },
  // P5 ユーザー
  'p5': { n: 'ユーザー-展覧会カレンダー', bc: [['Top', '/'], ['山田 花子 myページ', null]] },
  'p5-1': { n: 'ユーザー-ウォッチリスト', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['ウォッチリスト', null]] },
  'p5-2': { n: 'ユーザー-チェックイン記録', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['チェックイン記録', null]] },
  'p5-3': { n: 'ユーザー-興味あり！リスト', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['興味あり！リスト', null]] },
  'p5-4': { n: 'ユーザー-myコレクションルーム', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['コレクションルーム', null]] },
  'p5-11': { n: 'ユーザー-編集', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['編集', null]] },
  'p5-12': { n: 'ユーザー-パスワード管理', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['パスワード管理', null]] },
  'p5-13': { n: 'ユーザー-通知設定', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['通知設定', null]] },
  'p5-14': { n: 'ユーザー-購入管理', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['購入管理', null]] },
  'p5-15': { n: 'ユーザー-取引ワークスペース', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['取引ワークスペース', null]] },
  'p5-16': { n: 'ユーザー-問合せ履歴', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['問合せ履歴', null]] },
  'p5-17': { n: 'ユーザー-キャンペーン・クーポン', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['キャンペーン・クーポン', null]] },
  'p5-100': { n: 'ユーザー-退会', bc: [['Top', '/'], ['山田 花子 myページ', '/p5'], ['退会', null]] },
  // P6 作品
  'p6':   { n: '作品詳細',
    bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', null]] },
  'p6-1': { n: 'LIAISON作品',
    bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', null]] },
  'p6-2': { n: 'LIAISON+作品',
    bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', null]] },
  'p6-11': { n: '作品-新規/編集/クローン', bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', 'kotennavi-p6.html'], ['作品を編集', null]] },
  'p6-12': { n: '作品-インサイト', bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', 'kotennavi-p6.html'], ['インサイト', null]] },
  'p6-13': { n: '作品-問合せ', bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', 'kotennavi-p6.html'], ['作品への問合せ', null]] },
  'p6-14': { n: '作品-問合せ管理', bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', 'kotennavi-p6-2.html'], ['この作品への問合せ', null]] },
  'p6-15': { n: '作品-記事管理', bc: [['Top', '/'], ['作品', 'kotennavi-p10-1.html'], ['オノマトペの庭', 'kotennavi-p6.html'], ['記事管理', null]] },
  // P7 記事（投稿者＝クリエイター/ギャラリーの記事一覧を経由。掲載先がgalleryの場合はcreator/田中透→gallery/Gallery SOIL 渋谷へ差し替え）
  'p7': { n: '記事', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['記事一覧', 'kotennavi-p3-2.html'], ['『オノマトペの庭』制作について', null]] },
  'p7-11': { n: '記事-新規/編集', bc: [['Top', '/'], ['クリエイター', 'kotennavi-p10-2.html'], ['田中 透', 'kotennavi-p3.html'], ['記事を編集', null]] },
  // P8 レビュー（レビュー一覧が存在しないため、レビュー対象の展覧会を経由＝p2-1等のサブページと同型）
  'p8': { n: 'レビュー', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['あなたが知らないオノマトペ レビュー', null]] },
  'p8-11': { n: 'レビュー-編集', bc: [['Top', '/'], ['展覧会', 'kotennavi-p10.html'], ['あなたが知らないオノマトペ', 'kotennavi-p2.html'], ['レビューを編集', null]] },
  // P10 検索・特集
  'p10': { n: '検索-展覧会', bc: [['Top', '/'], ['展覧会を探す', null]] },
  'p10-1': { n: '検索-作品', bc: [['Top', '/'], ['作品を探す', null]] },
  'p10-2': { n: '検索-クリエイター', bc: [['Top', '/'], ['クリエイターを探す', null]] },
  'p10-3': { n: '検索-ギャラリー', bc: [['Top', '/'], ['ギャラリーを探す', null]] },
  /* P10-4〜P10-7 は P10〜P10-3 それぞれの特集（追174-80）。パンくずも〈Top › {対象} › 特集〉＝
     親は検索ハブ（展覧会=/p10・作品=/p10-1・クリエイター=/p10-2・ギャラリー=/p10-3）で、
     P2/P3/P4/P6 のカテゴリリンクと同じ先を指す。旧「Top › 特集(/feature) › 展覧会」は廃止した
     ＝/feature は実体のないURLで、4系をまとめるハブページも作らないため。 */
  'p10-4': { n: '特集-展覧会', bc: [['Top', '/'], ['展覧会を探す', 'kotennavi-p10.html'], ['エリア・ジャンルから探す', null]] },
  /* 軸ページ。末尾は軸名（例「東京都の展覧会」）なので pages.js が軸切替のたびに書き換える */
  'p10-4-2': { n: '特集-展覧会-軸', bc: [['Top', '/'], ['展覧会を探す', 'kotennavi-p10.html'], ['エリア・ジャンルから探す', 'kotennavi-p10-4.html'], ['東京都の展覧会', null]] },
  /* 年間ランキング（展覧会）。末尾は年（例「2026年のランキング」）なので pages.js が年切替のたびに書き換える。
     中間層はp10-8（種別横断のランキングハブ）＝追174-131でp10-4-1/5-1/6-1/7-1の4枚とも
     ここに統一（旧・追174-84は「所属先の種別ハブを経由させる」方針だったが、p10-5/p10-6が
     クロスリンク網から除外され（追174-130）参照先として不適切になったため、4枚とも
     symmetryを優先してp10-8に統一する判断に変更） */
  'p10-4-1': { n: '特集-展覧会-年間ランキング', bc: [['Top', '/'], ['ランキング', 'kotennavi-p10-8.html'], ['2026年のランキング', null]] },
  /* 場所×アーカイブ。親の軸ページ（/exhibitions/{slug}）を経由する5階層。
     末尾「アーカイブ」は固定で、4つ目の軸名だけ pages.js が書き換える */
  'p10-4-3': { n: '特集-展覧会-軸アーカイブ', bc: [['Top', '/'], ['展覧会を探す', 'kotennavi-p10.html'], ['エリア・ジャンルから探す', 'kotennavi-p10-4.html'], ['東京都の展覧会', 'kotennavi-p10-4-2.html'], ['アーカイブ', null]] },
  /* ジャンル軸。末尾はジャンル名（例「写真の展覧会」）なので pages.js が軸切替のたびに書き換える */
  'p10-4-4': { n: '特集-展覧会-ジャンル軸', bc: [['Top', '/'], ['展覧会を探す', 'kotennavi-p10.html'], ['エリア・ジャンルから探す', 'kotennavi-p10-4.html'], ['写真の展覧会', null]] },
  /* 行きやすさ軸。末尾は軸名（例「お子さまと行ける展覧会」）なので pages.js が軸切替のたびに書き換える */
  'p10-4-5': { n: '特集-展覧会-アクセシビリティ軸', bc: [['Top', '/'], ['展覧会を探す', 'kotennavi-p10.html'], ['エリア・ジャンルから探す', 'kotennavi-p10-4.html'], ['お子さまと行ける展覧会', null]] },
  'p10-5': { n: '特集-作品', bc: [['Top', '/'], ['作品を探す', 'kotennavi-p10-1.html'], ['ジャンル・LIAISONから探す', null]] },
  'p10-6': { n: '特集-クリエイター', bc: [['Top', '/'], ['クリエイターを探す', 'kotennavi-p10-2.html'], ['ジャンル・開催状況から探す', null]] },
  'p10-7': { n: '特集-ギャラリー', bc: [['Top', '/'], ['ギャラリーを探す', 'kotennavi-p10-3.html'], ['エリアから探す', null]] },
  /* 年間ランキング（追174-81 で索引から切り出した3枚）。中間層はp10-8に統一（追174-131・
     理由はp10-4-1のコメント参照）。末尾は年（例「2026年のランキング」）なので pages.js が
     年切替のたびに書き換える */
  'p10-5-1': { n: '特集-作品-年間ランキング', bc: [['Top', '/'], ['ランキング', 'kotennavi-p10-8.html'], ['2026年のランキング', null]] },
  'p10-6-1': { n: '特集-クリエイター-年間ランキング', bc: [['Top', '/'], ['ランキング', 'kotennavi-p10-8.html'], ['2026年のランキング', null]] },
  'p10-7-1': { n: '特集-ギャラリー-年間ランキング', bc: [['Top', '/'], ['ランキング', 'kotennavi-p10-8.html'], ['2026年のランキング', null]] },
  /* ギャラリーのエリア軸ページ（2026-09-25新設・handoff 追174-177）。P10-4-2と同じ動的タイトル方式＝
     末尾は軸ごとの県名（例「東京都のギャラリー」）なので pages.js の syncBc() が軸切替のたびに書き換える */
  'p10-7-2': { n: '特集-ギャラリー-軸', bc: [['Top', '/'], ['ギャラリーを探す', 'kotennavi-p10-3.html'], ['エリアから探す', 'kotennavi-p10-7.html'], ['東京都のギャラリー', null]] },
  /* ランキングのハブ（種別横断）。パンくずは Top › ランキングの2階層。
     旧・追174-84は本体4枚（p10-4-1/5-1/6-1/7-1）のパンくずにこのハブを経由させない方針
     だったが、追174-131でその方針を撤回し4枚とも中間層をこのハブに統一した。 */
  'p10-8': { n: 'ランキング', bc: [['Top', '/'], ['ランキング', null]] },
  // P11 認証・申込
  'p11': { n: 'ログイン', bc: [['Top', '/'], ['ログイン', null]] },
  'p11-1': { n: 'ユーザー新規登録', bc: [['Top', '/'], ['新規ユーザー登録', null]] },
  'p11-2': { n: 'クリエイター機能申込', bc: [['Top', '/'], ['クリエイター機能申込', null]] },
  'p11-3': { n: 'ギャラリー機能申込', bc: [['Top', '/'], ['ギャラリー機能申込', null]] },
  'p11-4': { n: 'LIAISON+ 利用申請', bc: [['Top', '/'], ['LIAISON+ 利用申請', null]] },
  'p11-11': { n: 'ログイン-パスワードを忘れた方', bc: [['Top', '/'], ['パスワードをお忘れの方', null]] },
  'p11-12': { n: 'ログインパスワード再設定', bc: [['Top', '/'], ['パスワードの再設定', null]] },
  'p11-21': { n: 'ユーザー新規登録-アカウント仮登録完了', bc: [['Top', '/'], ['仮登録の完了', null]] },
  'p11-22': { n: 'ユーザー新規登録-メールアドレス確認完了', bc: [['Top', '/'], ['メールアドレスの確認', null]] },
  'p11-23': { n: 'ユーザー新規登録-パスワード設定', bc: [['Top', '/'], ['パスワードの設定', null]] },
  // P60 ガイド・法的（番号は docs/sitemap.md を正とする）
  'p60': { n: 'ご利用ガイド', bc: [['Top', '/'], ['ご利用ガイド', null]] },
  'p60-1': { n: '展覧会情報を探したい方', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['展覧会情報を探したい方', null]] },
  'p60-2': { n: '展覧会情報を掲載したい方', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['展覧会情報を掲載したい方', null]] },
  'p60-3': { n: '広告を出したい方', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['広告を出したい方', null]] },
  'p60-4': { n: 'よくある質問-一般', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['よくある質問(一般編)', null]] },
  'p60-5': { n: 'よくある質問-ユーザー編', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['よくある質問(ユーザー編)', null]] },
  'p60-6': { n: 'よくある質問-クリエイター編', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['よくある質問(クリエイター編)', null]] },
  'p60-7': { n: 'よくある質問-ギャラリー編', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['よくある質問(ギャラリー編)', null]] },
  'p60-8': { n: '個展なびとは', bc: [['Top', '/'], ['個展なびとは', null]] },
  'p60-9': { n: '利用規約', bc: [['Top', '/'], ['利用規約', null]] },
  'p60-18': { n: 'LIAISON+ 利用規約', bc: [['Top', '/'], ['LIAISON+ 利用規約', null]] },
  'p60-10': { n: 'プライバシーポリシー', bc: [['Top', '/'], ['プライバシーポリシー', null]] },
  // 掲載内容に関する対応方針（公開用・docs/moderation-policy.md の要約・2026-09-27）
  'p60-16': { n: '掲載内容に関する対応方針', bc: [['Top', '/'], ['掲載内容に関する対応方針', null]] },
  'p60-17': { n: 'スマホで個展なびを使う', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['スマホで個展なびを使う', null]] },
  'p60-11': { n: '問合せ', bc: [['Top', '/'], ['問合せ', null]] },
  'p60-12': { n: 'サービス機能改善要望', bc: [['Top', '/'], ['サービス機能改善要望', null]] },
  'p60-13': { n: '問題を報告する', bc: [['Top', '/'], ['問題を報告する', null]] },
  // 修正依頼＝展覧会・クリエイター・ギャラリー共通の中立フォーム（旧 p2-16 を 2026-09-27 に移設・統合）
  'p60-14': { n: '修正依頼', bc: [['Top', '/'], ['修正依頼', null]] },
  // アクセス制御の受け皿（層B/C）。「要ログイン」「見つかりません」の2状態を1ページで返す（追174-22）
  'p60-15': { n: 'ページを表示できません', bc: [['Top', '/'], ['ページを表示できません', null]] },
  // P61 お知らせ
  'p61': { n: 'お知らせ一覧', bc: [['Top', '/'], ['お知らせ一覧', null]] },
  'p61-1': { n: 'ニュース', bc: [['Top', '/'], ['お知らせ一覧', 'kotennavi-p61.html'], ['新機能「LIAISON+」提供開始のお知らせ', null]] },
  'p60-21': { n: 'ガイド-編集', bc: [['Top', '/'], ['ご利用ガイド', 'kotennavi-p60.html'], ['ガイドの編集', null]] },
  'p61-11': { n: 'ニュース-新規/編集/クローン', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['ニュース管理', 'kotennavi-p90-30.html'], ['ニュースを作成', null]] },   /* 管理者だけのページ＝ニュース管理（P90-30）から開く（2026.11.23） */
  // P70 LIAISONガイド
  'p70': { n: 'LIAISON とは', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', null]] },
  'p70-1': { n: 'LIAISON-作品出品ガイド', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['作品出品ガイド', null]] },
  'p70-2': { n: 'LIAISON+-作品販売ガイド', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['作品販売ガイド', null]] },
  'p70-3': { n: '作品購入までの流れ', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['作品購入までの流れ', null]] },
  'p70-4': { n: '送料・配送について', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['送料・配送について', null]] },
  'p70-5': { n: '送料一覧', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['送料一覧', null]] },
  'p70-6': { n: '特定商取引法に基づく表示', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['特定商取引法に基づく表示', null]] },
  'p70-7': { n: 'LIAISON+ のサービス利用料について', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['LIAISON+ のサービス利用料について', null]] },
  'p70-8': { n: 'ギャラリーへの説明ガイド', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['ギャラリーへの説明ガイド', null]] },
  'p70-9': { n: '作品画像撮影ガイド', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['作品画像撮影ガイド', null]] },
  'p70-11': { n: 'LIAISON+-取引ガイド(購入者編)', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['取引ガイド(購入者編)', null]] },
  'p70-12': { n: 'LIAISON+-取引ガイド(出品者編)', bc: [['Top', '/'], ['LIAISON・LIAISON+ とは', '/p70'], ['取引ガイド(出品者編)', null]] },
  // P90 管理者
  'p90': { n: '管理者メニュー', bc: [['Top', '/'], ['管理者メニュー', null]] },
  'p90-1': { n: '管理者-ユーザー管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['ユーザー管理', null]] },
  'p90-1-1': { n: '管理者-ユーザー新規/編集/クローン', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['ユーザー管理', 'kotennavi-p90-1.html'], ['管理者を新規作成', null]] },
  'p90-2': { n: '管理者-クリエイター/ギャラリー機能申込管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['クリエイター/ギャラリー機能申込管理', null]] },
  'p90-2-1': { n: '管理者-クリエイター/ギャラリー機能申込審査', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['クリエイター/ギャラリー機能申込管理', 'kotennavi-p90-2.html'], ['審査', null]] },
  'p90-3': { n: '管理者-コンテンツ管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['コンテンツ管理', null]] },
  'p90-4': { n: '管理者-本日開始・公開展覧会のSNS告知', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['本日開始・公開展覧会のSNS告知', null]] },
  'p90-5': { n: '管理者-展覧会の確認・新規作成', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['展覧会の確認・新規作成', null]] },
  'p90-32': { n: '管理者-規約の管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['規約の管理', null]] },   /* 2026.12.21 新設 */
  'p90-6': { n: '管理者-コンテンツサマリー', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['コンテンツサマリー', null]] },
  'p90-7': { n: '管理者-クリエイター管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['クリエイター管理', null]] },
  'p90-8': { n: '管理者-ギャラリー管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['ギャラリー管理', null]] },
  'p90-9': { n: '管理者-メールテンプレート管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['メールテンプレート管理', null]] },
  'p90-10': { n: '管理者-ダッシュボード', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['ダッシュボード', null]] },
  'p90-11': { n: '管理者-LIAISON+ 利用申請管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['LIAISON+ 利用申請管理', null]] },
  'p90-11-1': { n: '管理者-LIAISON+ 利用申請審査', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['LIAISON+ 利用申請管理', 'kotennavi-p90-11.html'], ['審査', null]] },
  'p90-12': { n: '管理者-LIAISON+ コンソール', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['LIAISON+ コンソール', null]] },
  'p90-13': { n: '管理者-取引管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['取引管理', null]] },
  'p90-14': { n: '管理者-販売代金管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['販売代金管理', null]] },
  'p90-15': { n: '管理者-LIAISON+ 出品者一覧', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['LIAISON+ 出品者一覧', null]] },
  'p90-16': { n: '管理者-作品購入ユーザー一覧', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['作品購入ユーザー一覧', null]] },
  'p90-19': { n: '管理者-トップページの管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['トップページの管理', null]] },
  'p90-20': { n: '管理者-LIAISON+ の設定', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['LIAISON+ の設定', null]] },   /* 2026.12.03 に「料率・キャンペーン管理」から改名（取引の期限・注意行為の目安・お知らせの時期・個別の適用も入っているため） */
  'p90-18': { n: '管理者-お知らせ・やることの文言管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['お知らせ・やることの文言管理', null]] },
  'p90-30': { n: '管理者-ニュース管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['ニュース管理', null]] },
  'p90-31': { n: '管理者-招待券プレゼント管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['招待券プレゼント管理', null]] },   /* 2026.12.04 新設 */
  'p90-31-1': { n: '管理者-招待券プレゼント', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['招待券プレゼント管理', 'kotennavi-p90-31.html'], ['招待券プレゼント', null]] },
  'p90-24': { n: '管理者-Q&A 管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['Q&A 管理', null]] },
  'p90-21': { n: '管理者-問合せ・報告', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['問合せ・報告', null]] },
  'p90-13-1': { n: '管理者-対応待ちの詳細', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['取引管理', 'kotennavi-p90-13.html'], ['対応待ちの詳細', null]] },   /* 2026.12.08 新設（中身は P90-21-1 と同じ） */
  'p90-25': { n: '管理者-Admin への依頼', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['Admin への依頼', null]] },   /* 2026.12.07 に P90-21 のタブから独立（欠番の P90-25 を使う） */
  'p90-21-1': { n: '管理者-問合せ・報告の詳細', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['問合せ・報告', 'kotennavi-p90-21.html'], ['問合せ・報告の詳細', null]] },
  'p90-22': { n: '管理者-更新の記録', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['更新の記録', null]] },
  'p90-29': { n: '管理者-管理者マニュアル', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['管理者マニュアル', null]] },
  'p90-28': { n: '管理者-操作の記録', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['操作の記録', null]] },
  'p90-23': { n: '管理者-作品管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['作品管理', null]] },
  'p90-17': { n: '管理者-検索・特集管理', bc: [['Top', '/'], ['管理者', 'kotennavi-p90.html'], ['検索・特集管理', null]] },
};

/* ページID → 表示名（パンくず登録名）。外部（p60-11 の問い合わせ元表示等）から参照するための公開アクセサ。 */
KTN.pageName = function (id) { return (PAGES[id] && PAGES[id].n) || id || ''; };

/* ══════════════════════════════════
   ヘルパー — HTML生成
══════════════════════════════════ */
function hib(iconK, label, id = '', action = '') {
  const idAttr = id ? ' id="' + id + '"' : '';
  let actAttr = '';
  let oc = '';
  if (action === 'interest') {
    actAttr = ' data-action="interest"';
    oc = ` onclick="handleAction(this,'interest');event.preventDefault()"`;
  } else if (action === 'watch') {
    actAttr = ' data-action="watch"';
  }
  return '<button class="ktn-hib"' + idAttr + actAttr + oc + '><span class="ktn-hib__icon">' + ic16(iconK) + '</span><span class="ktn-hib__lbl">' + label + '</span></button>';
}
function sep() { return `<div class="ktn-hdr-sep"></div>`; }

/* ── シェアボタン生成（モーダルを開くだけ） ── */
function shareBtn() {
  return `<button class="ktn-hib" onclick="doShare()" aria-label="シェア">
      ${ic16('share')}<span class="ktn-hib__lbl">シェア</span>
    </button>
  </div>`;
}
function owbtn(iconK, label, onclick = '') {
  const oc = onclick ? ` onclick="${onclick}"` : '';
  return `<button class="ktn-hdr-owbtn"${oc}>${ic(iconK)}<span>${label}</span></button>`;
}
let ddSeq = 0;
function dd(label, items, noChevron = false) {
  const id = 'dd' + (++ddSeq);
  const chv = noChevron ? '' : `<svg class="chv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${I.chev}</svg>`;
  return `<div class="ktn-ddw"><button class="ktn-ddbtn" onclick="toggleDD('${id}',this)">${label}${chv}</button><div class="ktn-ddmenu" id="${id}">${items}</div></div>`;
}
function ddMore(items) { return dd('…', items, true); }
function ddi(iconK, label, danger = false, onclick = '', extraCls = '') {
  const oc = onclick ? ` onclick="closeAllPanels();${onclick}"` : '';
  const cls = 'ktn-ddi' + (danger ? ' danger' : '') + (extraCls ? ' ' + extraCls : '');
  return `<button class="${cls}"${oc}>${ic(iconK)}${label}</button>`;
}
function ddSep() { return `<div class="ktn-dd-sep"></div>`; }
/* 管理者専用ブロックの見出しラベル（非クリック・セクション区切り。管理者メニュー＝オーナーメニューの
   スーパーセット内で「ここから下は管理者専用」を明示する。項目自体は ktn-ddi--admin extraCls で識別）。 */
function ddLabel(text) { return `<div class="ktn-dd-label">${text}</div>`; }
/* 今いるページ自身を指すメニュー項目（クリックしても無意味な自己参照リンク防止・単一ソース）。
   通常のリンク付き ddi() の代わりに、非活性＋「現在のページ」タグ表示にする。 */
function ddiCurrent(iconK, label) {
  return `<button class="ktn-ddi ktn-ddi--current" disabled>${ic(iconK)}<span class="ktn-ddi__lbl">${label}</span><span class="ktn-ddi__tag">現在のページ</span></button>`;
}
/* オーナーメニュー項目生成の共通口：curPage が targetPage と一致する場合のみ ddiCurrent() に差し替える。
   extraCls はサービス識別等の見た目モディファイア（例：ktn-ddi--lp）。自己参照時は ddiCurrent の
   グレーアウト表示を優先し extraCls は付けない。 */
function ddiP(curPage, targetPage, iconK, label, onclick, extraCls = '') {
  return curPage === targetPage ? ddiCurrent(iconK, label) : ddi(iconK, label, false, onclick, extraCls);
}

/* 「問題を報告する」＝全表示系ページ共通の報告フォーム P60-13 へ from/type 文脈付きで遷移（単一ソース）。
   ページ固有の報告ページ（旧 p2-17 等）は作らず、対象種別を type で受け渡して p60-13 側で理由select を出し分ける。 */
const REPORT_TYPE = {
  p2: 'exhibition', 'p2-1': 'exhibition', 'p2-2': 'exhibition', 'p2-3': 'exhibition', 'p2-4': 'exhibition', 'p2-5': 'exhibition', 'p2-5-1': 'exhibition', 'p2-6': 'exhibition',
  p3: 'creator', 'p3-1': 'creator', 'p3-2': 'creator', 'p3-3': 'creator',
  p4: 'gallery', 'p4-1': 'gallery', 'p4-2': 'gallery',
  p6: 'artwork', 'p6-1': 'artwork', 'p6-2': 'artwork',
  p7: 'article', p8: 'review'
};
/* ── ページの管理（オーナー）申込への受け渡し（2026-09-27）──
   修正依頼（P60-14）・問題報告（P60-13）の中で、クリエイター・ギャラリーのときだけ「このページのご本人の方へ」を出し、
   クリエイター機能（P11-2）／ギャラリー機能（P11-3）の申込へ ?claim=<元のページ>&via=<fix|report> で渡す。
   申込フォームは「既存の掲載ページ」欄に元のページを入れた状態で開く（ゲストはログイン・登録を挟んでも ?return= で戻る）。
   オーナーの有無に関係なく同じように出す（有無は閲覧者にも申込者にも見せない）。
   本番：?claim にはクリエイター・ギャラリーの固有IDを渡し、申込者の「申告」として扱う（事務局の確認後に差し替え）。 */
KTN.CLAIM_PAGES = {
  creator: { label: 'クリエイター', to: 'このページのご本人の方へ', apply: 'kotennavi-p11-2.html', href: 'kotennavi-p3.html', url: 'https://koten-navi.com/p3', name: '田中 透', meta: '油彩・現代美術', thumb: 'linear-gradient(145deg,#8aaa6a,#4a7a2a)' },
  gallery: { label: 'ギャラリー', to: 'このギャラリーの運営者の方へ', apply: 'kotennavi-p11-3.html', href: 'kotennavi-p4.html', url: 'https://koten-navi.com/p4', name: 'Gallery SOIL 渋谷', meta: '東京・渋谷', thumb: 'linear-gradient(135deg,#4a6878,#2a4858)' }
};
KTN.claimUrl = function (from, type, via) {
  var c = KTN.CLAIM_PAGES[type];
  return c ? './' + c.apply + '?claim=' + encodeURIComponent(from || '') + '&via=' + (via || '') : '';
};
/* ゲストが「管理を申し込む」を押したとき：機能申込はログインが必要なので、申込フォームへは行かず
   ログインの案内（KTN.action.show('claim')）を出す。ログイン・新規登録のあとは、元のページを引き継いだ申込フォームへ直接進む
   （検索ゲートと同じ＝戻り先そのものを申込フォームにする）。 */
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest && e.target.closest('[data-claim-link]');
  if (!a || (window.ktnState || {}).role !== 'guest') return;
  e.preventDefault();
  var u = new URL(a.href, location.href);
  if (KTN._authPrepare) KTN._authPrepare('claim', u.pathname.split('/').pop() + u.search);
  KTN.action.show('claim');
});
/* 申込フォーム側：?claim を読み、既存の掲載ページ欄にカードと値を入れる。expectType＝そのフォームのロール */
KTN.applyClaim = function (leadId, inputId, expectType) {
  var q = new URLSearchParams(location.search);
  var from = q.get('claim');
  if (!from) return null;
  var type = (typeof REPORT_TYPE !== 'undefined' && REPORT_TYPE[from]) || '';
  if (type !== expectType) return null;
  var c = KTN.CLAIM_PAGES[type];
  var lead = document.getElementById(leadId);
  if (lead) {
    lead.innerHTML = '<p class="ktn-content-lead__label">管理を申し込むページ</p>' +
      '<a class="ktn-content-lead__card" href="' + c.href + '" target="_blank" rel="noopener">' +
        '<span class="ktn-content-lead__thumb ktn-content-lead__thumb--' + type + '" style="background:' + c.thumb + '"></span>' +
        '<span class="ktn-content-lead__body">' +
          '<span class="ktn-content-lead__name"><span class="cb cb-person cb-' + type + '">' + type + '</span>' + c.name + '</span>' +
          '<span class="ktn-content-lead__meta">' + c.meta + '</span>' +
        '</span>' +
      '</a>' +
      '<p class="ktn-content-lead__note">' + ({ fix: '修正依頼', report: '問題の報告' }[q.get('via')] || '掲載ページ') + 'から引き継いだページです。別のページの場合は、下の欄を書き換えてください。</p>' +
      /* 判断の前提を先に伝える（どのページにも同じ一般的な書き方＝オーナーの有無は分からない・2026-09-27） */
      '<p class="ktn-content-lead__note">お申込みの内容を事務局で確認のうえ、このページを引き継げるかどうかを判断します。すでに別の方が管理しているページの場合など、ご希望に沿えないことがあります。</p>';
    lead.hidden = false;
  }
  var input = document.getElementById(inputId);
  if (input) input.value = c.url + '(' + c.name + ')';
  return { from: from, type: type, via: q.get('via') || '' };
};

/* 「修正を依頼する」＝展覧会・クリエイター・ギャラリーのみ（作品・記事は対象外）。P60-14 に ?from&type で文脈を渡す（2026-09-27） */
const FIX_TYPES = ['exhibition', 'creator', 'gallery'];
function fixItem(page) {
  const type = REPORT_TYPE[page];
  if (FIX_TYPES.indexOf(type) < 0) return '';
  const href = './kotennavi-p60-14.html?from=' + encodeURIComponent(page) + '&type=' + type;
  return ddi('fix', '修正を依頼する', false, "location.href='" + href + "'") + ddSep();
}
function reportItem(page) {
  const type = REPORT_TYPE[page] || 'other';
  const href = './kotennavi-p60-13.html?from=' + encodeURIComponent(page) + '&type=' + type;
  return `<button class="ktn-ddi danger" onclick="location.href='${href}'">${ic('warn')}問題を報告する</button>`;
}

/* P5（myページ）全サブページ共通「設定」dd（単一ソース） */
/* myメニュー（旧「設定」メニュー・2026-10-12 改名）。myページの本人の操作をまとめる */
function p5SettingsMenuItems() {
  /* 購入管理（p5-14）は1回以上の購入歴があるユーザーにのみ出す（KTN.hasPurchaseHistory）。
     ヘッダーの「LIAISON+要対応」ボタンは要対応件数=0だと出ないため、それだけがp5-14への
     唯一の導線だと0件時に迷子になる。設定メニューに常設のルートを確保する（2026.08.21）。 */
  var purchaseItem = KTN.hasPurchaseHistory ? ddi('shop', '購入管理', false, "location.href='./kotennavi-p5-14.html'") : '';
  return ddi('edit', 'プロフィール編集', false, "location.href='./kotennavi-p5-11.html'") +
    ddi('key', 'パスワード管理', false, "location.href='./kotennavi-p5-12.html'") +
    ddi('bell', '通知設定', false, "location.href='./kotennavi-p5-13.html'") +
    purchaseItem +
    ddi('sales', 'キャンペーン・クーポン', false, "location.href='./kotennavi-p5-17.html'") +
    ddi('msg', '問合せ履歴', false, "location.href='./kotennavi-p5-16.html'") + ddSep() +
    ddi('trash', '退会', true, "location.href='./kotennavi-p5-100.html'") + ddSep() +
    ddi('logout', 'ログアウト', false, "location.href='./kotennavi-p1.html'");
}

/* P5 管理者メニュー（設定メニューの全項目を含むスーパーセット＋管理者専用項目・p2/p3/p4と同一設計）。
   設定メニューは「利用者に今見えているメニュー」を管理者が把握するための表示、実際の操作は
   管理者専用ブロック（ktn-ddi--admin＝左アクセント＋「管理者専用」ラベル）から行う動線を維持する。
   「強制退会」はP2/P3/P4/P6の「削除」と違い、設定メニュー（本人操作）側に対応する「退会」とは別物の
   管理者専用アクション（本人の退会操作をバイパスする強制執行）のため、オーナー/設定メニュー項目の直後には
   出さず、他の管理者専用項目と同じ ktn-ddi--admin ブロック内に留める（2026.08.21・ユーザー指摘
   「p5の強制退会は管理者専用」により、削除の位置統一〔追74〕から本項目のみ除外・元の配置へ戻した）。 */
function p5AdminMenuItems() {
  /* 「編集」＝P90-1-1（ユーザー新規/編集/クローン）の編集で開く（2026-11-01 に結線） */
  var admin = ddi('edit', '編集', false, "location.href='./kotennavi-p90-1-1.html?uid=U-10007'", 'ktn-ddi--admin') +
    ddSep() +
    ddi('trash', '強制退会', true, '', 'ktn-ddi--admin');
  return p5SettingsMenuItems() + ddSep() + ddLabel('管理者専用') + admin;
}

/* P2＝展覧会の「LIAISON 展示設定・作品管理」ルーティング。p2-11（編集フォーム）の選択中ラジオ→
   p2（トップ）のバッジ状態→どちらも無ければ liaison 扱いの順にフォールバックして振り分ける。
   リエゾンは全展覧会のデフォルト（「利用しない」状態は存在しない・2026.08.26確定）。 */
function p2GotoWorks() {
  var radio = document.querySelector('input[name="p211liaison"]:checked');
  var badge = document.getElementById('p2LiaisonBadge');
  var state = 'liaison';
  if (radio) {
    state = radio.value; // 'liaison' | 'plus'
  } else if (badge) {
    state = badge.classList.contains('li-plus') ? 'plus' : 'liaison';
  }
  location.href = state === 'plus' ? './kotennavi-p2-12-1.html' : './kotennavi-p2-12.html';
}
window.p2GotoWorks = p2GotoWorks;

/* 展覧会の会期・確認状態（デモ用グローバル状態）。setPeriod()/setLiaison()（p2.html）・
   setConfirmed()/toggleLiaisonMode()（p2-11.html）が直接プロパティを書き換えてから ktnRender() を呼ぶ。 */
KTN.exh = { phase: 'during', confirmed: true, publishArrived: true, liaison: 'plus', salesOver: false, articles: 'yes', works: 'yes', draft: false, exhibited: true };
KTN.exh.term = ['2026-02-18', '2026-03-05'];   /* デモの展覧会の会期（P2「あなたが知らないオノマトペ」・本番は展覧会のデータ） */
/* 日付の範囲（2026-12-24 ユーザー判断・日付の欄はサイトで同じ考え方）：KTN.today()＝今日（YYYY-MM-DD）。
   チェックイン日＝会期の初日〜今日（会期が終わっていれば会期の終わり）。会期の外の日付を入れられると、会期中にチェックインした人に渡すチェックインクーポンの決まりが崩れるため */
KTN.today = function () { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
KTN.ciRange = function (from, to) { var t = KTN.today(), max = to && to < t ? to : t; return { min: from || '', max: max }; };
KTN.ciDateErr = function (v, r) { if (!v) return 'チェックイン日を選んでください。'; if ((r.min && v < r.min) || v > r.max) return 'チェックイン日は、会期の中の今日までの日付(' + (r.min ? r.min.replace(/-/g, '.') + '〜' : '') + r.max.replace(/-/g, '.') + ')を選んでください。'; return ''; };
/* 発送可能日＝今日〜発送期限。購入を確定する時点では支払いの日が決まっていないので、上限は「会期終了の◯日後」と「今日から◯日後」（支払いがいちばん早い場合）の遅い方＝発送期限より後にならない日（P90-20 の取引の期限・KTN.txnDl） */
KTN.shipReadyRange = function (exhEnd) {
  var dl = KTN.txnDl(), add = function (iso, n) { var t = new Date(iso + 'T00:00:00'); t.setDate(t.getDate() + n); var z = function (x) { return (x < 10 ? '0' : '') + x; }; return t.getFullYear() + '-' + z(t.getMonth() + 1) + '-' + z(t.getDate()); };
  var t = KTN.today(), a = exhEnd ? add(exhEnd, dl.shipEnd) : '', b = add(t, dl.shipPay);
  return { min: t, max: a > b ? a : b };
};
/* 今日より後を選べない日付の欄（生年月日など）＝ data-max-today を付ける */
document.addEventListener('DOMContentLoaded', function () { [].forEach.call(document.querySelectorAll('input[type=date][data-max-today]'), function (el) { el.max = KTN.today(); }); });
/* 申込の確認のお願い（S-M-06・S-M-09）の返信の期限＝送った日から30日（2026-12-25 ユーザー判断）。期限の7日前にリマインダー（A-M-14・NT-41）、期限が来たら取り下げにして本人確認の情報を削除（A-M-15・NT-42）。
   引数は 'YYYY.M.D' か 'YYYY-MM-DD'（時刻があってもよい）。返すのは 'YYYY.MM.DD' */
KTN.APPLY_REPLY_DAYS = 30;
KTN.applyReplyDeadline = function (sent) {
  var m = String(sent || '').match(/(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/), t = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
  t.setDate(t.getDate() + KTN.APPLY_REPLY_DAYS); var z = function (n) { return (n < 10 ? '0' : '') + n; };
  return t.getFullYear() + '.' + z(t.getMonth() + 1) + '.' + z(t.getDate());
};
KTN.ciClamp = function (v, r) { return r.min && v < r.min ? r.min : v > r.max ? r.max : v; };
function ktnExhState() {
  var e = KTN.exh || {};
  var num;
  if (e.phase === 'after') num = 3;
  else if (e.phase === 'before' && !e.confirmed) num = 1;
  else num = 2;
  return { num: num, phase: e.phase, confirmed: e.confirmed, publishArrived: e.publishArrived, liaison: e.liaison, salesOver: e.salesOver, articles: e.articles, works: e.works, draft: e.draft };
}
function ktnSetExh(key, val, btn) {
  if (val === 'true') val = true;
  else if (val === 'false') val = false;
  KTN.exh[key] = val;
  if (btn) {
    document.querySelectorAll('[data-exh-key="' + key + '"]').forEach(function (b) {
      b.classList.toggle('on', b === btn);
    });
  }
  if (typeof ktnRender === 'function') ktnRender();
  ktnLiaisonGate();
}
/* ── 作品管理（P2-12・P2-12-1）は、展覧会の確認が済んでから（2026-11-04 ユーザー指示）──
   確認前（KTN.exh.confirmed＝false）は、管理のボックスの中を入力できないようにし、上に「確認待ち」と、確認が済むと使えるようになるまでの手順を出す。
   下書き（確認依頼をまだしていない）ときは、手順の①が「まだ」になる。本番は API でも、確認前の展覧会への作品の登録を止める */
function ktnLiaisonGate() {
  var page = window.ktnState && window.ktnState.page;
  if (page !== 'p2-12' && page !== 'p2-121') return;
  var wrap = document.querySelector('.ktn-mgmt-wrap'); if (!wrap) return;
  var e = KTN.exh || {}, gated = !e.confirmed, old = document.getElementById('ktnLiaisonGate');
  if (old) old.remove();
  wrap.classList.toggle('is-gated', gated);
  wrap.setAttribute('aria-disabled', gated ? 'true' : 'false');
  wrap.querySelectorAll('input,select,textarea,button').forEach(function (el) {
    if (gated) { if (!el.hasAttribute('data-gate-off')) { el.setAttribute('data-gate-off', el.disabled ? '1' : '0'); el.disabled = true; } }
    else if (el.hasAttribute('data-gate-off')) { el.disabled = el.getAttribute('data-gate-off') === '1'; el.removeAttribute('data-gate-off'); }
  });
  if (!gated) return;
  var draft = !!e.draft, admin = window.ktnState.role === 'admin';
  wrap.insertAdjacentHTML('beforebegin', '<div class="ktn-liaison-gate" id="ktnLiaisonGate" role="note">' +
    '<p class="ktn-liaison-gate__head"><span class="ktn-review-status ktn-review-status--pending">' + (draft ? '下書き' : '確認待ち') + '</span>この展覧会は、まだ事務局の確認が済んでいないため、作品の登録・展示の設定はできません。</p>' +
    '<ol class="ktn-liaison-gate__steps">' +
      '<li class="' + (draft ? '' : 'is-done') + '">展覧会を保存して確認依頼する' + (draft ? '(まだ)' : '(済)') + '</li>' +
      '<li>事務局が内容を確認する(開催場所・出展クリエイターのページとのリンク付けなど。日数をいただく場合があります)</li>' +
      '<li>確認が済むと、メール「展覧会の内容を確認しました」でお知らせします。この画面で作品の登録・展示の設定ができるようになります</li>' +
    '</ol>' +
    '<p class="ktn-liaison-gate__foot">展覧会の内容を直すときは <a class="ktn-guide-link" href="./kotennavi-p2-11.html">展覧会の編集 →</a>' + (admin ? '　管理者の確認も展覧会の編集(管理者の欄)で行います。' : '') + '</p></div>');
}
window.ktnLiaisonGate = ktnLiaisonGate;
/* ── 規約の変更への同意＝ログインのとき（2026-11-07 ユーザー判断・現行の個展なびと同じ）──
   ・施行日の1か月前にメールとニュースで知らせる（P60-9 第11条＝法的な根拠。一度もサイトに来ない人にもこれで効く）。
     何が変わったかは、そのお知らせ（ニュース）に書く＝同意の画面には変更点を別に書かない（1か所で書いて直す・ユーザー指摘）
   ・発生日のあと、ログインのとき（ログインしたままの人は、最初にサイトを開いたとき）に同意の画面を出す。
     全員＝利用規約（P60-9）、LIAISON+ が承認されている人＝LIAISON+ 利用規約（P60-18）も。変わった規約だけを並べる
   ・変わった規約に全部同意したら進む。どれか1つでも同意しなければ、ログインしない（ログアウト）。退会には進めない。
     進行中の取引は、取引の期限に従う（P60-9 第11条・P11-4 第12条）
   デモ：デモバー「規約」（sessionStorage 'ktn-terms-demo'＝ok／site／both）。版・発生日・お知らせは、管理者が規約を改定したときのデータ */
KTN.TERMS = {
  site: { name: '利用規約', version: 2, effective: '2026.12.01', url: './kotennavi-p60-9.html', news: './kotennavi-p61-1.html' },
  liaison: { name: 'LIAISON+ 利用規約', version: 2, effective: '2026.12.01', url: './kotennavi-p60-18.html', news: './kotennavi-p61-1.html' }
};
/* ── 規約の版（2026-12-21 ユーザー指示「ガイドの編集 → 版の発行」「下書ではなく版のバージョンで管理」）──
   ・本文は版ごとに持つ。ガイドの編集（P60-21・A だけ）で直した本文は「次の版の本文」になり、規約の管理（P90-32）で版を発行すると、
     その版の本文になる。発行したあとも、A は本文（誤字の直しなど）を直せる（2026.12.22 ユーザー判断＝A だけの操作なので・操作の記録に残る）。
     発行の内容（施行日・同意を求めるか・変更点）は、お知らせとメールで公開する約束なので、発行したら直さない（変えるときは新しい版を発行して知らせ直す・同じ日のユーザー判断）
   ・公開のページは、施行された版のうち一番新しい版の本文を出す。施行の前の版（予定）があるときは「○から改定されます」の帯
   ・版は通し番号（第1版・第2版…）。発行するまでは番号が増えず（何度保存しても同じ番号）、発行したときに固定される（2026.12.22 ユーザー指示）
   ・?ver=番号 で、その版の本文を見られる（P90-32 の「この版の本文を見る」・規約の変更のお知らせから）
   デモ：見本の版＋P90-32 で発行した版（sessionStorage 'ktn-p9032-hist'）・次の版の本文（'ktn-p9032-next'）。本文そのものはデモでは同じ */
KTN.TERMS_DOCS = { 'p60-9': 'site', 'p60-18': 'liaison', 'p60-10': 'privacy' };
/* 規約ごとの名前・ページ・お知らせの対象（利用規約とプライバシーポリシー＝サイト利用者全員＝お知らせのニュースのタブに出る／LIAISON+ 利用規約＝クリエイター・ギャラリー） */
KTN.TERMS_INFO = { site: { name: '利用規約', page: 'p60-9', target: 'all' }, liaison: { name: 'LIAISON+ 利用規約', page: 'p60-18', target: 'cg' }, privacy: { name: 'プライバシーポリシー', page: 'p60-10', target: 'all' } };
/* 1か月後の日（'2026.12.22' → '2027.01.22'・月末は次の月の末日に寄せる） */
KTN.termsAddMonth = function (v) {
  var m = String(v || '').match(/^(\d{4})\.(\d{2})\.(\d{2})/); if (!m) return '';
  var y = +m[1], mo = +m[2] + 1, d = +m[3]; if (mo > 12) { mo = 1; y++; }
  var last = new Date(y, mo, 0).getDate(); if (d > last) d = last;
  var z = function (n) { return (n < 10 ? '0' : '') + n; }; return y + '.' + z(mo) + '.' + z(d);
};
/* 1か月前の日（告知の期限＝施行日の1か月前・月末は前の月の末日に寄せる） */
KTN.termsSubMonth = function (v) {
  var m = String(v || '').match(/^(\d{4})\.(\d{2})\.(\d{2})/); if (!m) return '';
  var y = +m[1], mo = +m[2] - 1, d = +m[3]; if (mo < 1) { mo = 12; y--; }
  var last = new Date(y, mo, 0).getDate(); if (d > last) d = last;
  var z = function (n) { return (n < 10 ? '0' : '') + n; }; return y + '.' + z(mo) + '.' + z(d);
};
/* その版の告知のニュース（お知らせの側に terms＝「規約:版」を持つ＝キャンペーンと同じ。1つの版につなぐニュースは1つ） */
KTN.termsNewsOf = function (k, v) { return ((KTN.NOTICES && KTN.NOTICES.news) || []).filter(function (n) { return n.terms === k + ':' + v; })[0] || null; };
/* 改定のお知らせ（ニュース）の下書き＝お知らせの作成（P61-11）で「つなぐ規約の版」を選んだときに入れる（2026-12-22） */
KTN.termsNewsDraft = function (k, x) {
  var I = KTN.TERMS_INFO[k]; if (!I || !x) return null;
  var ja = function (v) { var m = String(v || '').match(/^(\d{4})\.(\d{2})\.(\d{2})/); return m ? m[1] + '年' + (+m[2]) + '月' + (+m[3]) + '日' : v; };
  return { target: I.target, title: I.name + 'の改定のお知らせ(' + ja(x.eff) + '施行)',
    body: I.name + 'を改定し、' + ja(x.eff) + 'に施行いたします(' + KTN.termsVer(x.v) + ')。\n\n■ 主な変更点\n' + (x.what || '') + '\n\n■ 施行日\n' + ja(x.eff) + '\n\n' +
      (x.consent ? '施行日以降に初めてログインされたときに、改定後の' + I.name + 'への同意をお願いいたします。ご同意いただけない場合は、ログインいただけません。\n\n' : '') +
      '改定後の全文につきましては、' + I.name + 'のページ(https://koten-navi.com/' + I.page + ')をご確認ください。' };
};
/* 規約の版につないで保存したお知らせ（デモ：sessionStorage 'ktn-terms-news'。pages.js が KTN.NOTICES.news に足す。同じ id は置き換える） */
KTN.termsNewsStore = function (n) {
  var a = []; try { a = JSON.parse(sessionStorage.getItem('ktn-terms-news') || '[]'); } catch (e) {}
  if (n) {
    a = a.filter(function (x) { return x.id !== n.id; }); a.unshift(n);
    try { sessionStorage.setItem('ktn-terms-news', JSON.stringify(a)); } catch (e) {}
    if (KTN.NOTICES && KTN.NOTICES.news) { KTN.NOTICES.news = KTN.NOTICES.news.filter(function (x) { return x.id !== n.id; }); KTN.NOTICES.news.unshift(n); }
  }
  return a;
};
KTN.TERMS_SEED = {
  site: [{ v: 2, first: '2026.11.04 10:00', text: '2026.11.18 16:00', eff: '2026.12.01', consent: true, what: '第9条の2・第9条の3(規約の変更への同意)・第11条を足した', by: 'U-90001', at: '2026.11.20 10:00' },
         { v: 1, first: '2026.07.20 10:00', text: '2026.08.20 15:00', eff: '2026.08.23', consent: false, what: '制定', by: 'U-90001', at: '2026.08.23 09:00' }],
  liaison: [{ v: 2, first: '2026.11.10 10:00', text: '2026.11.19 11:00', eff: '2026.12.01', consent: true, what: '第12条(規約の変更と同意)を足した', by: 'U-90001', at: '2026.11.20 10:05' },
            { v: 1, first: '2026.09.15 10:00', text: '2026.10.08 17:00', eff: '2026.10.11', consent: false, what: '制定(サービス利用料 10% 均一)', by: 'U-90001', at: '2026.10.11 09:00' }],
  privacy: [{ v: 1, first: '2026.07.20 10:00', text: '2026.08.20 15:00', eff: '2026.08.23', consent: false, what: '制定', by: 'U-90001', at: '2026.08.23 09:00' }]
};
function ktnTermsStore(key, val) { try { if (val === undefined) return JSON.parse(sessionStorage.getItem(key) || '{}'); sessionStorage.setItem(key, JSON.stringify(val)); } catch (e) { return {}; } }
/* 版の一覧（新しい順） */
KTN.termsHist = function (k) {
  var ov = (ktnTermsStore('ktn-p9032-edit')[k]) || {};   /* 発行した版を直した内容（施行日・同意・変更点・本文を最後に直した日時 text・直した日と管理者） */
  return (ktnTermsStore('ktn-p9032-hist')[k] || []).filter(function (x) { return typeof x.v === 'number'; }).concat(KTN.TERMS_SEED[k] || []).map(function (x) {
    var o = ov[x.v]; if (!o) return x; var y = {}; Object.keys(x).forEach(function (n) { y[n] = x[n]; }); Object.keys(o).forEach(function (n) { y[n] = o[n]; }); return y;
  });
};
KTN.termsEdit = function (k, v, patch) { var o = ktnTermsStore('ktn-p9032-edit'); o[k] = o[k] || {}; var c = o[k][v] || {}; Object.keys(patch).forEach(function (n) { c[n] = patch[n]; }); o[k][v] = c; ktnTermsStore('ktn-p9032-edit', o); };
KTN.termsVer = function (v) { return v ? '第' + v + '版' : ''; };
/* 版の日付（2026-12-22 ユーザー指示）：最初の編集日＝その版の本文を最初に保存した日。
   制定日（第1版）・改定日（第2版から）＝その版を発行した日（規約を定めた日）。未発行の版は最終更新日（最後に保存した日）。日付だけを見せる */
KTN.termsDay = function (t) { return String(t || '').slice(0, 10); };
KTN.termsFixLabel = function (x) { return x && x.v === 1 ? '制定日' : '改定日'; };
KTN.termsDates = function (x, next) { if (!x) return ''; return '最初の編集日 ' + KTN.termsDay(x.first || x.text || x.at) + '・' + (next ? '最終更新日 ' + KTN.termsDay(x.at) : KTN.termsFixLabel(x) + ' ' + KTN.termsDay(x.at)); };
KTN.termsToday = function () { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '.' + z(d.getMonth() + 1) + '.' + z(d.getDate()); };
/* 現行版（施行された版のうち一番新しい版）と、予定の版（施行の前の版） */
KTN.termsCurrent = function (k) { var t = KTN.termsToday(); return KTN.termsHist(k).filter(function (x) { return x.eff <= t; })[0] || {}; };
KTN.termsPlanned = function (k) { var t = KTN.termsToday(); return KTN.termsHist(k).filter(function (x) { return x.eff > t; })[0] || null; };
/* 次の版の本文（ガイドの編集で保存したもの・まだ発行していない）。val＝null で消す */
/* 見本の未発行の版（2026-12-22 ユーザー指示＝現行版のあとに編集して、まだ発行していない版のデモ）。
   利用規約の第3版＝12-19 に直した第6条・第6条の2。この画面で発行したり保存したりしたら、見本ではなく画面の記録を使う */
KTN.TERMS_NEXT_SEED = { site: { v: 3, first: '2026.12.15 10:20', at: '2026.12.19 18:40', by: 'U-90001', what: '第6条(関係者からの依頼による修正・非公開)と第6条の2(掲載についての関係者の了解)を足した' } };
KTN.termsNext = function (k, val) {
  var o = ktnTermsStore('ktn-p9032-next');
  if (val === undefined) { var x = k in o ? o[k] : KTN.TERMS_NEXT_SEED[k]; return x && typeof x.v === 'number' ? x : null; }
  o[k] = val || 0;   /* 発行して空にしたときは 0 を残す（見本の未発行の版が戻ってこないように） */
  ktnTermsStore('ktn-p9032-next', o);
};
/* 次の版の番号＝発行した版の番号＋1。発行するまでは、何度保存しても同じ番号（2026-12-22 ユーザー指示） */
KTN.termsNextVer = function (k) { var nx = KTN.termsNext(k); return nx ? nx.v : ((KTN.termsHist(k)[0] || {}).v || 0) + 1; };
function ktnTermsDateJa(v) { var m = String(v || '').match(/^(\d{4})\.(\d{2})\.(\d{2})$/); return m ? m[1] + '年' + (+m[2]) + '月' + (+m[3]) + '日' : v; }
/* 規約のページ（P60-9・P60-18・P60-10）：タイトルの上に、表示している版と、改定の予定・ほかの版への行き先を出す */
function ktnTermsVerBanner(page) {
  var k = KTN.TERMS_DOCS[page], inner = document.querySelector('.p70-title-band__inner'); if (!k || !inner) return;
  var cur = KTN.termsCurrent(k), plan = KTN.termsPlanned(k), all = KTN.termsHist(k);
  var want = +((location.search.match(/[?&]ver=(\d+)/) || [])[1] || 0), show = want && all.filter(function (x) { return x.v === want; })[0];
  var self = './kotennavi-' + page + '.html', html;
  if (show && show.v !== cur.v) {
    var i = all.indexOf(show), next = all[i - 1];
    html = show.eff > KTN.termsToday()
      ? 'これは <strong>' + KTN.termsVer(show.v) + '</strong>の本文です。' + ktnTermsDateJa(show.eff) + 'に施行されます(それまでは' + KTN.termsVer(cur.v) + 'が現行版です)。'
      : 'これは <strong>' + KTN.termsVer(show.v) + '</strong>(' + ktnTermsDateJa(show.eff) + '〜' + (next ? ktnTermsDateJa(next.eff) + 'の前日' : '') + ')の本文です。現在は施行されていません。';
    html += ' <a class="ktn-guide-link" href="' + self + '">現行版を見る →</a>';
  } else {
    html = '<strong>' + KTN.termsVer(cur.v) + '</strong>(' + ktnTermsDateJa(cur.eff) + '施行)';
    if (plan) html += '　' + ktnTermsDateJa(plan.eff) + 'から改定されます。 <a class="ktn-guide-link" href="' + self + '?ver=' + plan.v + '">新しい版を見る →</a>';
  }
  /* 制定・改定の日付（タイトルの上の小さな表示と、末尾の「制定：…／改定：…」）も版のデータから出す（2026-12-22）。
     表示している版（?ver= のときはその版）の改定日・施行日。発行していない版の日付は出さない。規約の本文の中の日付（付則など）は対象外 */
  var sv = show || cur, est = all.filter(function (x) { return x.v === 1; })[0];
  var ym = function (t) { var m = String(t || '').match(/^(\d{4})\.(\d{2})/); return m ? m[1] + '年' + (+m[2]) + '月' : ''; };
  var up = document.querySelector('.p70-head__updated');
  if (up && est) up.textContent = ym(est.at) + ' 制定' + (sv.v > 1 ? '・' + ym(sv.at) + ' 改定' : '');
  [].forEach.call(document.querySelectorAll('[data-terms-dates]'), function (p) {
    if (!est) return;
    p.innerHTML = '制定：' + ktnTermsDateJa(KTN.termsDay(est.at)) + (sv.v > 1 ? '<br>改定：' + ktnTermsDateJa(KTN.termsDay(sv.at)) : '') + '(' + KTN.termsVer(sv.v) + '・' + ktnTermsDateJa(sv.eff) + '施行)';
  });
  var el = document.getElementById('ktnTermsVer');
  if (!el) { el = document.createElement('p'); el.id = 'ktnTermsVer'; el.className = 'ktn-terms-ver'; inner.insertBefore(el, inner.firstChild); }
  el.classList.toggle('is-other', !!(show && show.v !== cur.v) || !!plan);
  el.innerHTML = html;
}
document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { var p = window.ktnState && window.ktnState.page; if (p && KTN.TERMS_DOCS[p]) ktnTermsVerBanner(p); }, 0); });
/* 同意の画面を出さないページ（ログイン〔ログインのボタンのあとに出す〕・新規登録・規約を読むページ・退会） */
var KTN_TERMS_SKIP = ['p11', 'p11-1', 'p11-12', 'p11-23', 'p60-9', 'p60-18', 'p60-10', 'p11-4', 'p5-100', 'p61-1'];
function ktnTermsState() { try { return sessionStorage.getItem('ktn-terms-demo') || 'ok'; } catch (e) { return 'ok'; } }
function ktnTermsSet(v) { try { sessionStorage.setItem('ktn-terms-demo', v); } catch (e) {} }
function ktnTermsIsSeller() { return /creator|gallery/.test(String(window.ktnState && window.ktnState.role || '')); }   /* デモ：クリエイター・ギャラリー＝LIAISON+ が承認されている人 */
function ktnTermsLoggedIn() { var r = String(window.ktnState && window.ktnState.role || ''); return r && r !== 'guest' && r !== 'admin'; }
/* 同意がまだの規約（デモ：site＝利用規約だけ、both＝利用規約と LIAISON+ 利用規約〔承認されている人だけ〕） */
function ktnTermsPending(seller) { var st = ktnTermsState(); return st === 'site' ? ['site'] : st === 'both' ? (seller ? ['site', 'liaison'] : ['site']) : []; }
function ktnTermsGate() {
  var page = window.ktnState && window.ktnState.page;
  ktnTermsDbar();
  var mm = document.getElementById('ktnTermsModal');
  if (!ktnTermsLoggedIn() || KTN_TERMS_SKIP.indexOf(page) >= 0) { if (mm && !window.ktnTermsAfter) mm.hidden = true; return; }
  var keys = ktnTermsPending(ktnTermsIsSeller());
  if (keys.length) ktnTermsOpen(keys); else if (mm) mm.hidden = true;
}
function ktnTermsOpen(keys) {
  var m = document.getElementById('ktnTermsModal');
  if (!m) {
    m = document.createElement('div');
    m.className = 'p211-modal ktn-terms-modal';
    m.id = 'ktnTermsModal';
    m.hidden = true;
    document.body.appendChild(m);
    m.addEventListener('change', function () {
      var all = [].slice.call(m.querySelectorAll('[data-terms-check]'));
      document.getElementById('ktnTermsAgree').disabled = !all.every(function (c) { return c.checked; });
    });
    m.addEventListener('click', function (e) {
      if (e.target.id === 'ktnTermsAgree') {
        m.hidden = true; ktnTermsSet('ok');
        KTN.toast('変更後の規約へのご同意を承りました');
        if (typeof window.ktnTermsAfter === 'function') { window.ktnTermsAfter('ok'); return; }
        ktnTermsGate();
        return;
      }
      if (e.target.closest('[data-terms-logout]')) {   /* どれか1つでも同意しない＝ログインしない（ログアウト）。退会には進めない */
        m.hidden = true;
        if (typeof window.ktnTermsAfter === 'function') { window.ktnTermsAfter('logout'); return; }   /* ログインの画面（P11）＝ログインしないでとどまる */
        KTN.toast('ログアウトしました。変更後の規約にご同意いただくと、再度ログインいただけます');
        setTimeout(function () { location.href = './kotennavi-p11.html'; }, 900);   /* デモ：ログインの画面へ。本番はログアウトの API のあと */
      }
    });
  }
  var T = KTN.TERMS, two = keys.length > 1;
  var atLogin = window.ktnState && window.ktnState.page === 'p11';   /* ログインの画面＝まだログインしていないので「ログアウト」の言葉を出さない */
  m.innerHTML = '<div class="p211-modal__overlay"></div>' +
    '<div class="p211-modal__box ktn-terms-modal__box" role="dialog" aria-modal="true" aria-labelledby="ktnTermsTtl">' +
    '<p class="p211-modal__title" id="ktnTermsTtl">規約が変わりました</p>' +
    '<p class="ktn-terms-modal__date">引き続きご利用いただくには、変更後の' + (two ? '規約(' + keys.length + 'つ)' : T[keys[0]].name) + 'へのご同意が必要です。変更内容につきましては、お知らせをご確認ください。</p>' +
    keys.map(function (k) {
      var t = T[k];
      return '<div class="ktn-terms-modal__sec"><p class="ktn-terms-modal__lead">' + t.name + '(' + KTN.termsVer(t.version) + '・施行日 ' + t.effective + ')</p>' +
        '<p class="ktn-terms-modal__link"><a class="ktn-guide-link" href="' + t.news + '" target="_blank" rel="noopener">変更のお知らせを見る →</a>　<a class="ktn-guide-link" href="' + t.url + '" target="_blank" rel="noopener">全文を見る →</a></p>' +
        '<label class="ktn-terms-modal__check"><input type="checkbox" data-terms-check="' + k + '"><span>変更後の' + t.name + 'を確認し、同意します</span></label></div>';
    }).join('') +
    '<p class="p211-modal__note">' + (two ? 'いずれか一方でもご同意いただけない場合は' : 'ご同意いただけない場合は') + '、ログインいただけません(' + (atLogin ? '' : 'ログアウトいたします。') + 'ログインせずにご覧いただけるページは、引き続きご覧いただけます)。</p>' +
    '<div class="p211-modal__foot ktn-terms-modal__foot">' + (atLogin ? '<button type="button" class="ktn-op-btn" data-terms-logout>同意しない</button>' : '<button type="button" class="ktn-op-btn" data-terms-logout>同意しない(ログアウト)</button>') + '' +
      '<button type="button" class="ktn-op-btn ktn-op-btn--primary" id="ktnTermsAgree" disabled>同意して続ける</button></div></div>';
  m.hidden = false;
}
/* デモバー「規約」：同意済／利用規約が変わった／LIAISON+ の規約も（どのページにも） */
/* ══ LIAISON+ での購入停止（購入者）の表示（2026-11-18 ユーザー確認）══
   購入停止＝その人だけ、LIAISON+ の購入の申込ができない。デモは sessionStorage（デモバー）。本番はアカウントの状態から。
   作品の出品停止（出品者）は 2026.11.29 にやめた（後工程からの仕様変更＝LIAISON は申込が要らないので出品者を止める仕組みが合わない・作品の報告などへの対応は作品の非公開 → 展覧会の非公開でほぼ足りる・いきなり厳しくせず管理者が手で対応する）。
   seller は互換のため常に false を返す */
KTN.stopState = function () { var g = function (k) { try { return window.sessionStorage.getItem(k) === '1'; } catch (e) { return false; } }; return { seller: false, buyer: g('ktnBuyerStop') }; };
var KTN_STOP_BUYER_PAGES = ['p6-2', 'p5-14'];
function ktnStopNote(html) { return '<div class="ktn-work-hidden-note ktn-stop-note" role="note">' + html + '</div>'; }
/* 展覧会の公開のページで、LIAISON の印と作品への入口を出すのは「公開中の作品が1点以上」のときだけ（2026-11-22 ユーザー確認）。
   LIAISON はすべての展覧会の標準（追108）で、オーナーが選ぶものではない。作品が0点の展覧会は、印・「作品」のタブ・案内の帯・右の作品へのリンク・タグの LIAISON を出さない。
   デモ：デモバー「オンラインの作品：あり／なし（0点）」（sessionStorage ktnExhNoWorks）。本番は公開中の出品の件数で決める */
var KTN_PUBLIC_EXH_PAGES = ['p2', 'p2-1', 'p2-2', 'p2-3', 'p2-4', 'p2-5', 'p2-5-1'];
function ktnNoWorksApply() {
  var page = window.ktnState && window.ktnState.page; if (KTN_PUBLIC_EXH_PAGES.indexOf(page) < 0) return;
  var no = false; try { no = window.sessionStorage.getItem('ktnExhNoWorks') === '1'; } catch (e) {}
  /* デモバー：公開のページから見える状態は「作品なし（0点）／LIAISON／LIAISON+」の3つ＝1つのグループにまとめる（2026-11-22 ユーザー指摘＝「LIAISON+」と「なし」を同時に選べると矛盾する）。
     既にある LIAISON のボタンの前に「なし（0点）」を足し、見出しを「オンラインの作品」にする */
  var bar = document.getElementById('dbar') || document.querySelector('.dbar');
  if (bar && !document.getElementById('ktnNoWorksBtn')) {
    var lis = bar.querySelectorAll('.dbtn-liaison, [data-exh-key="liaison"]');
    if (lis.length) {
      var sep = lis[0].previousElementSibling; if (sep && sep.classList.contains('dbar-sep')) sep.textContent = 'オンラインの作品：';
      lis[0].insertAdjacentHTML('beforebegin', '<button class="dbtn' + (no ? ' on' : '') + '" id="ktnNoWorksBtn">なし(0点)</button>');
      if (no) [].forEach.call(lis, function (b) { b.classList.remove('on'); });
      document.getElementById('ktnNoWorksBtn').addEventListener('click', function () { try { window.sessionStorage.setItem('ktnExhNoWorks', '1'); } catch (x) {} location.reload(); });
      /* LIAISON／LIAISON+ を押したら「なし」を外す（そのボタンの切り替えはそのまま動く） */
      [].forEach.call(lis, function (b) { b.addEventListener('click', function () {
        try { window.sessionStorage.setItem('ktnExhNoWorks', '0'); } catch (x) {}
        KTN.exh.works = 'yes'; document.getElementById('ktnNoWorksBtn').classList.remove('on');
        document.body.classList.remove('is-no-works'); var em = document.querySelector('.ktn-stop-empty'), gr = document.getElementById('p25Grid'); if (em) em.remove(); if (gr) gr.hidden = false;
      }, true); });
    }
  }
  if (no) KTN.exh.works = 'no';
  if (!no) return;
  document.body.classList.add('is-no-works');
  if ((page === 'p2-5' || page === 'p2-5-1') && !document.querySelector('.ktn-stop-empty')) {
    var grid = document.getElementById('p25Grid'); if (grid) { grid.hidden = true; grid.insertAdjacentHTML('beforebegin', '<p class="ktn-stop-empty">この展覧会では、現在オンラインで公開している作品はありません。</p>'); }
  }
  ktnNoWorksView();
}
/* P2-5／P2-5-1 に、公開中の作品が0点のとき直接来た場合（2026-11-22 ユーザー提案）：
   入口は出さないので、来るのは古いリンク・ブックマーク・打ち込みだけ。公開期間の外（2026.07.18）と同じに扱う＝
   一般の人（ゲスト・ログイン）＝サイト共通の404（P60-15「見つかりません」・HTTP 404・展覧会の存在は伝えない）／
   オーナー・管理者＝ページを見せ、上にプレビューの帯（なぜ一般に出ていないか）。役割を替えるたびに描き直す（ヘッダーの描き直しから呼ぶ） */
function ktnNoWorksView() {
  var page = window.ktnState && window.ktnState.page;
  if ((page !== 'p2-5' && page !== 'p2-5-1') || !document.body.classList.contains('is-no-works')) return;
  var r = window.ktnState.role, canSee = r === 'user+creator' || r === 'user+gallery' || r === 'admin';
  var main = document.querySelector('.ktn-main'), old = document.getElementById('ktnNoWorks404');
  if (old) old.remove();
  if (main) [].forEach.call(main.children, function (x) { if (x.hasAttribute('data-nf-hid')) { x.hidden = false; x.removeAttribute('data-nf-hid'); } });
  var band = document.getElementById('p25PreviewBand');
  if (!canSee) {
    if (band) band.hidden = true;
    if (main) {
      [].forEach.call(main.children, function (x) { if (!x.hidden) { x.hidden = true; x.setAttribute('data-nf-hid', '1'); } });
      main.insertAdjacentHTML('afterbegin', '<div class="ktn-stop-page" id="ktnNoWorks404"><p class="ktn-stop-page__t">お探しのページは見つかりませんでした。</p>' +
        '<p class="ktn-demo-note">(デモ)本番では、このURLはサイト共通の404(P60-15「見つかりません」・HTTP 404)になります。公開中の作品が0点の展覧会の作品一覧は、一般の方には公開しません。</p>' +
        '<p><a class="ktn-action-btn" href="./kotennavi-p60-15.html?case=gone">404 の画面を見る →</a></p></div>');
    }
    return;
  }
  if (band) {
    band.hidden = false;
    var lb = document.getElementById('p25PreviewBadgeLabel'), ds = document.getElementById('p25PreviewDesc');
    if (lb) lb.textContent = '非公開(作品0点)';
    if (ds) ds.textContent = '公開中の作品が0点のため、このページは一般の方には表示されません(404)。作品を出品すると公開されます。出品者と管理者だけが見られます。';
    [].forEach.call(band.querySelectorAll('.p25-preview-band__period, .p25-preview-band__note'), function (x) { x.hidden = true; });
  }
}
function ktnStopApply() {
  var page = window.ktnState && window.ktnState.page, st = KTN.stopState();
  ktnNoWorksApply();
  /* デモバー */
  var bar = document.getElementById('dbar') || document.querySelector('.dbar')   /* P2 のデモバーは id が無い */;
  if (bar && !document.getElementById('ktnStopDbar')) {
    var g = function (key, label, on) { return '<span class="dbar-sep">' + label + '：</span><button class="dbtn' + (on ? '' : ' on') + '" data-stop-demo="' + key + ':0">なし</button><button class="dbtn' + (on ? ' on' : '') + '" data-stop-demo="' + key + ':1">あり</button>'; };
    var h = '';
    if (KTN_STOP_BUYER_PAGES.indexOf(page) >= 0) h += g('ktnBuyerStop', '購入停止', st.buyer);
    if (h) { bar.insertAdjacentHTML('beforeend', '<span id="ktnStopDbar"></span>' + h);
      bar.addEventListener('click', function (e) { var b = e.target.closest('[data-stop-demo]'); if (!b) return; var p = b.dataset.stopDemo.split(':'); try { window.sessionStorage.setItem(p[0], p[1]); } catch (x) {} location.reload(); }); }
  }
  if (st.buyer && KTN_STOP_BUYER_PAGES.indexOf(page) >= 0) {
    document.body.classList.add('is-buyer-stopped');
    if (page === 'p6-2') {
      var ab = document.getElementById('p62ApplyBtn');
      if (ab) { ab.setAttribute('aria-disabled', 'true'); ab.classList.add('is-stop-disabled'); ab.insertAdjacentHTML('afterend', '<p class="ktn-stop-inline">現在、LIAISON+ でのご購入のお申込みをお受けできません。ご不明な点につきましては、お問い合わせください。</p>'); }
    } else if (page === 'p5-14') {
      var w2 = document.querySelector('.ktn-mgmt-wrap .ktn-mgmt-head'); if (w2) w2.insertAdjacentHTML('afterend', ktnStopNote('<strong>現在、LIAISON+ でのご購入のお申込みを停止しています。</strong>進んでいるお取引は、これまでどおりお手続きいただけます。ご不明な点につきましては、お問い合わせください。'));
    }
  }
}
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.is-stop-disabled'); if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation(); KTN.toast('現在、LIAISON+ でのご購入のお申込みをお受けできません');
}, true);
window.ktnStopApply = ktnStopApply;
function ktnTermsDbar() {
  var bar = document.getElementById('dbar'); if (!bar || document.getElementById('ktnTermsDbar')) return;
  /* ロールを切り替えられないページ（ガイド・規約など＝デモではゲストの表示）には出さない。押しても同意の画面が出ず、紛らわしいため */
  if (!bar.querySelector('[onclick*="setR("]') && !(window.ktnState && window.ktnState.page === 'p11')) return;
  /* 管理者だけのページ（P90 系・P61-11 など＝KTN.ADMIN_PAGE にあるページ）には出さない。管理者は規約の同意の対象ではない（ユーザーのロールを持たない）ので、押しても何も変わらないため（2026-11-17） */
  var pg = window.ktnState && window.ktnState.page; if (pg && KTN.ADMIN_PAGE && KTN.ADMIN_PAGE[pg]) return;
  var cur = ktnTermsState();
  var L = [['ok', '同意済'], ['site', '利用規約が変わった'], ['both', 'LIAISON+ の規約も']];
  bar.insertAdjacentHTML('beforeend', '<span class="dbar-sep" id="ktnTermsDbar">規約：</span>' + L.map(function (x) {
    return '<button class="dbtn' + (x[0] === cur ? ' on' : '') + '" data-terms-demo="' + x[0] + '">' + x[1] + '</button>'; }).join(''));
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-terms-demo]'); if (!b) return;
    ktnTermsSet(b.dataset.termsDemo);
    bar.querySelectorAll('[data-terms-demo]').forEach(function (x) { x.classList.toggle('on', x === b); });
    var m = document.getElementById('ktnTermsModal'); if (m) m.hidden = true;
    ktnTermsGate();
  });
}
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && typeof ktnTermsGate === 'function') ktnTermsGate(); });
window.ktnTermsGate = ktnTermsGate;
window.ktnTermsOpen = ktnTermsOpen;
/* 展覧会のリエゾン+コンソールへのリンク（data-console-link）：見ている人がギャラリーなら P4-15-1、クリエイターなら P3-15-1（P2-12-1 など・2026-11-05） */
function ktnConsoleLinks() { var r = String(window.ktnState && window.ktnState.role || ''); document.querySelectorAll('[data-console-link]').forEach(function (a) { a.setAttribute('href', 'kotennavi-' + (r.indexOf('gallery') >= 0 ? 'p4-15-1' : 'p3-15-1') + '.html?ex=a1'); }); }
/* 作成・編集の画面（ヘッダーのメニューを出さないページ）の一覧 */
KTN.EDIT_NO_MENU = ['p2-11', 'p6-11', 'p3-11', 'p4-11', 'p5-11', 'p5-12', 'p5-13', 'p61-11', 'p2-12', 'p2-121', 'p5-100'];   /* P5-100（退会）も入力の途中の画面＝ガイドだけ（2026.12.02） */
/* ── 画面の下の削除（P6-11 作品＝オーナー・編集のとき／P61-11 お知らせ＝管理者・編集のとき・2026-11-04）。P2-11 は pages.js（確認前・確認済で分ける）── */
function ktnEditDelete() {
  var page = window.ktnState && window.ktnState.page, role = window.ktnState && window.ktnState.role;
  if (page !== 'p6-11') return;   /* P61-11 は、ページの中の「このお知らせを削除する」（理由つき・2026.11.23）だけにする＝2つ出ていた（2026.12.02 ユーザー指摘） */
  var area = document.getElementById('ktnEditDelete');
  if (!area) {
    var wrap = document.querySelector('.ktn-mgmt-wrap'); if (!wrap) return;
    wrap.insertAdjacentHTML('afterend', '<div class="p211-delete" id="ktnEditDelete" hidden><p class="p211-delete__title"></p><p class="p211-delete__desc"></p><button type="button" class="ktn-op-btn ktn-op-btn--sm ktn-op-btn--danger-outline"></button></div>');
    area = document.getElementById('ktnEditDelete');
    area.querySelector('button').addEventListener('click', function () {
      if (page === 'p61-11') {
        KTN.adminDelete({ kind: 'お知らせ', name: (document.getElementById('p6111Title') || {}).value || 'このお知らせ', note: '削除すると元に戻せません。お知らせ一覧と、トップの帯・あなた宛から消えます。送ったメールは取り消せません。理由は操作の記録に残ります。',
          onDone: function (x) { if (KTN.auditRecord) KTN.auditRecord('削除', { t: 'notice', name: (document.getElementById('p6111Title') || {}).value || '' }, KTN.reasonText(x)); setTimeout(function () { location.href = './kotennavi-p61.html'; }, 900); } });
        return;
      }
      var m = document.getElementById('ktnEditDeleteModal');
      if (!m) {
        document.body.insertAdjacentHTML('beforeend', '<div class="p211-modal" id="ktnEditDeleteModal" hidden><div class="p211-modal__overlay" data-ed-close></div><div class="p211-modal__box" role="dialog" aria-modal="true">' +
          '<p class="p211-modal__title">この作品を削除しますか？</p><p class="p211-modal__note">作品「オノマトペの庭」を削除します。削除すると元に戻せません(過去に購入の申込があった作品は、取引の記録のために事務局に残ります)。</p>' +
          '<div class="p211-modal__foot"><button class="ktn-op-btn" type="button" data-ed-close>キャンセル</button><button class="ktn-op-btn ktn-op-btn--danger" type="button" data-ed-ok>削除する</button></div></div></div>');
        m = document.getElementById('ktnEditDeleteModal');
        m.addEventListener('click', function (e) {
          if (e.target.closest('[data-ed-close]')) { m.hidden = true; return; }
          if (e.target.closest('[data-ed-ok]')) { m.hidden = true; KTN.toast('作品を削除しました(デモ)'); var r = window.ktnState.role; setTimeout(function () { location.href = r === 'gallery' ? './kotennavi-p4-14.html' : './kotennavi-p3-14.html'; }, 900); }
        });
      }
      m.hidden = false;
    });
  }
  var eb = document.getElementById('dbarEdit'), editing = !!(eb && eb.classList.contains('on'));
  var who = page === 'p61-11' ? role === 'admin' : (role === 'creator' || role === 'gallery');
  area.hidden = !(editing && who);
  if (area.hidden) return;
  /* 作品：出品中（申込あり・取引の途中を含む）と取引完了は削除できない（2026-11-04 ユーザー指示）。出品中は、先に展示設定・作品管理で出品を外す */
  var st = page === 'p6-11' ? (window.p611State || {}) : {}, locked = !!(st.listed || st.locked);
  area.querySelector('.p211-delete__title').textContent = page === 'p61-11' ? 'このお知らせを削除する' : 'この作品を削除する';
  var dsc = area.querySelector('.p211-delete__desc');
  if (page === 'p61-11') dsc.textContent = '削除すると元に戻せません。削除の理由は操作の記録に残ります。';
  else if (st.listed) dsc.innerHTML = '展覧会に出品中の作品は、削除できません。先に <a class="ktn-guide-link" href="./kotennavi-p2-12-1.html">展示設定・作品管理 →</a> で出品を外してください(申込があるときは、取引が終わるまで外せません)。';
  else if (st.locked) dsc.textContent = 'オンラインで取引が終わった作品は、削除できません(購入者のコレクションに残るため)。';
  else dsc.textContent = '削除すると元に戻せません。';
  var b = area.querySelector('button'); b.textContent = page === 'p61-11' ? 'このお知らせを削除する' : 'この作品を削除する'; b.disabled = locked;
}
window.ktnEditDelete = ktnEditDelete;
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#dbarNew,#dbarEdit,#dbarClone')) setTimeout(ktnEditDelete, 0); });
/* デモバー（P2-12・P2-12-1）：下書き／確認待ち／確認済 */
window.ktnConfirmDemo = function (m, btn) { KTN.exh.draft = m === 'draft'; ktnSetExh('confirmed', m === 'ok'); document.querySelectorAll('[data-confirm-demo]').forEach(function (b) { b.classList.toggle('on', b === btn); }); };
window.ktnExhState = ktnExhState;
window.ktnSetExh = ktnSetExh;

/* creator/gallery本人のLIAISON+申込状態（デモ用グローバル状態・P3/P4共通）。
   本人確認・口座登録を伴うアカウント単位の申込（p11-4）で、展覧会単位のリエゾン設定（KTN.exh.liaison）とは別軸。
   デモバーの「リエゾン+：申請済／未申請」ボタンが ktnSetLP() を呼ぶ。 */
KTN.lp = { applied: true };
function ktnLPApplied() {
  return !!(KTN.lp && KTN.lp.applied);
}
function ktnSetLP(val, btn) {
  KTN.lp.applied = (val === 'true');
  if (btn) {
    document.querySelectorAll('.dbtn-lp').forEach(function (b) {
      b.classList.toggle('on', b === btn);
    });
  }
  /* 申込の有無でロールアイコンの「やること」の数字も変わるので、サイドバーを含めて描き直す */
  if (typeof renderAll === 'function') renderAll();
  else if (typeof ktnRender === 'function') ktnRender();
  if (KTN.CAMPAIGN && KTN.CAMPAIGN.mount) KTN.CAMPAIGN.mount();   /* キャンペーンの表示も申請の有無に合わせる（P3-21／P4-21 など） */
}
window.ktnLPApplied = ktnLPApplied;
window.ktnSetLP = ktnSetLP;

/* 取引の要アクション件数（デモ用グローバル状態）。ロール（creator/gallery/user＝出品者2種＋購入者）×
   サービスID（現状は 'lp'＝LIAISON+ のみ）で保持する。1アカウントがcreator/gallery（出品者）と
   user（購入者）を同時に持ちうるため、出品者側のmy-turn件数と購入者側のmy-turn件数は別枠で数える。
   サービスIDをキーにしているのは、将来LIAISON+以外の類似サービスが増えた場合に内訳を追加できるようにするため
   （ロールアイコンのバッジは合算件数のみを表示し、サービス別の内訳は各サービスのコンソールへの
   メニュー項目側で出す想定＝アイコン側の見た目ルールを変えずに拡張できる）。 */
KTN.txnAlerts = { creator: { lp: 0 }, gallery: { lp: 0 }, user: { lp: 0 } };
/* デモ：件数はページをまたいで保つ（sessionStorage）。件数ボタンは P3（クリエイター）・P4（ギャラリー）・P5（購入者）に
   分かれてあるので、保たないと別のページのロールアイコンの数字が 0 に戻り、デモバーと連動していないように見える（2026.09.28） */
(function () {
  try {
    var saved = JSON.parse(window.sessionStorage.getItem('ktnDemoTxnAlerts') || 'null');
    if (saved) Object.keys(saved).forEach(function (r) { KTN.txnAlerts[r] = saved[r]; });
  } catch (e) {}
})();
/* デモバーの件数ボタンの選択表示を、保っている件数に合わせる（onclick の第3引数と一致するものを on） */
function ktnSyncTxnAlertButtons() {
  document.querySelectorAll('[data-txn-alert-role]').forEach(function (b) {
    var m = (b.getAttribute('onclick') || '').match(/ktnSetTxnAlert\('(\w+)','(\w+)',(\d+)/);
    if (!m) return;
    var cur = (KTN.txnAlerts[m[1]] && KTN.txnAlerts[m[1]][m[2]]) || 0;
    b.classList.toggle('on', cur === Number(m[3]));
  });
}
document.addEventListener('DOMContentLoaded', ktnSyncTxnAlertButtons);
/* 購入管理（p5-14）への導線用デモ状態（要対応件数=0でも過去に1回以上購入していればメニューに出す）。
   txnAlertsは「今すぐ対応が必要な件数」で0になり得るため、これとは独立に「購入歴の有無」を持つ
   （0件でも導線自体は消えないようにする＝p5-14へのルートが失われるバグの再発防止）。 */
KTN.hasPurchaseHistory = true;
function ktnSetPurchaseHistory(val, btn) {
  KTN.hasPurchaseHistory = val;
  if (btn) {
    document.querySelectorAll('[data-purchase-history-btn]').forEach(function (b) {
      b.classList.toggle('on', b === btn);
    });
  }
  if (typeof renderAll === 'function') renderAll();
}
window.ktnSetPurchaseHistory = ktnSetPurchaseHistory;
/* スマホで受け取る案内（.ktn-pwa-line・小さな1行・2026-10-21 にカードから変更）。取引の画面（P3-15/P4-15/P5-14・P2-12-1）に置く。
   デモバー「スマホの案内」で 'std'（Android など）／'ios'（iPhone の Safari のまま）／'off'（出さない＝下の「出さない」の場合をまとめて見せる）を切り替える。
   本番の出し分け（React CSR）：
   - 出さない：この端末でプッシュがオン（PushManager の購読あり）・PC・プッシュ非対応の端末
   - 'ios'：iPhone で、ホーム画面から開いていない（display-mode: standalone でない）とき
   閉じるボタンは置かない（控えめな1行なので邪魔にならない・プッシュをオンにすれば出なくなる・2026.10.21）。 */
function ktnPwaCard(state, btn) {
  document.querySelectorAll('[data-pwa-card]').forEach(function (c) {
    c.hidden = (state === 'off');
    c.classList.toggle('is-ios', state === 'ios');
  });
  if (btn) {
    document.querySelectorAll('[data-pwa-demo-btn]').forEach(function (b) { b.classList.toggle('on', b === btn); });
  }
}
window.ktnPwaCard = ktnPwaCard;
/* オフラインのとき、取引の状態を変える操作を止める（2026-10-11・PWA設計ガイド 9 章）。
   対象のボタンに data-txn-op を付ける（購入の確定・会場売約済・出品取消・発送・完了の確認・お支払い・受取の確認・購入の申込・取引のキャンセル・LIAISON+ 作品の保存）。
   オフラインの間は body.is-offline で薄く表示し、押しても動かさず（クリックを捕まえて止める）、画面の上に「通信できません」の帯を出す。
   disabled 属性は使わない（各ページの JS が disabled を別の目的〔確認のチェック待ちなど〕で付け外しするため、ぶつからないようにする）。
   本物の通信の状態（online／offline のイベント）に従う。プロトタイプではデモバー「通信」で切り替えて確かめる。
   ※画面で止めるのは補助。二重に売れないことはサーバーが守る（状態を変える API は受け取った時点の状態を確かめる）。 */
KTN.OFFLINE_MSG = '通信できません。取引の操作は、通信できる場所で行ってください';
KTN.setOffline = function (off) {
  document.body.classList.toggle('is-offline', !!off);
  document.querySelectorAll('[data-txn-op]').forEach(function (b) {
    if (off) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
  });
  var bar = document.getElementById('ktnOfflineBar');
  if (off && !bar) {
    bar = document.createElement('div');
    bar.id = 'ktnOfflineBar';
    bar.className = 'ktn-offline-bar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="2" y1="2" x2="22" y2="22"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 4.17-2.65"/><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"/><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"/><path d="M5 13a10 10 0 0 1 5.24-2.76"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>' +
      '<span>' + KTN.OFFLINE_MSG + '</span>';
    document.body.appendChild(bar);
  }
  if (bar) bar.hidden = !off;
  document.querySelectorAll('[data-offline-demo-btn]').forEach(function (b) {
    b.classList.toggle('on', (b.getAttribute('data-offline-demo-btn') === 'off') === !!off);
  });
};
window.ktnDemoOffline = function (off) { KTN.setOffline(off); };
/* 取引の画面を、管理者として見る（?view=admin・P90-13 取引管理の「取引の詳細と操作」から開く・2026-11-09）。
   出品者の取引デスク（P3-16／P4-16）・購入者の取引ワークスペース（P5-15）を、当事者と同じ画面で見る。
   上に帯を出し、取引の操作（data-txn-op）・取引メッセージの送信・事務局への問合せの送信は押しても動かさない（当事者の代わりに操作しない）。
   返金・強制キャンセルは P90-13 の行から行う。本番は、管理者のログインで当事者の画面を読むだけの API（操作の API は拒む） */
var KTN_ADMIN_VIEW_PAGES = ['p3-16', 'p4-16', 'p5-15'];
function ktnIsAdminView() { return KTN_ADMIN_VIEW_PAGES.indexOf(window.ktnState && window.ktnState.page) >= 0 && /[?&]view=admin(&|$)/.test(location.search); }
function ktnAdminView() {
  if (!ktnIsAdminView() || document.getElementById('ktnAdminViewBar')) return;
  document.body.classList.add('is-admin-view');
  var who = window.ktnState.page === 'p5-15' ? '購入者の取引ワークスペース' : '出品者の取引デスク';
  var txn = (location.search.match(/[?&]txn=([^&]+)/) || [])[1] || '';
  var bar = document.createElement('div'); bar.id = 'ktnAdminViewBar'; bar.className = 'ktn-admin-view-bar'; bar.setAttribute('role', 'status');
  bar.innerHTML = '<strong>管理者として表示しています</strong><span>' + who + 'を、当事者と同じ画面で見ています。操作はできません。返金・強制キャンセルは取引管理から行います。</span>' +
    '<a class="ktn-guide-link" href="./kotennavi-p90-13.html' + (txn ? '?q=' + encodeURIComponent(txn) : '') + '">取引管理へ戻る →</a>';
  var wrap = document.querySelector('.ktn-mgmt-context') || document.querySelector('.ktn-mgmt-wrap');
  if (wrap) wrap.parentNode.insertBefore(bar, wrap); else document.body.insertBefore(bar, document.body.firstChild);
  document.querySelectorAll('[data-txn-op], .p515-comments__send, #p316ContactOk, #p416ContactOk, #p515ContactOk').forEach(function (b) { b.setAttribute('aria-disabled', 'true'); });
}
document.addEventListener('click', function (e) {
  if (!document.body.classList.contains('is-admin-view')) return;
  var b = e.target.closest && e.target.closest('[data-txn-op], .p515-comments__send, #p316ContactOk, #p416ContactOk, #p515ContactOk');
  if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  KTN.toast('管理者として表示しているため、操作はできません');
}, true);
window.ktnAdminView = ktnAdminView;
document.addEventListener('click', function (e) {
  if (!document.body.classList.contains('is-offline')) return;
  var b = e.target.closest && e.target.closest('[data-txn-op]');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  KTN.toast(KTN.OFFLINE_MSG);
}, true);
window.addEventListener('offline', function () { KTN.setOffline(true); });
window.addEventListener('online', function () { KTN.setOffline(false); });
document.addEventListener('DOMContentLoaded', function () { if (navigator.onLine === false) KTN.setOffline(true); });

/* ══ タグ入力の候補（2026-10-14・handoff 追174-322）══
   編集画面のタグ（.p211-tag-input＝P2-11・P6-11・P7-11）に、すでに使われているタグを候補として出す（ブラウザの datalist）。
   タグは自由入力のまま（候補に無い言葉もそのまま追加できる）。同じ意味の言葉が別の書き方で増える（油彩／油絵）のを減らし、
   ページのタグ・検索で同じタグの展覧会・作品・記事につながりやすくする。
   本番：候補は「実際に使われているタグ」を、使われている数の多い順に（ここはデモの一覧） */
KTN.TAG_SUGGEST = null;   /* 下の一覧は読み込みの最後で決まる P10_MORE_TAGS を使うので、画面ができたときに組み立てる */
function ktnTagSuggest() { return KTN.TAG_SUGGEST || (KTN.TAG_SUGGEST = ['絵画', '現代美術', '写真', '書道', '版画', '陶芸', 'クラフト'].concat(typeof P10_MORE_TAGS !== 'undefined' ? P10_MORE_TAGS : [],
  ['油彩', 'セラミック', '抽象', 'オノマトペ', '言語', '制作日記', '展評', 'インタビュー', '展示替え', 'ワークショップ'])); }
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.p211-tag-input').forEach(function (inp, i) {
    if (inp.getAttribute('list')) return;
    var dl = document.createElement('datalist');
    dl.id = 'ktnTagSuggest' + i;
    dl.innerHTML = ktnTagSuggest().filter(function (t, j, a) { return a.indexOf(t) === j; })
      .map(function (t) { return '<option value="' + String(t).replace(/"/g, '&quot;') + '">'; }).join('');
    inp.parentNode.appendChild(dl);
    inp.setAttribute('list', dl.id);
    inp.setAttribute('autocomplete', 'off');
  });
});
/* 要対応の取引プルダウンに出す実データ相当のサンプル一覧（デモ用固定データ）。
   件数バッジ（KTN.txnAlerts）は数値のみでテストボタンから自由に変更できるが、
   一覧の中身は各コンソール（p3-15/p4-15/p5-14）に実在するデモ取引と一致させ、
   ボタン→プルダウン→コンソールで内容が食い違わないようにしている。 */
KTN.txnAlertItems = {
  creator: {
    lp: [
      { work: '音の輪郭 No.7', counterpart: '山田 花子さん', def: 'TD-S1', deadline: '2026.03.08', href: './kotennavi-p3-16.html' },
      { work: '夜の静寂', counterpart: '小林 誠さん', def: 'TD-S3', deadline: '2026.03.07', href: './kotennavi-p3-16.html' },
      { work: '流れる時間', counterpart: '高橋 麻衣さん', def: 'TD-S5', deadline: '2026.03.06', href: './kotennavi-p3-16.html' },
      { work: '風の記憶', counterpart: '田中 次郎さん', def: 'TD-S1', deadline: '2026.03.10', href: './kotennavi-p3-16.html' },
      { work: '線の重なり', counterpart: '中村 彩さん', def: 'TD-S1', deadline: '2026.03.31', href: './kotennavi-p3-16.html' }
    ]
  },
  gallery: {
    lp: [
      { work: '静かな水面', counterpart: '加藤 真紀さん', def: 'TD-S5', deadline: '2026.03.10', href: './kotennavi-p4-16.html' },
      { work: '光の堆積 No.2', counterpart: '伊藤 大輔さん', def: 'TD-S1', deadline: '2026.03.18', href: './kotennavi-p4-16.html' },
      { work: '燃える地平', counterpart: '渡辺 さくらさん', def: 'TD-S3', deadline: '2026.03.22', href: './kotennavi-p4-16.html' },
      { work: '影と光 No.5', counterpart: '林 浩二さん', def: 'TD-S1', deadline: '2026.04.26', href: './kotennavi-p4-16.html' }
    ]
  },
  user: {
    lp: [
      { work: '音の輪郭 No.7', counterpart: '田中 透(出品者)', def: 'TD-S2', deadline: '2026.03.02', href: './kotennavi-p5-15.html' },
      { work: '声なき波紋', counterpart: '鈴木 一郎(出品者)', def: 'TD-S4', deadline: '2026.03.20', href: './kotennavi-p5-15.html' }
    ]
  }
};
function ktnTxnAlertCount(role) {
  var m = KTN.txnAlerts && KTN.txnAlerts[role];
  if (!m) return 0;
  var sum = 0;
  for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) sum += (m[k] || 0);
  return sum;
}
function ktnSetTxnAlert(role, service, val, btn) {
  if (!KTN.txnAlerts[role]) KTN.txnAlerts[role] = {};
  KTN.txnAlerts[role][service] = val;
  try { window.sessionStorage.setItem('ktnDemoTxnAlerts', JSON.stringify(KTN.txnAlerts)); } catch (e) {}
  /* デモ：「0件」は取引の結果も確認済にする（数字＝自分の番＋未確認の結果なので、そうしないと0件の表示が確認できない） */
  if (!val && typeof ktnTodoMarkSeen === 'function') ktnTodoMarkSeen(role);
  if (btn) {
    document.querySelectorAll('[data-txn-alert-role="' + role + '"]').forEach(function (b) {
      b.classList.toggle('on', b === btn);
    });
  }
  /* サイドバー／ボトムナビのロールアイコンの数字（やること）を描き直す。開いている一覧は閉じる */
  if (typeof ktnTodoClose === 'function') ktnTodoClose();
  if (typeof renderAll === 'function') renderAll();
}
window.ktnTxnAlertCount = ktnTxnAlertCount;
window.ktnSetTxnAlert = ktnSetTxnAlert;

/* ══ お知らせ・やることの文言（単一ソース・2026-09-28）══
   ロールアイコンの「やること」の一覧（下の ktnTodoOpen）と、お知らせ一覧 P61 のあなた宛は、ここから文言を読む。
   管理画面 P90-18「お知らせ・やることの文言管理」がこの一覧を表示・編集する（メールの P90-9 と対になる）。
   見出し・ボタン名・空のときの文などの画面の固定文言は、ほかの画面と同じくコードに書く（管理画面では扱わない・ユーザー判断）。
   定義の正は docs/notifications.md（ID は同ファイルの TD／NT と一致）。{{…}} は差し込み（KTN.nt で置き換える）。
   ニュース（サイトからの一斉のお知らせ）は P61-11 で1件ずつ作るのでここには持たない。 */
KTN.NOTICE_DEFS = {
  /* やること：自分の番の状態文（TD-01／TD-02） */
  todoTurn: [
    { id: 'TD-S1', who: 'seller', when: 'S1 購入確定待ち',   text: '購入を確定してください',     mail: 'A-T-02' },
    { id: 'TD-S2', who: 'buyer',  when: 'S2 支払待ち',       text: 'お支払いにお進みください',   mail: 'A-T-03' },
    { id: 'TD-S3', who: 'seller', when: 'S3 発送待ち',       text: '作品を発送してください',     mail: 'A-T-04' },
    { id: 'TD-S4', who: 'buyer',  when: 'S4 受取確認待ち',   text: '受取を確認してください',     mail: 'A-T-05' },
    { id: 'TD-S5', who: 'seller', when: 'S5 完了確認待ち',   text: '取引完了を確認してください', mail: 'A-T-06' }
  ],
  /* やること：取引の結果（TD-03／TD-04） */
  todoResult: [
    { id: 'TD-R1', who: 'both',   when: '取引完了(F1)',                         text: '取引が完了しました',                                   mail: 'A-T-07' },
    { id: 'TD-R2', who: 'both',   when: 'キャンセル(F2)',                       text: '取引がキャンセルになりました',                         mail: 'A-T-08' },
    { id: 'TD-R3', who: 'buyer',  when: '確定期限を過ぎて自動取消(購入者側)',   text: '確定期限を過ぎたため、お申込みが自動で取り消されました', mail: 'A-T-10' },
    { id: 'TD-R4', who: 'seller', when: '確定期限を過ぎて自動取消(出品者側)',   text: '確定期限を過ぎたため、出品が自動で取り消されました',   mail: 'A-T-10' },
    { id: 'TD-R5', who: 'buyer',  when: '会場で売約済になり申込が取消',           text: '会場で売約済になったため、お申込みが取り消されました', mail: 'A-T-11' },
    { id: 'TD-R6', who: 'buyer',  when: '出品者が出品を取消、申込が取消',     text: '出品者が出品を取り消したため、お申込みが取り消されました', mail: 'A-T-22' },
    { id: 'TD-R7', who: 'buyer',  when: 'ほかの取引が完了して売約済になり、申込が取消', text: '作品が売約済になったため、お申込みが取り消されました', mail: 'A-T-29' }
  ],
  /* プッシュ通知だけで使う文（2026-10-11）：期限が近づいても操作がまだのときの送り直し。メール A-T-09 と同じ時点（画面の「期限間近」と同じ基準） */
  push: [
    { id: 'PU-01', who: 'both', when: '期限間近(S1〜S5・操作がまだのとき。メール A-T-09 と同時。夜は朝8:00に)', text: '{{deadlineLabel}}が近づいています', mail: 'A-T-09' }
  ],
  /* お知らせ（あなた宛）：NT-01〜NT-09。role＝どの立場のお知らせか（P61 の左上のチップ） */
  mine: [
    { id: 'NT-01',  role: 'creator・gallery', when: '作品に問合せが届いた',                     text: '作品《{{artworkName}}》にお問い合わせが届きました',                 dest: 'P3-20／P4-20・P6-14', mail: 'A-F-05' },
    { id: 'NT-02',  role: 'user',             when: '問合せへの返信が届いた',                       text: '作品《{{artworkName}}》へのお問い合わせに返信が届きました',         dest: 'P5-16',               mail: 'A-F-07' },
    { id: 'NT-03②', role: 'user・creator・gallery', when: '機能申込の内容について確認のお願い',   text: '{{applyName}}のお申込み内容について、確認をお願いします',          dest: 'メール(返信で回答)', mail: 'S-M-06・S-M-09' },
    { id: 'NT-04',  role: 'creator・gallery', when: '展覧会の内容を確認した(確認済)',           text: '展覧会「{{exhibitionName}}」の内容を確認しました',                dest: 'P2',                  mail: 'A-E-01' },
    { id: 'NT-05',  role: 'user',             when: 'ウォッチ中のクリエイター・ギャラリーが公開した', text: 'ウォッチ中の{{personName}}が、{{contentKind}}「{{contentName}}」を公開しました', dest: 'その展覧会・記事のページ', mail: 'A-N-01' },
    { id: 'NT-06',  role: 'creator・gallery', when: '作品にコメントが付いた',                       text: '作品《{{artworkName}}》にコメントが付きました',                   dest: 'その作品のページ',    mail: 'A-N-05' },
    { id: 'NT-07',  role: 'creator・gallery', when: '展覧会にレビューが付いた',                     text: '展覧会「{{exhibitionName}}」にレビューが付きました',              dest: 'そのレビューのページ(P8)', mail: '—' },
    { id: 'NT-08',  role: 'creator・gallery', when: '1日のまとめ(前日のウォッチ・チェックイン・興味あり！)', text: '昨日のまとめ：ウォッチ {{watch}}人・チェックイン {{checkin}}人・興味あり！ {{interest}}件', dest: 'インサイト(P3-12／P4-12)', mail: 'A-N-03(ウォッチ・チェックイン)' },
    { id: 'NT-09',  role: 'user',             when: '興味あり！した作品が展覧会に出品された',       text: '興味あり！した作品《{{artworkName}}》が、展覧会に出品されました', dest: 'その作品のページ',    mail: 'A-R-01' },
    { id: 'NT-11',  role: 'user',             when: '興味あり！した作品の販売期間がもうすぐ終わる(P90-20 で決めた日数の前)', text: '興味あり！した作品《{{artworkName}}》の販売期間が、あと{{days}}日で終わります', dest: 'その作品のページ', mail: 'A-R-01(リマインダーの一部)' },
    { id: 'NT-12',  role: 'creator・gallery', when: 'はじめて割が適用された(実施期間の中で申込・審査の承認と口座の登録・作品の登録の3つがそろった直後。すぐに出す)',       text: '特典「{{campaignName}}」が適用されました',                       dest: 'P3-21／P4-21',        mail: 'A-C-01' },
    { id: 'NT-16',  role: 'creator・gallery', when: 'はじめて割の実施期間の終わりの7日前(期間中に申し込んだのに3つの条件がまだそろっていない人へ・1回)',       text: '特典「{{campaignName}}」は {{campaignEnd}} までに条件がそろうと対象になります(足りないもの：{{missing}})',                       dest: 'P3-21／P4-21',        mail: 'A-C-07' },
    { id: 'NT-13',  role: 'user',             when: 'クーポンを受け取った(興味あり！に入れた直後・会場でチェックインした直後。その場の表示とあわせて、すぐに出す)',                                           text: 'クーポン「{{campaignName}}」を受け取りました',                   dest: 'P5-17',               mail: 'A-R-01(興味あり！のクーポン・翌朝のリマインダーの項目)／A-C-02(チェックインクーポン・会期が終わった日)' },
    { id: 'NT-18',  role: 'user',             when: '申し込んだ作品が非公開になり、事務局が申込を止めて確認している',                     text: 'お申込みの作品《{{artworkName}}》について、事務局で確認しています', dest: 'P5-14',               mail: 'A-T-20' },
    { id: 'NT-19',  role: 'user',             when: '取引中の作品が非公開になり、取引が一時停止した(確認が済むまで)',                       text: 'お取引中の作品《{{artworkName}}》の確認のため、お取引を一時停止しています', dest: 'P5-15', mail: 'A-T-21' },
    { id: 'NT-21',  role: 'user',             when: '止めていた申込の確認が終わり、順番を再開した',                                     text: 'お申込みの作品《{{artworkName}}》の確認が終わり、順番を再開しました', dest: 'P5-14',               mail: 'A-T-24' },
    { id: 'NT-22',  role: 'user',             when: '取引中の作品が再び公開され、取引を再開した',                                             text: 'お取引中の作品《{{artworkName}}》のお取引を再開しました',     dest: 'P5-15',               mail: 'A-T-25' },
    { id: 'NT-23',  role: 'user', when: '購入の申込を受け付けた', text: 'お申込み《{{artworkName}}》を受け付けました(取引番号 {{txnId}})', dest: 'P5-14', mail: 'A-T-01' },
    { id: 'NT-24',  role: 'user', when: 'お支払いが完了した(控え)', text: '《{{artworkName}}》のお支払いが完了しました', dest: 'P5-15', mail: 'A-T-13' },
    { id: 'NT-25',  role: 'user・creator・gallery', when: '取引メッセージが届いた(短い時間に続いたものは1つにまとめる)', text: '《{{artworkName}}》の取引に、メッセージが届きました', dest: 'P5-15／P3-16／P4-16', mail: 'A-T-14' },
    { id: 'NT-26',  role: 'user', when: '発送期限を過ぎた(キャンセルを申請できる)', text: '《{{artworkName}}》の発送期限が過ぎました。キャンセルを申請できます', dest: 'P5-15', mail: 'A-T-16' },
    { id: 'NT-27',  role: 'creator・gallery', when: '発送期限を過ぎている', text: '《{{artworkName}}》の発送期限を過ぎています', dest: 'P3-16／P4-16', mail: 'A-T-17' },
    { id: 'NT-28',  role: 'creator・gallery', when: '販売代金を振り込んだ', text: '販売代金 {{amount}} をお振込しました', dest: 'P3-17／P4-17', mail: 'A-T-12' },
    { id: 'NT-29',  role: 'user・creator・gallery', when: '事務局から取引についての連絡が届いた(督促・期限の延長・一時停止・連絡など)', text: '事務局から取引についてのご連絡が届きました({{subject}})', dest: 'P5-15／P3-16／P4-16', mail: 'S-T-03〜S-T-20' },
    { id: 'NT-30',  role: 'creator・gallery', when: '事務局から費用の請求が届いた', text: '費用のご請求が届きました({{subject}})', dest: 'P3-17／P4-17', mail: 'S-P-01〜S-P-03' },
    { id: 'NT-31',  role: 'creator・gallery', when: '事務局から作品についての確認のお願いが届いた', text: '作品《{{artworkName}}》についてのご確認のお願いが届きました({{subject}})', dest: 'P2-12-1', mail: 'S-W-01〜S-W-03' },
    { id: 'NT-32',  role: 'user・creator・gallery', when: '事務局から取引の進め方についてのお願いが届いた(注意行為)', text: 'お取引の進め方についてのお願いが届きました', dest: 'P3-15／P4-15(出品者)・P5-14(購入者)', mail: 'S-K-01〜S-K-06' },
    { id: 'NT-38',  role: 'creator・gallery', when: '作品に購入の申込があった(自動のメール A-T-27 と対・2026.11.30)', text: '作品《{{artworkName}}》に購入の申込がありました(申込 {{queueCount}}件)', dest: 'P3-15-1／P4-15-1', mail: 'A-T-27' },
    { id: 'NT-43',  role: 'user', when: '支払いのあとのキャンセルで、返金が完了した(自動のメール A-T-30 と対・2026.12.26)', text: '《{{artworkName}}》の返金の手続きが完了しました', dest: 'P5-15(取引の詳細の「返金」)', mail: 'A-T-30' },
    { id: 'NT-41',  role: 'user', when: '申込の確認のお願いの返信の期限の7日前(まだ返信・出し直しがない・自動のメール A-M-14 と対・2026.12.25)', text: '{{roleName}}機能のお申込みについて、確認のお願いへのご返信の期限が近づいています({{replyDeadline}}まで)', dest: 'メール(S-M-06／S-M-09)を確かめる', mail: 'A-M-14' },
    { id: 'NT-42',  role: 'user', when: '申込の確認のお願いの返信の期限が過ぎ、申込を取り下げ・本人確認の情報を削除した(自動のメール A-M-15 と対・2026.12.25)', text: '{{roleName}}機能のお申込みを取り下げ、ご提出いただいた情報を削除しました。改めてお申込みいただけます', dest: 'P11-2／P11-3／P11-4', mail: 'A-M-15' },
    { id: 'NT-40',  role: 'user', when: '招待券プレゼントに当選した(事務局が当選のお知らせ S-G-01 を送ったとき・送付先の返信が必要・2026.12.04)', text: '招待券プレゼント「{{exhibitionName}}」に当選しました。送付先のご返信をお願いいたします(詳しくはメールをご確認ください)', dest: 'メール', mail: 'S-G-01' },
    { id: 'NT-39',  role: 'creator・gallery', when: '作品への購入の申込がキャンセルされた(申込済みのうち・自動のメール A-T-28 と対・2026.11.30)', text: '作品《{{artworkName}}》への購入の申込が1件キャンセルされました(申込 {{queueCount}}件)', dest: 'P3-15-1／P4-15-1', mail: 'A-T-28' },
    { id: 'NT-37',  role: 'creator・gallery', when: '確認を依頼した展覧会を、事務局が削除した(P2-11・P90-5・自動のメール A-D-06 と対・2026.11.17)', text: '確認を依頼された展覧会「{{exhibitionName}}」を削除しました。詳しくはメールをご確認ください', dest: 'P3-18／P4-18', mail: 'A-D-06' },
    { id: 'NT-36',  role: 'creator・gallery', when: '公開日を指定した展覧会が、その日に公開された(2026.11.17)', text: '展覧会「{{exhibitionName}}」を、指定の公開日に公開しました。展覧会のページからシェアできます', dest: 'P2', mail: 'A-E-04' },
    { id: 'NT-14',  role: 'user',             when: 'ウォッチしているクリエイター・ギャラリーから、イベントのクーポンが届いた(出品者が送った直後)', text: '{{senderName}}から、クーポン「{{campaignName}}」が届きました', dest: 'その展覧会の作品(P2-5-1)', mail: 'A-C-05(すぐに送る・P5-13 の①で停止可)' }
  ]
};
/* 文言を ID で引き、{{…}} を差し込む */
KTN.nt = function (id, vars) {
  var d = KTN.NOTICE_DEFS, all = [].concat(d.todoTurn, d.todoResult, d.push, d.mine), t = '';
  for (var i = 0; i < all.length; i++) if (all[i].id === id) { t = all[i].text; break; }
  return t.replace(/\{\{(\w+)\}\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
};
/* プッシュ通知の中身（2026-10-09・docs/notifications.md 3.5）。やることの一覧（ktnTodoOpen）と同じデータから作る＝文言は P90-18 が管理する
   KTN.NOTICE_DEFS（自分の番 TD-S1〜S5）を KTN.nt で引き、押したときに開くページはやることの項目と同じ href（取引デスク／取引ワークスペース）。
   題名＝状態文、本文＝《作品名》相手・期限、アイコン＝アプリのアイコン、tag＝取引ごと（同じ取引の通知は新しいもので置き換える）。
   renotify＝true（置き換えるときも、もう一度知らせる。false だと2回目以降は画面に出ず、通知の一覧の中身が黙って入れ替わるだけになる）。
   本番はサーバーが同じ形の中身を送り、Service Worker が showNotification で出す。 */
/* 期限の呼び方（transaction-states.md）。期限が近いときの送り直し（PU-01）の題名に差し込む */
KTN.DEADLINE_LABEL = { 'TD-S1': '確定期限', 'TD-S2': '支払期限', 'TD-S3': '発送期限', 'TD-S4': '確認期限', 'TD-S5': '確認期限' };
/* reminder＝true で期限が近いときの送り直し：題名＝「○○期限が近づいています」、本文の末尾に自分の番の文。
   同じ取引の tag なので、前の通知を置き換えて知らせ直す。夜（22時〜翌8時）に送る時点が来たら朝8時まで待つ（サーバー側） */
KTN.pushPayload = function (it, reminder) {
  return {
    title: reminder ? KTN.nt('PU-01', { deadlineLabel: KTN.DEADLINE_LABEL[it.def] }) : KTN.nt(it.def),
    body: '《' + it.work + '》' + it.counterpart + '　期限 ' + it.deadline + (reminder ? '\n' + KTN.nt(it.def) : ''),
    icon: 'icons/icon-192.png',
    badge: 'icons/badge-96.png',
    tag: 'txn-' + it.def + '-' + it.work,
    renotify: true,
    url: it.href
  };
};
/* プロトタイプ用：パソコンのブラウザに本物の通知を1回出す（P5-13 のデモバー「試しに通知を出す」）。
   role＝'creator'（出品者として）／'user'（購入者として）。やることのデモデータの先頭の項目を使う。
   通知は安全な接続（Live Server の localhost・https）でだけ出せる。ファイルを直接開いたときは出せない。 */
KTN.pushPreview = function (role, reminder) {
  var items = (KTN.txnAlertItems && KTN.txnAlertItems[role] && KTN.txnAlertItems[role].lp) || [];
  if (!items.length) return;
  var p = KTN.pushPayload(items[0], reminder);
  if (!('Notification' in window) || !window.isSecureContext) {
    KTN.toast('このブラウザ・開き方では通知を出せません(Live Server で開いてください)');
    return;
  }
  function show() {
    /* 試しに出すときは毎回別の通知にする（同じ tag だと、ブラウザによっては2回目以降が画面に出ない） */
    var n = new Notification(p.title, { body: p.body, icon: p.icon, badge: p.badge, tag: p.tag + '-' + Date.now() });
    n.onclick = function () { window.focus(); location.href = p.url; n.close(); };
  }
  if (Notification.permission === 'granted') { show(); return; }
  if (Notification.permission === 'denied') {
    KTN.toast('このブラウザで通知が「ブロック」になっています。アドレスバーの左のアイコンから許可してください');
    return;
  }
  Notification.requestPermission().then(function (r) {
    if (r === 'granted') show(); else KTN.toast('通知が許可されなかったので、出せませんでした');
  });
};

/* ══ やること（TODO）＝LIAISON+ の取引で自分の番が来たもの（2026-09-28・定義は docs/notifications.md）══
   ロールごとに分ける：購入者として（user）＝myページのアイコン／出品者として（creator・gallery）＝そのロールのアイコン。
   サイドバー・下部ナビのロールアイコンに件数の数字を出し、数字があるときに押すと一覧（最大5件＋すべて見る＋ロールのページへ）が
   その場で開く。0件のときはアイコンは従来どおりロールのページへ移る。
   旧ヘッダーの赤いボタン「LIAISON+要対応」（txnAlertActionBtn）は廃止＝ヘッダーは各ページの操作だけにする（ユーザー判断）。 */
var KTN_TODO_ROLE = {
  user:    { head: '購入者として', more: './kotennavi-p5-14.html', moreLabel: '購入管理ですべて見る', page: './kotennavi-p5.html', pageLabel: 'myページへ' },
  creator: { head: '出品者として', more: './kotennavi-p3-15.html', moreLabel: 'LIAISON+ コンソールですべて見る', page: './kotennavi-p3.html', pageLabel: 'クリエイターページへ' },
  gallery: { head: '出品者として', more: './kotennavi-p4-15.html', moreLabel: 'LIAISON+ コンソールですべて見る', page: './kotennavi-p4.html', pageLabel: 'ギャラリーページへ' }
};
/* 一覧の見出しに付ける LIAISON+ の「+」マーク（kotennavi_liaison_logo.html のロールバッジの縮小・旧ヘッダーボタンのモバイル表示と同じ）。
   数字の色は「要対応」の赤茶のまま、LIAISON+ らしさは一覧の見出しで出す（2026.09.28・ユーザー判断） */
var KTN_LP_MARK = '<svg class="ktn-todo-pop__mark" viewBox="0 0 32 32" width="16" height="16" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#b87c10"/><text x="16" y="17" font-family="\'Bodoni Moda\',serif" font-size="22" font-weight="900" fill="#fff8e8" text-anchor="middle" dominant-baseline="central">+</text></svg>';
/* 取引の結果（完了・キャンセル・自動取消・会場売約による取消）もやることに入れる（TD-03／TD-04・2026-09-28 ユーザー判断）。
   結果は「確認したら消える」＝ロールアイコンの一覧を開いたら確認したことにする（ロールごとの「最後に確認した日時」方式）。
   数字＝自分の番の件数＋まだ確認していない結果の件数。以下はデモデータ（本番は取引データ＋ロールごとの最後に確認した日時） */
KTN.txnResultItems = {
  user: [
    { work: '風の記憶', counterpart: '田中 透(出品者)', def: 'TD-R1', date: '2026.09.26', href: './kotennavi-p5-15.html' },
    { work: '線の重なり', counterpart: 'Gallery SOIL 渋谷(出品者)', def: 'TD-R5', date: '2026.09.24', href: './kotennavi-p5-14.html' },
    { work: '夜の静寂', counterpart: '田中 透(出品者)', def: 'TD-R1', date: '2026.09.02', href: './kotennavi-p5-15.html' }
  ],
  creator: [
    { work: '流れる時間', counterpart: '高橋 麻衣さん', def: 'TD-R1', date: '2026.09.25', href: './kotennavi-p3-16.html' },
    { work: '音の輪郭 No.3', counterpart: '中村 彩さん', def: 'TD-R4', date: '2026.09.22', href: './kotennavi-p3-15.html' },
    { work: '余白のかたち', counterpart: '佐藤 葵さん', def: 'TD-R2', date: '2026.09.03', href: './kotennavi-p3-16.html' }
  ],
  gallery: [
    { work: '静かな水面', counterpart: '加藤 真紀さん', def: 'TD-R2', date: '2026.09.23', href: './kotennavi-p4-16.html' },
    { work: '光の堆積 No.1', counterpart: '森 裕子さん', def: 'TD-R1', date: '2026.09.05', href: './kotennavi-p4-16.html' }
  ]
};
KTN.TODO_TODAY = '2026.09.28';
function ktnTodoSeen() {
  try { var v = JSON.parse(window.sessionStorage.getItem('ktnDemoTodoSeen') || 'null'); if (v) return v; } catch (e) {}
  return { user: '2026.09.20', creator: '2026.09.20', gallery: '2026.09.20' };
}
function ktnTodoMarkSeen(role) {
  var s = ktnTodoSeen(); s[role] = KTN.TODO_TODAY;
  try { window.sessionStorage.setItem('ktnDemoTodoSeen', JSON.stringify(s)); } catch (e) {}
}
function ktnTodoNewResults(role) {
  var since = ktnTodoSeen()[role];
  return ((KTN.txnResultItems && KTN.txnResultItems[role]) || []).filter(function (it) { return it.date > since; });
}
/* LIAISON+ を申し込んでいない出品者には、出品者としてのやることは存在しない（デモの件数が残っていても出さない） */
function ktnTodoCount(role) {
  if (!KTN_TODO_ROLE[role]) return 0;
  if ((role === 'creator' || role === 'gallery') && !ktnLPApplied()) return 0;
  return ktnTxnAlertCount(role) + ktnTodoNewResults(role).length;
}
/* やることの数字の先頭に LIAISON+ の「+」マーク（一覧の見出しのマーク KTN_LP_MARK と同じ形）を付ける＝押して開いた一覧と一体に見せる
   （2026.09.29・ユーザー判断。チェック／リストの記号と見比べて決定。色は数字の丸＝要対応の赤茶のまま） */
var KTN_TODO_BADGE_MARK = '<svg class="ktn-todo-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#b87c10"/><text x="16" y="17" font-family="\'Bodoni Moda\',serif" font-size="24" font-weight="900" fill="#fff8e8" text-anchor="middle" dominant-baseline="central">+</text></svg>';
function ktnTodoBadge(role, cls) {
  var n = ktnTodoCount(role);
  var t = 'LIAISON+ のやること ' + n + '件';
  /* 数字の丸を押すと一覧が開く（アイコン本体はいつもロールのページへ＝押し分け・2026-09-29） */
  var on = "ktnTodoBadgeClick(event,'" + role + "')";
  return n ? '<span class="' + cls + ' ' + cls + '--mark" role="button" tabindex="0" title="' + t + '(押すと一覧)" aria-label="' + t + '" onclick="' + on + '" onkeydown="if(event.key===\'Enter\'||event.key===\' \')' + on + '">' + KTN_TODO_BADGE_MARK + (n > 99 ? '99+' : n) + '</span>' : '';
}
/* ロールアイコン本体を押したとき：いつもロールのページへ（数字の有無で動きを変えない＝ふつうのリンクとして迷わず使える）。
   やることの一覧は数字の丸（ktnTodoBadgeClick）で開く（2026.09.29・ユーザー判断＝押し分け案A。旧：数字があるとアイコンを押しても一覧が開いた） */
function ktnRoleNavClick(e, role, page, url) { handleNav(e, page, url); }
/* 数字の丸を押したとき：親のリンク（ロールのページへ）を止めて、一覧を開く */
function ktnTodoBadgeClick(e, role) {
  e.preventDefault(); e.stopPropagation();
  var a = (e.currentTarget.closest && e.currentTarget.closest('[data-todo-role]')) || e.currentTarget;
  ktnTodoOpen(role, a);
}
window.ktnTodoBadgeClick = ktnTodoBadgeClick;
function ktnTodoOpen(role, anchor) {
  var pop = document.getElementById('ktnTodoPop');
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'ktnTodoPop'; pop.className = 'ktn-todo-pop'; pop.hidden = true;
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'やること');
    document.body.appendChild(pop);
  }
  if (!pop.hidden && pop.dataset.role === role) { ktnTodoClose(); return; }
  var c = KTN_TODO_ROLE[role], n = ktnTodoCount(role);
  var turn = ktnTxnAlertCount(role);
  var items = (KTN.txnAlertItems && KTN.txnAlertItems[role] && KTN.txnAlertItems[role].lp) || [];
  var shown = items.slice(0, Math.min(turn, 5)), rest = turn - shown.length;
  var since = ktnTodoSeen()[role];
  var results = ((KTN.txnResultItems && KTN.txnResultItems[role]) || []).slice(0, 5);
  pop.innerHTML = '<p class="ktn-ddmenu--txn__head ktn-todo-pop__head">' + KTN_LP_MARK + '<span class="ktn-todo-pop__ttl">LIAISON+ のやること</span>' +
    '<span class="ktn-todo-pop__n">' + (n > 99 ? '99+' : n) + '件</span><span class="ktn-todo-pop__role">' + c.head + '</span></p>' +
    '<p class="ktn-todo-pop__sec">対応が必要<span class="ktn-todo-pop__sec-n">' + turn + '件</span></p>' +
    (turn ? (shown.length ? shown.map(function (it) {
      return '<a class="ktn-txn-ddi" href="' + it.href + '">' +
        '<span class="ktn-txn-ddi__work">' + it.work + '</span>' +
        '<span class="ktn-txn-ddi__cp">' + it.counterpart + '</span>' +
        '<span class="ktn-txn-ddi__status">' + (it.def ? KTN.nt(it.def) : it.status) + '　' + it.deadline + '</span></a>';
    }).join('') : '<p class="ktn-txn-ddi__empty">対応が必要な取引が' + turn + '件あります。</p>') : '<p class="ktn-txn-ddi__empty">いま対応が必要な取引はありません。</p>') +
    (rest > 0 ? '<p class="ktn-txn-ddi__rest">ほか' + rest + '件</p>' : '') +
    (results.length ? '<p class="ktn-todo-pop__sec">取引の結果</p>' + results.map(function (it) {
      var isNew = it.date > since;
      return '<a class="ktn-txn-ddi ktn-txn-ddi--result' + (isNew ? ' is-new' : '') + '" href="' + it.href + '">' +
        '<span class="ktn-txn-ddi__work">' + (isNew ? '<span class="nb">NEW</span>' : '') + it.work + '</span>' +
        '<span class="ktn-txn-ddi__cp">' + it.counterpart + '</span>' +
        '<span class="ktn-txn-ddi__result">' + (it.def ? KTN.nt(it.def) : it.result) + '　' + it.date + '</span></a>';
    }).join('') : '') +
    '<a class="ktn-ddmenu--txn__more" href="' + c.more + '">' + c.moreLabel + ' →</a>' +
    '<a class="ktn-todo-pop__page" href="' + c.page + '">' + c.pageLabel + ' →</a>';
  pop.dataset.role = role;
  /* 位置：サイドバー＝アイコンの右隣／スマホ下部ナビ＝ナビの上に左右いっぱいのシート */
  var inBottom = !!anchor.closest('.ktn-bottom-nav');
  var r = anchor.getBoundingClientRect();
  pop.classList.toggle('ktn-todo-pop--sheet', inBottom);
  pop.hidden = false;
  if (inBottom) {
    pop.style.left = ''; pop.style.top = '';
    pop.style.bottom = (window.innerHeight - r.top + 8) + 'px';
  } else {
    pop.style.bottom = '';
    pop.style.left = (r.right + 8) + 'px';
    pop.style.top = Math.max(8, Math.min(r.top, window.innerHeight - pop.offsetHeight - 8)) + 'px';
  }
  /* 一覧を開いたら、取引の結果は確認したことにする（NEW はこの表示のあいだは残す）→ アイコンの数字を描き直す */
  ktnTodoMarkSeen(role);
  if (typeof renderSidebar === 'function') renderSidebar();
  if (typeof renderBottomNav === 'function') renderBottomNav();
}
function ktnTodoClose() { var pop = document.getElementById('ktnTodoPop'); if (pop) pop.hidden = true; }
document.addEventListener('click', function (e) {
  if (e.target.closest && (e.target.closest('#ktnTodoPop') || e.target.closest('[data-todo-role]'))) return;
  ktnTodoClose();
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ktnTodoClose(); });
window.ktnRoleNavClick = ktnRoleNavClick;
window.ktnTodoOpen = ktnTodoOpen;

/* LIAISON+コンソール（p3-15/p4-15）Tab1「期間中展覧会」の要対応フィルタ。
   p3-15/p4-15 は取引セクションのクラス名が共通（.p315-*）なので、ページ固有JSを持たず
   el.closest('.p315-tab-panel') でスコープする1関数を両ページで共有する
   （出品者本人の要対応取引＝.p315-witem--yours のみ表示し、対応不要のwaiting行・
   展覧会ブロックを畳む。取引プルダウン→p3-15遷移後に要対応対象を探す手間を減らす導線の一部）。
   2026-08-17：操作子を .ktn-switch トグルから素のチェックボックス（p5-1/p5-2 の
   .p5-filter-checkin-label と同じネイティブ input）へ変更したため、change イベントの
   checkbox 要素（el）を受け取り el.checked を見るだけの実装に簡略化 */
function p315ToggleUrgentFilter(el) {
  var on = el.checked;
  var panel = el.closest('.p315-tab-panel');
  if (!panel) return;
  panel.classList.toggle('p315-filter-urgent', on);
  var empty = panel.querySelector('.p315-urgent-filter__empty');
  /* 対応が必要なものがあるか：作品の欄（コンソール）の自分の番の行＝隠れている展覧会のものは除く／一覧の展覧会のまとまり（data-urgent）（2026-11-04） */
  var any = [].some.call(panel.querySelectorAll('.p315-witem--yours'), function (r) { return !r.closest('[hidden]'); }) || !!panel.querySelector('.p315-exh-card[data-urgent]');
  if (empty) empty.hidden = !(on && !any);
}
window.p315ToggleUrgentFilter = p315ToggleUrgentFilter;

/* 要対応バーの動的件数表示（p3-15/p4-15共通。.p315-ws-badge--alert の合計と一致する
   .p315-txn-row--active の件数を数えて .p315-urgent-filter__count に反映。
   0件のページ/タブでは案内自体が無意味なためバーごと hidden にする） */
function p315SyncUrgentCount() {
  document.querySelectorAll('.p315-urgent-filter').forEach(function (bar) {
    var panel = bar.closest('.p315-tab-panel');
    if (!panel) return;   /* タブの外のバー（P90-13 の取引デスク）は、そのページの JS が数える（2026.11.03） */
    /* 隠れている展覧会（P3-15-1 で選んでいない展覧会）の行は数えない。一覧（P3-15）は展覧会の行の data-urgent を足す（2026-11-04） */
    var cnt = panel ? [].filter.call(panel.querySelectorAll('.p315-txn-row--active'), function (r) { return !r.closest('[hidden]'); }).length : 0;
    if (panel) panel.querySelectorAll('.p315-exh-card[data-urgent]').forEach(function (r) { cnt += +r.dataset.urgent || 0; });
    var countEl = bar.querySelector('.p315-urgent-filter__count');
    if (countEl) countEl.textContent = String(cnt);
    bar.hidden = cnt === 0;
  });
}
window.p315SyncUrgentCount = p315SyncUrgentCount;

/* P2（展覧会）編集可否（ヘッダーのクイック「編集」ボタン・p2OwnerMenuItems()両方で共用）。
   確認済かつ会期終了後のみ編集不可。それ以外（確認前は会期段階問わず／確認済かつ会期終了前）は編集可。 */
function p2CanEdit() {
  var st = ktnExhState();
  return !(st.confirmed && st.phase === 'after');
}

/* P2（展覧会）オーナーメニュー（単一ソース・p2/p2-1〜p2-6/p2-11/p2-12/p2-12-1/p2-13/p2-14 共通）。
   分岐の主軸は confirmed（管理者確認済かどうか）のみ。publishArrived（公開日到達済かどうか）は
   表示条件に使わない（2026.08.26確定・旧仕様は「確認済かつ公開日到達済の場合のみ」リエゾン/インサイトを
   追加表示していたが、公開日条件は誤りとして撤回。管理者確認が下りた時点で自動的に項目が出る）：
   - 確認前：会期状態に関わらず編集・記事管理・削除のみ（リエゾン/インサイト/QR/フライヤーは非表示）
   - 確認済かつ会期終了後：編集ボタンなし。記事管理＋インサイトのみ（リエゾン作品管理・QR・フライヤーは
     販売期間内かどうかに関わらず非表示＝展覧会単位の運用行為は会期終了で締め切る）。
     例外＝リエゾン+作品管理のみ、salesOver（LIAISON+販売期間終了済）が未成立の間は会期終了後も表示を継続する
     （販売期間が会期後まで続く設計のため・2026.08.30確定）
   - 確認済かつ会期終了前（会期前・会期中とも）：編集・リエゾン/リエゾン+・記事管理・QR・フライヤー・インサイトを
     すべて表示 */
function p2OwnerMenuItems(curPage) {
  /* 並び順（確定）：展覧会編集・リエゾン/リエゾン+・記事・会場チェックインQR・フライヤー・インサイト・削除。
     各項目の表示条件は confirmed（管理者確認済）と phase（会期状態）のみで決まる（publishArrived は不使用）。
     リエゾン+作品管理のみ、会期終了前でも salesOver（LIAISON+販売期間終了済）なら追加で非表示にする
     （販売期間終了後は出品作品を増やしても販売できないため・2026.08.27確定）。
     curPage＝現在開いている管理サブページID（p2-11等）。省略時（トップ/公開サブページからの呼び出し）は
     どの項目とも一致しないため通常のリンクのまま（自己参照判定は無効）。 */
  var st = ktnExhState();
  var edit = ddiP(curPage, 'p2-11', 'edit', '展覧会編集', "location.href='./kotennavi-p2-11.html'");
  /* リエゾンは全展覧会のデフォルト（「利用しない」状態は存在しない・2026-08-26確定）のため無条件に生成 */
  var liaisonLabel = st.liaison === 'plus' ? 'LIAISON+ 展示設定・作品管理' : 'LIAISON 展示設定・作品管理';
  var liaisonTarget = st.liaison === 'plus' ? 'p2-121' : 'p2-12';
  var liaisonItem = ddiP(curPage, liaisonTarget, 'grid', liaisonLabel, 'p2GotoWorks()');
  /* LIAISON+ の展覧会：この展覧会のリエゾン+コンソール（申込と取引の対応）へ直接（2026-11-05） */
  var consoleItem = st.liaison === 'plus' ? ddi('shop', 'LIAISON+ コンソール', false, "location.href='./kotennavi-" + (String(window.ktnState && window.ktnState.role || '').indexOf('gallery') >= 0 ? 'p4-15-1' : 'p3-15-1') + ".html?ex=a1'", 'ktn-ddi--lp') : '';
  var articles = ddiP(curPage, 'p2-13', 'file', '記事管理', "location.href='./kotennavi-p2-13.html'");
  var qr = ddi('qr', '会場チェックイン用QRコードを表示', false, "ktnListQr('venue')");
  var flyer = ddiP(curPage, 'p2-7', 'print', '会場に置く印刷物', "location.href='./kotennavi-p2-7.html'");   /* 会場フライヤーと作品リスト（2026.10.21・P2-7 に一本化） */
  var insight = ddiP(curPage, 'p2-14', 'chart', 'インサイト', "location.href='./kotennavi-p2-14.html'");
  var del = ddi('trash', '削除', true);

  if (!st.confirmed) {
    return [edit, articles, del].join(ddSep());
  }

  if (st.phase === 'after') {
    /* 会期終了後はリエゾン作品管理・QR・フライヤーを一律非表示（販売期間内かどうかは問わない）。
       ただしリエゾン+のみ例外：販売期間が会期終了後まで続く設計のため、salesOverが未成立の間は
       リエゾン+作品管理を残す（会期終了後も出品作品の在庫・申込対応が必要なため・2026.08.30確定）。
       販売期間終了後の取引対応自体はP3-15/P3-16等の作家側コンソールが担う。 */
    var afterItems = [];
    if (st.liaison === 'plus' && !st.salesOver) afterItems.push(liaisonItem); if (consoleItem) afterItems.push(consoleItem);   /* 取引は販売期間のあとも続くので、コンソールはいつも */
    afterItems.push(articles, insight);
    return afterItems.join(ddSep());
  }

  /* 会期終了前でも、リエゾン+の販売期間が終了済みなら作品管理項目のみ非表示（LIAISON無料枠は影響なし） */
  var showLiaisonItem = !(st.liaison === 'plus' && st.salesOver);
  var mid = [edit];
  if (showLiaisonItem) mid.push(liaisonItem); if (consoleItem) mid.push(consoleItem);
  mid.push(articles, qr, flyer, insight);
  return mid.join(ddSep());
}

/* P2 管理者メニュー（オーナーメニューの全項目を含むスーパーセット＋管理者専用項目）。
   オーナーメニューが状態次第で非表示にしている項目（確認前/公開前で消えるインサイト、確認済で消える削除）を
   管理者は常時利用できるよう補完し、さらにクローンを追加する。補完項目は ktn-ddi--admin
   （管理者色の左アクセント）＋「管理者専用」ラベルでオーナーメニュー由来の項目と区別する（2026.08.19）。
   「削除」は ktn-ddi--admin を付けない＝オーナーメニュー由来の項目と同じ見た目（p6の削除と同様）のため、
   「管理者専用」ラベルより前＝オーナーメニュー項目の直後に置く（未確認時に items 自体が末尾に削除を
   含む場合と同じ位置になるよう統一。確認済で items に削除が無い場合のみ、ここで補って同じ位置に出す。
   2026.08.21・ユーザー指摘「p2/p3/p4/p5系では削除が最下行にある、オーナーメニューの位置に合わせて」対応）。 */
function p2AdminMenuItems(curPage) {
  var st = ktnExhState();
  var items = p2OwnerMenuItems(curPage);
  /* p2OwnerMenuItems() は confirmed のみでインサイトを出す（publishArrived は不使用・2026-08-26） */
  var hasInsight = st.confirmed;
  var admin = [];
  if (!hasInsight) admin.push(ddiP(curPage, 'p2-14', 'chart', 'インサイト', "location.href='./kotennavi-p2-14.html'", 'ktn-ddi--admin'));
  admin.push(ddi('clone', 'クローン', false, '', 'ktn-ddi--admin'));
  admin.push(ddi('send', 'SNSテキスト生成', false, 'ktnP2SnsText()', 'ktn-ddi--admin'));
  admin.push(ddi('print', '校正データの表示(印刷)', false, 'ktnP2ProofPrint()', 'ktn-ddi--admin'));
  var hasDel = !st.confirmed;
  var delPrefix = !hasDel ? ddSep() + ddi('trash', '削除', true) : '';
  return items + delPrefix + ddSep() + ddLabel('管理者専用') + admin.join('');
}

/* 「作品へのお問合わせ」メニュー項目のラベル（未返信件数つき・P3/P4 オーナーメニュー共通）。
   件数は pages.js の KTN.inq（作品への問合せのデモデータ）から数える。0件なら件数を出さない。 */
function inqUnreplied(owner, workId) { return (window.KTN && KTN.inq) ? KTN.inq.unrepliedCount(owner, workId) : 0; }
/* 作品ページ（P6/P6-1/P6-2）で表示中の作品＝デモでは creator→w1《オノマトペの庭》／gallery→w3（本番は表示中の作品ID） */
function p6InqWork(role) { return role === 'gallery' ? 'w3' : 'w1'; }
function p6InqCount(role) { return inqUnreplied(role === 'gallery' ? 'gallery' : 'creator', p6InqWork(role)); }
function inqMenuLabel(owner) {
  var n = (window.KTN && KTN.inq) ? KTN.inq.unrepliedCount(owner) : 0;
  /* 項目の件数は通知ではなく「このページで残っている件数」の表示（控えめなグレー・docs/notifications.md） */
  return '作品への問合せ' + (n ? '<span class="ktn-ddi__count" title="未返信 ' + n + '件">' + n + '</span>' : '');
}

/* P3（クリエイター）オーナーメニュー（単一ソース・トップ〜全管理サブページ共通）。
   curPage＝現在開いている管理サブページID。省略時（トップ/公開サブページ）は自己参照判定が無効。
   LIAISON+未申請時（ktnLPApplied()===false）は リエゾン+コンソール／販売代金管理をまとめて隠し、
   取引デスク（P3-16／P4-16）はメニューに置かない＝個別の取引は、リエゾン+コンソールの作品の行から開く（メニューからでは、どの取引を開くか分からない・2026.11.09 ユーザー指示）。
  
   「LIAISON+ の利用を申請する」（p11-4）1項目に差し替える（未申請なら取引・入金も存在し得ないため）。 */
function p3OwnerMenuItems(curPage) {
  /* リエゾン+関連の2項目（申請済）／申込1項目（未申請）は他の項目と同じ ddi/ddiP だが、
     extraCls 'ktn-ddi--lp' でLIAISONブランドのゴールド識別（アイコン色・左アクセント）を付与し、
     申請済/未申請どちらの状態でも同じ見た目でひと目でLIAISON+関連とわかるようにする（2026.08.17）。 */
  var lpBlock = ktnLPApplied()
    ? ddiP(curPage, 'p3-15', 'shop', 'LIAISON+ コンソール', "location.href='./kotennavi-p3-15.html'", 'ktn-ddi--lp') +
      ddiP(curPage, 'p3-17', 'sales', '販売代金管理', "location.href='./kotennavi-p3-17.html'", 'ktn-ddi--lp')
    : ddi('shop', 'LIAISON+ の利用を申請する', false, "location.href='./kotennavi-p11-4.html'", 'ktn-ddi--lp');
  return ddiP(curPage, 'p3-11', 'edit', 'クリエイターページ編集', "location.href='./kotennavi-p3-11.html'") + ddSep() +
    ddiP(curPage, 'p3-18', 'grid', '展覧会を管理', "location.href='./kotennavi-p3-18.html'") +
    ddiP(curPage, 'p3-14', 'frame', 'ポートフォリオ管理', "location.href='./kotennavi-p3-14.html'") +
    ddiP(curPage, 'p3-19', 'file', '記事管理', "location.href='./kotennavi-p3-19.html'") +
    ddiP(curPage, 'p3-20', 'msg', inqMenuLabel('creator'), "location.href='./kotennavi-p3-20.html'") + ddSep() +
    lpBlock +
    ddiP(curPage, 'p3-21', 'sales', 'キャンペーン・特典', "location.href='./kotennavi-p3-21.html'", 'ktn-ddi--lp') + ddSep() +
    ddiP(curPage, 'p3-13', 'watch', 'オーディエンス管理', "location.href='./kotennavi-p3-13.html'") +
    ddiP(curPage, 'p3-12', 'chart', 'インサイト', "location.href='./kotennavi-p3-12.html'") + ddSep() +
    ddi('share', '共有する(SNS・名刺に)', false, "ktnListQr('creator')") +
    ddi('badge', '個展なびバッジを設置する', false, "window.open('./kotennavi-p60-6.html#badge','_blank')") + ddSep() +
    ddi('user', 'myページへ', false, "location.href='./kotennavi-p5.html'");
}

/* P4（ギャラリー）オーナーメニュー（単一ソース・p3と対称・インベントリー管理のみラベル差） */
function p4OwnerMenuItems(curPage) {
  /* p3と同一の見た目ルール（extraCls 'ktn-ddi--lp'）。詳細は p3OwnerMenuItems 側のコメント参照。 */
  var lpBlock = ktnLPApplied()
    ? ddiP(curPage, 'p4-15', 'shop', 'LIAISON+ コンソール', "location.href='./kotennavi-p4-15.html'", 'ktn-ddi--lp') +
      ddiP(curPage, 'p4-17', 'sales', '販売代金管理', "location.href='./kotennavi-p4-17.html'", 'ktn-ddi--lp')
    : ddi('shop', 'LIAISON+ の利用を申請する', false, "location.href='./kotennavi-p11-4.html'", 'ktn-ddi--lp');
  return ddiP(curPage, 'p4-11', 'edit', 'ギャラリーページ編集', "location.href='./kotennavi-p4-11.html'") + ddSep() +
    ddiP(curPage, 'p4-18', 'grid', '展覧会を管理', "location.href='./kotennavi-p4-18.html'") +
    ddiP(curPage, 'p4-14', 'frame', 'インベントリー管理', "location.href='./kotennavi-p4-14.html'") +
    ddiP(curPage, 'p4-19', 'file', '記事管理', "location.href='./kotennavi-p4-19.html'") +
    ddiP(curPage, 'p4-20', 'msg', inqMenuLabel('gallery'), "location.href='./kotennavi-p4-20.html'") + ddSep() +
    lpBlock +
    ddiP(curPage, 'p4-21', 'sales', 'キャンペーン・特典', "location.href='./kotennavi-p4-21.html'", 'ktn-ddi--lp') + ddSep() +
    ddiP(curPage, 'p4-13', 'watch', 'オーディエンス管理', "location.href='./kotennavi-p4-13.html'") +
    ddiP(curPage, 'p4-12', 'chart', 'インサイト', "location.href='./kotennavi-p4-12.html'") + ddSep() +
    ddi('share', '共有する(SNS・名刺に)', false, "ktnListQr('gallery')") +
    ddi('badge', '個展なびバッジを設置する', false, "window.open('./kotennavi-p60-7.html#badge','_blank')") + ddSep() +
    ddi('user', 'myページへ', false, "location.href='./kotennavi-p5.html'");
}

/* P3 管理者メニュー（オーナーメニューの全項目を含むスーパーセット＋管理者専用項目・P2と同一設計・2026-08-19）。
   オーナーメニューは「利用者に今見えているメニュー」を管理者が把握するための表示、実際の操作は
   管理者専用ブロック（ktn-ddi--admin＝左アクセント＋「管理者専用」ラベル）から行う動線を維持する。
   統計はインサイト（オーナーメニュー内に既存）と重複するため置かない。強制退会はクリエイター/ギャラリーが
   必ず持つユーザーロール側（P5）でのみ行うためここには置かない。
   「削除」は ktn-ddi--admin を付けず、p6の削除と同じ見た目（オーナーメニュー由来の項目扱い）で
   オーナーメニュー項目の直後＝「管理者専用」ラベルより前に置く（2026.08.21・ユーザー指摘対応。
   詳細は p2AdminMenuItems 側のコメント参照）。 */
function p3AdminMenuItems(curPage) {
  var admin = ddi('sales', '精算', false, "location.href='./kotennavi-p90-14.html'", 'ktn-ddi--admin') +
    ddi('clone', 'クローン', false, '', 'ktn-ddi--admin');
  return p3OwnerMenuItems(curPage) + ddSep() + ddi('trash', '削除', true) + ddSep() + ddLabel('管理者専用') + admin;
}

/* P4 管理者メニュー（p3と対称・設計理由は p3AdminMenuItems 側のコメント参照） */
function p4AdminMenuItems(curPage) {
  var admin = ddi('sales', '精算', false, "location.href='./kotennavi-p90-14.html'", 'ktn-ddi--admin') +
    ddi('clone', 'クローン', false, '', 'ktn-ddi--admin');
  return p4OwnerMenuItems(curPage) + ddSep() + ddi('trash', '削除', true) + ddSep() + ddLabel('管理者専用') + admin;
}

/* P6（作品）オーナーメニュー（単一ソース）。curPage＝現在開いている管理サブページID（p6-11等）。
   p6-11/p6-12/p6-15はcreator/gallery共有ページ（JSでバー色のみ切替）のため、本関数もロール分岐を持たない
   ＝p6-1/p6-2のオーナーがgalleryでも同じ項目・同じ遷移先で成立する（2026.08.21）。
   LIAISON+作品（p6-2）のみ「削除」を置かない：取引中の作品削除はハレーションが大きいため、
   LIAISON+作品の削除はp3-15/p4-15（リエゾン+コンソール/取引デスク）側の操作に限定する。 */
function p6OwnerItems(curPage, role) {
  var edit = ddiP(curPage, 'p6-11', 'edit', '作品編集', "location.href='./kotennavi-p6-11.html'");
  var insight = ddiP(curPage, 'p6-12', 'chart', 'インサイト', "location.href='./kotennavi-p6-12.html'");
  var articles = ddiP(curPage, 'p6-15', 'file', '記事管理', "location.href='./kotennavi-p6-15.html'");
  /* この作品への問合せ（p6-14）は出品者＝問合せの受信者が使う。ギャラリーが P6-1／P6-2 に出品している作品は
     問合せがギャラリーに届くため、creator／gallery とも表示する（2026.09.28・旧「作家本人のみ」を変更）。 */
  /* 未返信件数のピル付き。行き先は P6-14＝この作品への問合せの一覧（表形式・行を開いて返信）。 */
  var n = p6InqCount(role);
  var inquiries = ddSep() + ddiP(curPage, 'p6-14', 'msg', 'この作品への問合せ' + (n ? '<span class="ktn-ddi__count" title="未返信 ' + n + '件">' + n + '</span>' : ''), "location.href='./kotennavi-p6-14.html?work=" + p6InqWork(role) + "'");
  if (curPage === 'p6-2') return edit + ddSep() + insight + ddSep() + articles + inquiries;
  return edit + ddSep() + insight + ddSep() + articles + inquiries + ddSep() + ddi('trash', '削除', true);
}

/* P7（記事）オーナーメニュー（単一ソース） */
function p7OwnerItems() {
  return ddi('edit', '編集') + ddSep() + ddi('trash', '削除', true);
}

/* P6 管理者メニュー（オーナーメニューの全項目を含むスーパーセット＋管理者専用項目・P2/P3/P4と同一設計）。
   p6-2はオーナーメニューの時点で「削除」を含まない（取引ハレーション防止のため通常のオーナー操作からは
   隠す）が、管理者は例外的に「強制削除」を持つ（2026.08.21・ユーザー指示「p6-2で管理者は強制削除あり
   です」）。通常の「削除」と区別するため専用ラベル＋ktn-ddi--adminアクセントで管理者専用ブロックに置く。 */
function p6AdminItems(curPage) {
  var admin = ddi('clone', 'クローン', false, '', 'ktn-ddi--admin');
  if (curPage === 'p6-2') admin += ddSep() + ddi('trash', '強制削除', true, '', 'ktn-ddi--admin');
  return p6OwnerItems(curPage, 'admin') + ddSep() + ddLabel('管理者専用') + admin;
}

/* P7 記事・管理者専用メニュー（記事はクローン不可のためP6と分離） */
function p7AdminItems() {
  return ddi('trash', '削除', true);
}

/* ══════════════════════════════════
   アクション定義（ページグループ × ロール）
══════════════════════════════════ */
/* パンくずの最後の名前を替える（新規・編集・クローンで画面の名前が変わるページ＝P6-11・P61-11・P90-1-1・2026-12-25） */
KTN.setBcLast = function (label) {
  var p = window.ktnState && window.ktnState.page; if (!p || typeof PAGES === 'undefined' || !PAGES[p] || typeof renderBc !== 'function') return;
  var bc = PAGES[p].bc.slice(); bc[bc.length - 1] = [label, null]; PAGES[p].bc = bc;
  var el = document.getElementById('ktnBc'); if (el) el.innerHTML = renderBc(p);
};
function getActions(page, role) {
  ddSeq = 0; // IDリセット（レンダリングごと）

  /* デモバーの役割ボタンはページによって 'user+creator'/'user+gallery'（p2/p3/p4トップ等）と
     'creator'/'gallery'（管理サブページ等）が混在するため、以降の分岐は正規化した値で判定する。 */
  if (role === 'user+creator') role = 'creator';
  else if (role === 'user+gallery') role = 'gallery';

  /* ── P2 展覧会トップ＋公開サブページ（p2-1〜p2-6・p2-5-1） ── */
  if (['p2', 'p2-1', 'p2-2', 'p2-3', 'p2-4', 'p2-5', 'p2-5-1', 'p2-6'].includes(page)) {
    const cmn = hib('heart', '興味あり！', '', 'interest') + shareBtn() + sep();
    /* 編集の行き先：P2-6（作品リスト）は作品の出品の管理（LIAISON＝P2-12／LIAISON+＝P2-12-1）。ほかは展覧会の編集（P2-11）（2026-10-22 ユーザー） */
    const editHref = page === 'p2-6' ? (document.body.classList.contains('p2-6-plus') ? './kotennavi-p2-12-1.html' : './kotennavi-p2-12.html') : './kotennavi-p2-11.html';
    const editBtn = p2CanEdit() ? owbtn('edit', '編集', "location.href='" + editHref + "'") : '';
    /* P2-6 は作品リスト（出品者が出品した作品の一覧）なので、オーナー以外からの修正依頼は出さない（作品は修正依頼の対象外・2026-10-22 ユーザー） */
    if (role === 'guest' || role === 'login')
      return cmn + ddMore((page === 'p2-6' ? '' : fixItem(page)) + reportItem(page));
    /* P2-6（作品リスト）は会場に置く印刷物なので、オーナーと管理者にガイド（P60-6／P60-7「会場に置く印刷物」）を出す（2026-10-22） */
    const p26Guide = page === 'p2-6' ? owbtn('info', 'ガイド', "window.open('" + (role === 'gallery' ? './kotennavi-p60-7.html' : './kotennavi-p60-6.html') + "#venue-print','_blank')") : '';
    if (role === 'creator' || role === 'gallery')
      return cmn + p26Guide + editBtn + dd('オーナーメニュー', p2OwnerMenuItems());
    if (role === 'admin')
      return cmn + p26Guide + editBtn + dd('オーナーメニュー', p2OwnerMenuItems()) + dd('管理者メニュー', p2AdminMenuItems());
    /* オーナーでも管理者でもない人（ゲスト・ユーザー・ほかのクリエイター・ギャラリー）には「…」を出す（2026-12-25 ユーザー指示） */
    return cmn + ddMore((page === 'p2-6' ? '' : fixItem(page)) + reportItem(page));
  }

  /* ── P2 管理サブページ群（展覧会編集／LIAISON・LIAISON+作品管理／記事管理／インサイト） ── */
  if (['p2-11', 'p2-12', 'p2-121', 'p2-13', 'p2-14', 'p2-7'].includes(page)) {
    /* ガイドボタンのリンク先：p60-6（クリエイター編）/ p60-7（ギャラリー編）FAQの該当チャプターへ。
       p2-11=展覧会の登録・編集チャプター、p2-13=記事の登録・編集チャプター、p2-14=インサイトチャプター
       （p3-12/p4-12のガイドリンクと同じ#insightを参照）。p2-12/p2-121（LIAISON作品管理）は
       まだ該当チャプターが無いため装飾のまま。 */
    const guideFile = role === 'gallery' ? './kotennavi-p60-7.html' : './kotennavi-p60-6.html';
    const guideAnchor = page === 'p2-11' ? '#exhibition-edit' : page === 'p2-13' ? '#article-edit' : page === 'p2-14' ? '#insight-exhibition' : page === 'p2-7' ? '#venue-print' : '';
    /* P2-12＝リエゾン-作品出品ガイド（P70-1）の出品の流れ、P2-12-1＝作品販売ガイド（P70-2）の出品の設定（2026-12-02 ユーザー指摘＝リンクが無かった） */
    const guideUrl = page === 'p2-12' ? './kotennavi-p70-1.html#listing-flow' : page === 'p2-121' ? './kotennavi-p70-2.html#setup' : guideAnchor ? guideFile + guideAnchor : '';
    const guideBtn = owbtn('info', 'ガイド', guideUrl ? `window.open('${guideUrl}','_blank')` : '');
    /* P2-11（展覧会の編集）はオーナーメニューを出さない（2026-11-04 ユーザー指示）：編集の画面からほかの管理へ移る必要はなく、削除はページの下の「削除」で行う */
    if (page === 'p2-11') return guideBtn + (role === 'admin' ? dd('管理者メニュー', p2AdminMenuItems(page)) : '');
    if (role === 'creator' || role === 'gallery')
      return guideBtn + dd('オーナーメニュー', p2OwnerMenuItems(page));
    if (role === 'admin')
      return guideBtn + dd('オーナーメニュー', p2OwnerMenuItems(page)) + dd('管理者メニュー', p2AdminMenuItems(page));
    return '';
  }

  /* ── P3 クリエイタートップ＋公開サブページ（p3-1〜p3-3） ── */
  if (['p3', 'p3-1', 'p3-2', 'p3-3'].includes(page)) {
    const cmn = hib('watch', 'ウォッチ', page === 'p3' ? 'ktnP3WatchHib' : '', 'watch') + shareBtn() + sep();
    if (role === 'guest' || role === 'login')
      return cmn + ddMore(fixItem(page) + reportItem(page));
    /* 編集＝P3-11。ヒーローの「クリエイター情報を編集」をやめ、P2 と同じくパンくずの行に置いた（2026-12-21 ユーザー指示） */
    const p3Edit = owbtn('edit', '編集', "location.href='./kotennavi-p3-11.html'");
    if (role === 'creator')
      return cmn + p3Edit + dd('オーナーメニュー', p3OwnerMenuItems());
    if (role === 'admin')
      return cmn + p3Edit + dd('オーナーメニュー', p3OwnerMenuItems()) + dd('管理者メニュー', p3AdminMenuItems());
    /* オーナーでも管理者でもない人（ゲスト・ユーザー・ほかのクリエイター・ギャラリー）には「…」を出す（2026-12-25 ユーザー指示） */
    return cmn + ddMore(fixItem(page) + reportItem(page));
  }

  /* ── P3 管理サブページ群（プロフィール編集／各種管理ページ・共通オーナーメニュー） ── */
  if (['p3-11', 'p3-12', 'p3-13', 'p3-14', 'p3-15', 'p3-15-1', 'p3-16', 'p3-17', 'p3-18', 'p3-19', 'p3-20', 'p3-21'].includes(page)) {
    /* ガイドリンク：各ページの操作対象に対応するFAQ/ガイド章へ直接結線（2026-08-19 全ページ結線完了）。
       p3-11〜14はp60-6（よくある質問-クリエイター編）の新設章、p3-15〜17はp70-12（LIAISON+取引ガイド出品者編）の
       新設章、p3-18〜19は既存のp60-6章へリンク。 */
    const P3_GUIDE = {
      'p3-11': './kotennavi-p60-6.html#profile-edit',
      'p3-12': './kotennavi-p60-6.html#insight-page',
      'p3-13': './kotennavi-p60-6.html#audience-mgmt',
      'p3-14': './kotennavi-p60-6.html#portfolio-mgmt',
      'p3-15': './kotennavi-p70-12.html#console',
      'p3-15-1': './kotennavi-p70-12.html#console',
      'p3-16': './kotennavi-p70-12.html#trouble',
      'p3-17': './kotennavi-p70-12.html#settlement',
      'p3-18': './kotennavi-p60-6.html#exhibition-edit',
      'p3-19': './kotennavi-p60-6.html#article-edit',
      'p3-20': './kotennavi-p60-6.html#inquiry',
      'p3-21': './kotennavi-p70-2.html#perks',   /* 作品販売ガイドの「特典とクーポン」（2026.10.25・未登録で押しても何も起きなかった） */
    };
    const guideUrl = P3_GUIDE[page] || '';
    const guideBtn = owbtn('info', 'ガイド', guideUrl ? `window.open('${guideUrl}','_blank')` : '');
    if (role === 'creator') return guideBtn + dd('オーナーメニュー', p3OwnerMenuItems(page));
    if (role === 'admin') return guideBtn + dd('オーナーメニュー', p3OwnerMenuItems(page)) + dd('管理者メニュー', p3AdminMenuItems(page));
    return '';
  }

  /* ── P4 ギャラリートップ＋公開サブページ（p4-1〜p4-2） ── */
  if (['p4', 'p4-1', 'p4-2'].includes(page)) {
    const cmn = hib('watch', 'ウォッチ', '', 'watch') + shareBtn() + sep();
    if (role === 'guest' || role === 'login')
      return cmn + ddMore(fixItem(page) + reportItem(page));
    /* 編集＝P4-11。ヒーローの「ギャラリー情報を編集」をやめ、パンくずの行に（2026-12-21 ユーザー指示） */
    const p4Edit = owbtn('edit', '編集', "location.href='./kotennavi-p4-11.html'");
    if (role === 'gallery')
      return cmn + p4Edit + dd('オーナーメニュー', p4OwnerMenuItems());
    if (role === 'admin')
      return cmn + p4Edit + dd('オーナーメニュー', p4OwnerMenuItems()) + dd('管理者メニュー', p4AdminMenuItems());
    /* オーナーでも管理者でもない人（ゲスト・ユーザー・ほかのクリエイター・ギャラリー）には「…」を出す（2026-12-25 ユーザー指示） */
    return cmn + ddMore(fixItem(page) + reportItem(page));
  }

  /* ── P4 管理サブページ群（ギャラリー情報編集／各種管理ページ・共通オーナーメニュー） ── */
  if (['p4-11', 'p4-12', 'p4-13', 'p4-14', 'p4-15', 'p4-15-1', 'p4-16', 'p4-17', 'p4-18', 'p4-19', 'p4-20', 'p4-21'].includes(page)) {
    /* ガイドリンク：各ページの操作対象に対応するFAQ/ガイド章へ直接結線（2026-08-19 全ページ結線完了）。
       p4-11〜14はp60-7（よくある質問-ギャラリー編）の新設章、p4-15〜17はp70-12（LIAISON+取引ガイド出品者編）の
       新設章、p4-18〜19は既存のp60-7章へリンク。 */
    const P4_GUIDE = {
      'p4-11': './kotennavi-p60-7.html#profile-edit',
      'p4-12': './kotennavi-p60-7.html#insight-page',
      'p4-13': './kotennavi-p60-7.html#audience-mgmt',
      'p4-14': './kotennavi-p60-7.html#inventory-mgmt',
      'p4-15': './kotennavi-p70-12.html#console',
      'p4-15-1': './kotennavi-p70-12.html#console',
      'p4-16': './kotennavi-p70-12.html#trouble',
      'p4-17': './kotennavi-p70-12.html#settlement',
      'p4-18': './kotennavi-p60-7.html#exhibition-edit',
      'p4-19': './kotennavi-p60-7.html#article-edit',
      'p4-20': './kotennavi-p60-7.html#inquiry',
      'p4-21': './kotennavi-p70-2.html#perks',   /* 作品販売ガイドの「特典とクーポン」（2026.10.25） */
    };
    const guideUrl = P4_GUIDE[page] || '';
    const guideBtn = owbtn('info', 'ガイド', guideUrl ? `window.open('${guideUrl}','_blank')` : '');
    if (role === 'gallery') return guideBtn + dd('オーナーメニュー', p4OwnerMenuItems(page));
    if (role === 'admin') return guideBtn + dd('オーナーメニュー', p4OwnerMenuItems(page)) + dd('管理者メニュー', p4AdminMenuItems(page));
    return '';
  }

  /* ── P5 myページ＋サブ（p5-1/p5-2含む全サブページ共通「設定」dd・2026-08-14 統合） ── */
  if (['p5', 'p5-1', 'p5-2', 'p5-3', 'p5-4', 'p5-11', 'p5-12', 'p5-13', 'p5-14', 'p5-15', 'p5-16', 'p5-17', 'p5-100'].includes(page)) {
    if (role === 'guest') return '';
    const cmn = page === 'p5' ? shareBtn() + sep() : '';
    /* ガイドリンク：p5-11〜p5-16（myページ管理サブページ）のみ、対応するFAQ/ガイド章へ直接結線
       （P3_GUIDE/P4_GUIDE と同一パターン・2026.08.22）。p5/p5-1〜p5-4（myページ本体・公開サブページ）は
       p3/p4のトップページ同様ガイドボタンを出さない。p5-11〜13はp60-5（よくある質問-ユーザー編）の新設章、
       p5-14〜16は既存p70-11（リエゾン+取引ガイド購入者編）の該当章へリンクする（購入・取引フローは
       既にそちらで一元的に説明済みのため、p60-5側に重複作成しない）。 */
    const P5_GUIDE = {
      'p5-11': './kotennavi-p60-5.html#profile-edit',
      'p5-12': './kotennavi-p60-5.html#password',
      'p5-13': './kotennavi-p60-5.html#notification',
      'p5-14': './kotennavi-p70-11.html#overview',
      'p5-15': './kotennavi-p70-11.html#trouble',
      'p5-16': './kotennavi-p70-3.html#faq',
      'p5-100': './kotennavi-p60-5.html#withdraw',   /* 退会（2026.12.02） */
      'p5-17': './kotennavi-p70-3.html#coupon',   /* 購入ガイドの「クーポンを使うとき」（2026.10.25） */
    };
    const guideUrl = P5_GUIDE[page] || '';
    const guideBtn = guideUrl ? owbtn('info', 'ガイド', `window.open('${guideUrl}','_blank')`) : '';
    /* 'login'＝p5系デモバーでは「本人ではない、別の一般ログインユーザー」を表す
       （CLAUDE.mdユーザー種別表：'user+'のみが「ページオーナー本人」）。
       他人のmyページを見ている状態なので「設定」（本人の会員設定）ddは出さない。
       自分自身のやること（取引）はサイドバーの myページアイコンで知らせる（docs/notifications.md）。
       ガイドは本人の管理サブページに紐づく導線のため、非オーナー閲覧時は出さない（p3/p4と同様）。 */
    if (role === 'login') return cmn;
    /* 'user+'＝p5系デモバーのページオーナー本人ロール（CLAUDE.mdユーザー種別表）。
       'user+creator'/'user+gallery'と違い正規化ブロックの対象外だったため、
       このブランチ内で直接一致条件に含める（p5専用の既存バグ・過去の横展開で発見・修正）。 */
    if (role === 'user+' || role === 'creator' || role === 'gallery')
      return cmn + guideBtn + dd('myメニュー', p5SettingsMenuItems());
    if (role === 'admin')
      return cmn + guideBtn + dd('myメニュー', p5SettingsMenuItems()) + dd('管理者メニュー', p5AdminMenuItems());
    return '';
  }

  /* ── P6 作品 ── */
  if (['p6', 'p6-1', 'p6-2'].includes(page)) {
    const cmn = hib('heart', '興味あり！', '', 'interest') + shareBtn() + sep();
    const editBtn = owbtn('edit', '編集', "location.href='./kotennavi-p6-11.html'");
    /* 問合せする（p6-13）はguestは不可・loginのみ（sitemap: guest=blank, login=W）。 */
    if (role === 'guest')
      return cmn + ddMore(reportItem(page));
    if (role !== 'creator' && role !== 'gallery' && role !== 'admin')   /* ログインしている、オーナーでも管理者でもない人（2026.12.25） */
      return cmn + ddMore(ddi('send', '問合せする', false, "location.href='./kotennavi-p6-13.html?ctx=" + ({ 'p6-1': 'l-creator', 'p6-2': 'lp-creator' }[page] || 'n-creator') + "'") + ddSep() + reportItem(page));
    if (role === 'creator' || role === 'gallery')
      return cmn + editBtn + dd('オーナーメニュー', p6OwnerItems(page, role));
    if (role === 'admin')
      return cmn + editBtn + dd('オーナーメニュー', p6OwnerItems(page, 'admin')) + dd('管理者メニュー', p6AdminItems(page));
    return cmn;
  }

  /* p6-11〜p6-15＝作品-管理サブページ群。オーナーメニュー/管理者メニューはp6/p6-1/p6-2トップと
     同一内容（p6OwnerItems/p6AdminItems・単一ソース）を表示し、サブページを開いていても他の
     管理ページ（編集・インサイト等）へすぐ移動できるようにする（2026.08.21）。
     ガイドボタンのリンク先：creator/gallery共有ページのためロールでp60-6（クリエイター編）/
     p60-7（ギャラリー編）を出し分ける。p6-11=作品の管理章（p60-6は#portfolio-mgmt、p60-7は
     #inventory-mgmt＝章idがファイルで異なる）、p6-12=インサイト章、p6-15=記事の登録・編集章。
     p6-14（この作品へのお問合わせ）は p60-6／p60-7 の「作品へのお問合わせ」章（#inquiry・2026.09.28）。p6-13（問合せを送る側）は出品者のメニューを出さないため対象外。 */
  /* P6-13（作品への問合せを送る画面）＝送る人の画面なので、オーナーメニューは出さず、ガイドは購入ガイド（P70-3）の「よくある質問」（作品への問合せの Q&A がある）へ（2026-12-30・ガイドにはすべて行き先を付ける） */
  if (page === 'p6-13') {
    if (role === 'guest') return '';
    return owbtn('info', 'ガイド', "window.open('./kotennavi-p70-3.html#faq','_blank')");
  }
  if (['p6-11', 'p6-12', 'p6-14', 'p6-15'].includes(page)) {
    const guideFile = role === 'gallery' ? './kotennavi-p60-7.html' : './kotennavi-p60-6.html';
    const P6_GUIDE_ANCHOR = {
      'p6-11': role === 'gallery' ? '#inventory-mgmt' : '#portfolio-mgmt',
      'p6-12': '#insight-artwork',
      'p6-14': '#inquiry',
      'p6-15': '#article-edit',
    };
    const guideAnchor = P6_GUIDE_ANCHOR[page] || '';
    const guideBtn = owbtn('info', 'ガイド', `window.open('${guideFile}${guideAnchor}','_blank')`);
    if (role === 'creator' || role === 'gallery') return guideBtn + dd('オーナーメニュー', p6OwnerItems(page, role));
    if (role === 'admin') return guideBtn + dd('オーナーメニュー', p6OwnerItems(page, 'admin')) + dd('管理者メニュー', p6AdminItems(page));
    return '';
  }

  /* ── P7 記事 ── */
  if (page === 'p7') {
    const cmn = hib('heart', '興味あり！', '', 'interest') + shareBtn() + sep();
    if (role === 'guest' || role === 'login')
      return cmn + ddMore(reportItem(page));
    const p7Edit = owbtn('edit', '編集', "location.href='./kotennavi-p7-11.html?mode=edit'");   /* 行き先が無く動かなかった（2026.12.21） */
    if (role === 'creator' || role === 'gallery')
      return cmn + p7Edit + dd('オーナーメニュー', p7OwnerItems());
    if (role === 'admin')
      return cmn + p7Edit + dd('オーナーメニュー', p7OwnerItems()) + dd('管理者メニュー', p7AdminItems());
    /* オーナーでも管理者でもない人（ゲスト・ユーザー・ほかのクリエイター・ギャラリー）には「…」を出す（2026-12-25 ユーザー指示） */
    return cmn + ddMore(reportItem(page));
  }

  if (page === 'p7-11') {
    /* ガイド＝P60-6／P60-7 の「記事の登録・編集」（押しても何も起きなかった・2026-12-30） */
    const p711Guide = owbtn('info', 'ガイド', "window.open('" + (role === 'gallery' ? './kotennavi-p60-7.html' : './kotennavi-p60-6.html') + "#article-edit','_blank')");
    if (role === 'creator' || role === 'gallery') return p711Guide;
    if (role === 'admin') return p711Guide + sep() + dd('管理者メニュー', ddi('info', '詳細'));
    return '';
  }

  /* ── P8 レビュー ── */
  if (page === 'p8') {
    const cmn = shareBtn() + sep();
    if (role === 'guest' || role === 'login')
      return cmn + ddMore(reportItem(page));
    /* 編集＝P8-11。投稿者本人と A は、ほかのページと同じくパンくずの行に「編集」（ヒーローの「レビューを編集 →」はやめた・2026-12-21 ユーザー指示） */
    const p8Edit = owbtn('edit', '編集', "location.href='./kotennavi-p8-11.html'");
    if (role === 'user' || role === 'user+')
      return cmn + p8Edit;
    if (role === 'admin')
      return cmn + p8Edit + dd('管理者メニュー', ddi('trash', '削除', true));
    /* オーナーでも管理者でもない人（ゲスト・ユーザー・ほかのクリエイター・ギャラリー）には「…」を出す（2026-12-25 ユーザー指示） */
    return cmn + ddMore(reportItem(page));
  }

  if (page === 'p8-11') {
    /* 編集画面の中なので「編集」は出さない（P61-11 と同じ）。非公開・削除は管理者の欄「公開の状態と削除」にもある。ガイド＝P60-5 のレビュー（2026-12-02） */
    var p811Guide = owbtn('info', 'ガイド', "window.open('./kotennavi-p60-5.html#review','_blank')");
    if (role === 'admin') return p811Guide + dd('管理者メニュー', ddi('trash', '削除', true));
    return p811Guide;
  }

  /* ── P61 お知らせ ── */
  if (page === 'p61') {
    if (role === 'admin')
      return dd('管理者メニュー', ddi('plus', '新規作成', false, "location.href='./kotennavi-p61-11.html'"));
    return '';
  }

  if (page === 'p61-1') {
    const cmn = shareBtn() + sep();
    if (role === 'admin')
      return cmn + dd('管理者メニュー', ddi('edit', '編集', false, "location.href='./kotennavi-p61-11.html'") + ddSep() + ddi('trash', '削除', true));
    return cmn;
  }

  if (page === 'p61-11') {
    /* ほかの管理者のページと同じく「マニュアル」（P90-29 のお知らせを直す箇所・2026-12-01 ユーザー指摘＝ガイドのリンクが無かった） */
    if (role === 'admin') return owbtn('info', 'マニュアル', "location.href='./kotennavi-p90-29.html#a-texts'") + dd('管理者メニュー', ddi('trash', '削除', true));
    return '';
  }

  /* ── P10 展覧会検索（ディスカバリー面）── 2026-09-19
     admin が触れるのは**運営が決める枠の中身**だけ＝〈ピックアップ〉（棚の差し込み枠2つ・
     PICKS レール・結果末尾の「今日のピックアップ」が引く条件）と〈季節の言葉〉（PICKS 枠③）。
     どちらも P90-17「検索・特集管理」の**検索の設定タブ**にあり、そのアンカーへ直接降ろす。
     **棚そのものは編集対象ではない**（近くの展覧会・今日から開催・もうすぐ終了…は見出しも条件も
     固定で、並び順も意味の階層で決まっている＝追174-79 ②③）。だからここに「棚を編集」は出さない。
     軸ページ側の設定（導入文・注目のエリア）は P10-4 系のメニューが持つので重複させない。 */
  /* ── P1 トップ：運営が決める部分（巻頭の見出し・PICK UP）は P90-19「トップページの管理」（2026-10-07） ── */
  if (page === 'p1') {
    if (role === 'admin') return dd('管理者メニュー',
      ddi('grid', 'PICK UP を編集', false, "location.href='./kotennavi-p90-19.html#pickup'") +
      ddi('edit', '巻頭の見出しを編集', false, "location.href='./kotennavi-p90-19.html'"));
    return '';
  }
  if (page === 'p10') {
    if (role === 'admin') return dd('管理者メニュー',
      ddi('grid', 'ピックアップを編集', false, "location.href='./kotennavi-p90-17.html#p9017-picks'") +
      ddi('edit', '季節の言葉を編集', false, "location.href='./kotennavi-p90-17.html#p9017-season'"));
    return '';
  }

  /* P10-1/2/3（作品・クリエイター・ギャラリーの検索）＋ P10-5/6/7（分類索引・追174-169で追加）。
     設定の実体（簡易ピックアップマスタ）は P90-17 の種別タブに実装済み（追174-166）。
     索引ページ（P10-5/6/7）は導入文が固定文で編集対象を持たない（P90-17「軸ページの仕組み」も
     明記）ため、search（検索）側と同じ「検索・特集管理をひらく」リンク1本に揃える＝
     索引を見ている admin も、同じドメインのピックアップマスタへ同じ入口から辿れるようにする
     （2026.09.23・ユーザー指示）。 */
  var P10_KIND = { 'p10-1': 'work', 'p10-2': 'creator', 'p10-3': 'gallery', 'p10-5': 'work', 'p10-6': 'creator', 'p10-7': 'gallery' };
  if (P10_KIND[page]) {
    if (role === 'admin') return dd('管理者メニュー',
      ddi('grid', '検索・特集管理をひらく', false,
        "location.href='./kotennavi-p90-17.html?kind=" + P10_KIND[page] + "'"));
    return '';
  }

  /* ── P10-4-2〜5 軸ページ（場所・年鑑・アーカイブ・ジャンル・行きやすさで共通） ──
     軸ページは自動生成なので admin の主機能は削除ではなく導入文のテキスト編集。
     公開/非公開の反復はURLの評価を落とすため、非公開ではなくハブ露出の調整で扱う（追174-46③）。
     **p10-4-5（行きやすさ軸）が配列から漏れていて管理者メニューごと出ていなかった（追174-64で是正）。**
     遷移先は軸ごとの編集画面ではなく、軸の一覧から導入文とハブ露出をまとめて編集する P90-17（追174-65）。
     軸は自動生成の集合（47都道府県×2＋ジャンル＋行きやすさ＋年）なので、ページ単位の編集画面を持たせると
     100枚以上の管理URLができてしまう。?ax= でその軸のタブを開いた状態で着地させる。 */
  var AXKIND = { 'p10-4-2': 'area', 'p10-4-1': 'year', 'p10-4-3': 'archive', 'p10-4-4': 'genre', 'p10-4-5': 'access' };
  if (AXKIND[page]) {
    if (role === 'admin') return dd('管理者メニュー',
      ddi('edit', '導入文を編集', false, "location.href='./kotennavi-p90-17.html?ax=" + AXKIND[page] + "'") +
      ddi('grid', 'ハブへの掲載設定', false, "location.href='./kotennavi-p90-17.html#p9017-hl'"));
    return '';
  }

  /* ── P10-4 軸インデックス ──
     注目枠は自動選定（固定枠＋日替わりローテーション）なので、admin の操作は個別の編集ではなく
     「どの軸を枠に載せるか」＝露出の調整。軸ページ自体は非公開にしない（追174-46③・追174-49）。
     P10-4 自身の導入文は HTML 直書きの固定文なので、ここに「導入文を編集」は出さない（追174-90）。
     編集できる導入文は軸ページ（P10-4-2〜5）の分だけで、そちらは P90-17 の「軸ページ一覧」が持つ。 */
  if (page === 'p10-4') {
    if (role === 'admin') return dd('管理者メニュー',
      ddi('grid', '注目のエリアの選定設定', false, "location.href='./kotennavi-p90-17.html#p9017-hl'"));
    return '';
  }

  /* ── P10-5-1/6-1/7-1（年間ランキング） ──
     管理者メニューは未着手（別ラウンド判断）。ランキング3枚は年鑑（P10-4-1）と同じく
     年が終われば凍結する層なので、admin操作を設けるならP90-17の受け口も年鑑と同じ形でよいか
     合わせて判断する。P10-5/6/7（分類索引）は上のP10_KINDに合流済み（追174-169）。 */

  /* ── P60 ガイド・法的ページ ── */
  /* ガイドの「編集」＝P60-21 ガイドの編集（?page= でそのガイド・2026-11-01） */
  /* よくある質問のページ（P60-5〜7）は、Q&A の本文を P90-24「Q&A 管理」で直す（2026-11-07） */
  if (['p60-5', 'p60-6', 'p60-7'].includes(page)) {
    if (role === 'admin') return dd('管理者メニュー', (page === 'p60-5' ? ddi('edit', 'ガイドの編集', false, "location.href='./kotennavi-p60-21.html?page=" + page + "'") : '') + ddi('edit', 'Q&A 管理', false, "location.href='./kotennavi-p90-24.html'"));
    return '';
  }
  if (['p60', 'p60-1', 'p60-2', 'p60-3', 'p60-4', 'p60-5', 'p60-8', 'p60-9', 'p60-18', 'p60-10', 'p60-16', 'p60-17'].includes(page)) {
    if (role === 'admin') return dd('管理者メニュー', ddi('edit', '編集', false, "location.href='./kotennavi-p60-21.html?page=" + page + "'"));
    return '';
  }

  /* ── P70 LIAISONガイド ── */
  if (['p70', 'p70-1', 'p70-2', 'p70-3', 'p70-4', 'p70-6', 'p70-8', 'p70-9', 'p70-11', 'p70-12'].includes(page)) {
    if (role === 'admin') return dd('管理者メニュー', ddi('edit', '編集', false, "location.href='./kotennavi-p60-21.html?page=" + page + "'"));
    return '';
  }

  /* ── P90 管理者 ── */
  if (page === 'p90-1') {
    if (role === 'admin') return dd('管理者メニュー',
      ddi('plus', '新規展覧会') + ddi('user', '新規ユーザー') + ddi('edit', '新規クリエイター') + ddSep() +
      ddi('chart', 'ダッシュボード'));
    return '';
  }

  if (['p90-2', 'p90-2-1', 'p90-9', 'p90-10', 'p90-11', 'p90-11-1', 'p90-13', 'p90-14', 'p90-17', 'p90-18', 'p90-20', 'p90-24', 'p90-31', 'p90-31-1', 'p90-32'].includes(page)) {
    /* 「マニュアル」＝P90-29 管理者マニュアル（サイト全体・業務ごと。開いたページの業務の箇所へ・2026-11-09） */
    var MANUAL_AT = { 'p90-32': 'a-terms', 'p90-13-1': 'l-txn', 'p90-31': 'a-invite', 'p90-31-1': 'a-invite', 'p90-30': 'a-texts', 'p90-2': 'e-apply', 'p90-2-1': 'e-apply', 'p90-9': 'a-texts', 'p90-10': 'l-txn', 'p90-11': 'a-lp-apply', 'p90-11-1': 'a-lp-apply', 'p90-13': 'refund', 'p90-14': 'l-payout', 'p90-17': 'a-site', 'p90-18': 'a-texts', 'p90-20': 'a-campaign', 'p90-24': 'a-texts' };
    if (role === 'admin') return owbtn('info', 'マニュアル', "location.href='./kotennavi-p90-29.html" + (MANUAL_AT[page] ? '#' + MANUAL_AT[page] : '') + "'");
    return '';
  }

  return '';
}

/* ══════════════════════════════════
   パンくず生成
══════════════════════════════════ */
function renderBc(page, bcOverride) {
  const p = PAGES[page];
  const bc = bcOverride || (p && p.bc);
  if (!bc) return '';
  return bc.map((c, i) => {
    const isLast = i === bc.length - 1;
    const isAnc = i === 0 && bc.length > 2; /* モバイルで省略するのはTopのみ。カテゴリ・エンティティ名は残す */
    const badge = c[2] === 'l'
      ? `<span class="ktn-bc__badge ktn-bc__badge--l">LIAISON</span>`
      : c[2] === 'lp'
        ? `<span class="ktn-bc__badge ktn-bc__badge--lp">LIAISON+</span>`
        : '';
    const sep = i > 0 ? `<span class="ktn-bc__sep">›</span>` : '';
    if (isLast || !c[1])
      return `${sep}<span class="ktn-bc__current">${c[0]}${badge}</span>`;
    return `${sep}<a href="${c[1]}" class="ktn-bc__link${isAnc ? ' ktn-bc__link--anc' : ''}">${c[0]}</a>`;
  }).join('');
}

/* ══════════════════════════════════
   状態・レンダリング
══════════════════════════════════ */

function getWidthVar() {
  const w = document.body.dataset.w;
  if (w) return 'var(--w-' + w + ')';
  return 'var(--w-detail)';
}


/* P5 系（ユーザーの公開のページ）：見ている人に合わせた表示（2026-12-26 後工程の指摘・ユーザー確認）。
   ロールだけで決める：user+＝本人／login＝他のユーザー／guest／admin（他のユーザーと同じ見え方。管理者はユーザーの機能を使わないので、ボタンは押されていない状態）。
   ①本人だけの帯（アクションした履歴＝.p5-owner-only）は本人のときだけ（body.p5-other で隠す）。
   ②ウォッチ・興味あり！のボタンは見ている人の状態：本人＝本人の状態（HTML に書いた状態）／他のユーザー＝その人の状態（デモは3枚に1枚だけ押されている）／ゲスト・管理者＝すべて押されていない。
   本番は、ページのデータ（本人の履歴）と、見ている人のウォッチ・興味あり！の状態を別々に返す */
var KTN_P5_VIEW_PAGES = ['p5', 'p5-1', 'p5-2', 'p5-3', 'p5-4'];
function ktnP5Viewer() {
  var st = window.ktnState || {}; if (KTN_P5_VIEW_PAGES.indexOf(st.page) < 0) return;
  var role = window.curRole || (window.KTN && KTN.role) || st.role || 'guest', owner = role === 'user+', none = role === 'guest' || role === 'admin';
  /* 本人が押して変えた状態は、本人の状態として覚える（ロールを切り替えて戻ったときに元に戻らないように） */
  if (!ktnP5Viewer._bound) { ktnP5Viewer._bound = true; document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-action="watch"],[data-action="interest"]'); if (!b || (window.curRole || (window.KTN && KTN.role)) !== 'user+') return; setTimeout(function () { b.dataset.ownerOn = b.classList.contains('on') ? '1' : '0'; }, 0); }); }
  document.body.classList.toggle('p5-other', !owner);
  document.querySelectorAll('.p5-owner-only').forEach(function (el) { el.style.display = ''; });
  var LBL = { watch: ['ウォッチする', 'ウォッチを解除する'], interest: ['興味あり！に追加する', '興味あり！を解除する'] };
  var btns = Array.prototype.filter.call(document.querySelectorAll('[data-action="watch"],[data-action="interest"]'), function (b) { return !b.closest('.ktn-header,.dbar,.ktn-sidebar,.ktn-bottom-nav'); });
  btns.forEach(function (b, i) {
    if (!b.dataset.ownerOn) b.dataset.ownerOn = b.classList.contains('on') ? '1' : '0';
    var on = owner ? b.dataset.ownerOn === '1' : none ? false : (i % 3 === 0);
    b.classList.toggle('on', on);
    var a = b.dataset.action, tip = b.querySelector('.tip'); if (tip && LBL[a]) tip.textContent = on ? LBL[a][1] : LBL[a][0];
    if (b.dataset.off && b.dataset.on) { var tn = Array.prototype.find.call(b.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); if (tn) tn.textContent = ' ' + (on ? b.dataset.on : b.dataset.off); }
  });
}
/* ロール / ページ切替 */
function setR(v, btn) {
  curRole = v;
  document.querySelectorAll('.dbar [onclick^="setR"]').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  renderAll();
}
function setP(v, btn) {
  curPage = v;
  document.querySelectorAll('.dbar [onclick^="setP"]').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  renderAll();
}

/* ══════════════════════════════════
   公開API
   各ページHTMLで呼び出す:

     KTN.init({ page: 'p2-3', role: 'guest' });

   Drupal では:
     KTN.init({ page: '{{ page_id }}', role: '{{ user_role }}' });
══════════════════════════════════ */
window.KTN = window.KTN || {};

/* ── 場所（都道府県）のマスタ＝サイト全体の単一ソース ──
   P10系の検索ドロワー（下の _p10PrefPanelHtml）と、軸ページ側（pages.js の KTN.axis）が
   同じ47都道府県を二重に持たないよう、ここ1箇所だけが持つ。
   **KTN.init の中に置かないこと（追174-69）**：pages.js の KTN.axis は
   「スクリプト読み込み時」に KTN.P10_PREF_GROUPS / KTN.P10_PREF_SLUGS を読んで
   PREFS を組み立てる。init は DOMContentLoaded で走るので、init の中で代入すると
   pages.js が読む時点ではまだ空で、P10-4 の「エリアから探す」が0件・チップ0個になる。
   マスタ（データ）は init（画面初期化）と寿命が違う＝読み込み時に確定させる。 */
var P10_PREF_GROUPS = [
  ['北海道・東北', ['北海道', '青森', '岩手', '宮城', '秋田', '山形', '福島']],
  ['関東', ['茨城', '栃木', '群馬', '埼玉', '千葉', '東京', '神奈川']],
  ['中部', ['新潟', '富山', '石川', '福井', '山梨', '長野', '岐阜', '静岡', '愛知']],
  ['近畿', ['三重', '滋賀', '京都', '大阪', '兵庫', '奈良', '和歌山']],
  ['中国・四国', ['鳥取', '島根', '岡山', '広島', '山口', '徳島', '香川', '愛媛', '高知']],
  ['九州・沖縄', ['福岡', '佐賀', '長崎', '熊本', '大分', '宮崎', '鹿児島', '沖縄']]
];
/* クイック行に出していない追加タグ。data-f 付き＝実フィルタ（該当0件ならゼロヒット表示になる） */
var P10_MORE_TAGS = ['日本画', '水彩', '彫刻', '立体', 'インスタレーション', 'メディアアート', 'イラスト', 'デザイン', '染織', 'ガラス', '漆芸', '金工', '木工', 'ドローイング'];
/* 東京のエリア区分（[フィルタ値=表示名, 通称, 含まれる区]）。
   東京だけ掲載数が突出するため都道府県より細かい単位を持たせる（他県は市区町村単位を持たない）。
   区の並びは代表例＝本番では Drupal 側の市区町村マスタから引く。
   通称（2列目）は方角名だけでは土地勘のない人に場所が伝わらないための手がかり。**6件すべてに入れる**
   （2026.09.08・旧は都心部/東部/西部の3件だけ）＝一部だけ通称があると「通称のあるエリアが特別」に見え、
   欠けている行は情報が足りないまま残る。括弧は表示側で付ける＝通称だけを他の場所で使い回せるようにする。
   **通称は補助で、主表示は方角名のまま**：6区分は東京都を余さず分割しているが通称は区の一部しか
   指さないので、通称を主にすると「銀座を選んだのに丸の内が出る」ように読めてしまう。
   pages.js の KTN.axis.AREAS が同じ通称を alias として持つ（本番は同じマスタ）。片方だけ直さない。 */
var P10_TOKYO_AREAS = [
  ['東京都心部', '銀座・丸の内', '千代田区、中央区、港区'],
  ['東京東部', '上野・谷根千', '江東区、台東区、墨田区、荒川区、足立区、葛飾区、江戸川区'],
  ['東京西部', '新宿・渋谷', '新宿区、渋谷区、中野区、杉並区、練馬区'],
  ['東京南部', '天王洲・自由が丘', '品川区、目黒区、世田谷区、大田区'],
  ['東京北部', '池袋・本郷', '文京区、豊島区、北区、板橋区'],
  ['東京23区以外', '吉祥寺・国立', '市部・島しょ']
];
/* 都道府県スラッグ（軸ページのURL）。小文字ヘボン式・長音なし・都道府県サフィックスなし。
   47件で凍結する＝一度公開したURLは変えない（追174-46②）。
   軸ページ（p10-4-2）が同じ都道府県リストを二重に持たないよう、グループ表と一緒に KTN へ出す。 */
KTN.P10_PREF_GROUPS = P10_PREF_GROUPS;
KTN.P10_PREF_SLUGS = {
  '北海道': 'hokkaido', '青森': 'aomori', '岩手': 'iwate', '宮城': 'miyagi', '秋田': 'akita', '山形': 'yamagata', '福島': 'fukushima',
  '茨城': 'ibaraki', '栃木': 'tochigi', '群馬': 'gunma', '埼玉': 'saitama', '千葉': 'chiba', '東京': 'tokyo', '神奈川': 'kanagawa',
  '新潟': 'niigata', '富山': 'toyama', '石川': 'ishikawa', '福井': 'fukui', '山梨': 'yamanashi', '長野': 'nagano', '岐阜': 'gifu', '静岡': 'shizuoka', '愛知': 'aichi',
  '三重': 'mie', '滋賀': 'shiga', '京都': 'kyoto', '大阪': 'osaka', '兵庫': 'hyogo', '奈良': 'nara', '和歌山': 'wakayama',
  '鳥取': 'tottori', '島根': 'shimane', '岡山': 'okayama', '広島': 'hiroshima', '山口': 'yamaguchi', '徳島': 'tokushima', '香川': 'kagawa', '愛媛': 'ehime', '高知': 'kochi',
  '福岡': 'fukuoka', '佐賀': 'saga', '長崎': 'nagasaki', '熊本': 'kumamoto', '大分': 'oita', '宮崎': 'miyazaki', '鹿児島': 'kagoshima', '沖縄': 'okinawa'
};

/* ══ 管理者の種類（3種類・2026-10-29・docs/admin-roles.md）══
   E＝編集・問合せ対応／L＝LIAISON+ 対応（E のすべて＋LIAISON+）／A＝admin（すべて）。入れ子（E ⊂ L ⊂ A）。
   P90 系のページごとに「使える一番下の種類」を ADMIN_PAGE に持つ（単一ソース）。{ view, edit } は「view の種類は見るだけ・edit から操作できる」。
   プロトタイプ：種類はデモバーで切り替え、sessionStorage に残す（ページを移っても同じ種類のまま）。
   本番：Drupal のロール＋権限で持ち、API でも同じ判定で止める（画面で隠すだけにしない）。 */
KTN.ADMIN_LEVELS = { E: { n: 1, label: 'モデレーター' }, L: { n: 2, label: 'LIAISON+管理者' }, A: { n: 3, label: 'Admin' } };   /* 画面に出す種類の名前（2026.12.26 ユーザー判断・デモバーのボタンは「管理者-A」などのまま） */
KTN.ADMIN_PAGE = {
  'p90': 'E', 'p90-29': 'E', 'p90-2': 'E', 'p90-2-1': 'E', 'p90-4': 'E', 'p90-5': 'E', 'p90-7': 'E', 'p90-8': 'E', 'p90-21': 'E', 'p90-21-1': 'E',
  'p90-12': 'L', 'p90-13': 'L', 'p90-13-1': 'L', 'p90-14': 'L', 'p90-15': 'L', 'p90-16': 'L', 'p90-20': { view: 'L', edit: 'A' },
  'p90-3': 'E',
  'p90-32': 'A', 'p90-1': 'A', 'p90-10': 'A', 'p90-1-1': 'A', 'p90-23': 'A', 'p90-6': 'A', 'p90-9': 'A', 'p90-11': 'A', 'p90-11-1': 'A', 'p90-17': 'A', 'p90-18': 'A', 'p90-24': 'A', 'p90-30': 'A', 'p90-25': 'A', 'p90-31': 'A', 'p90-31-1': 'A', 'p90-19': 'A', 'p90-22': 'A', 'p90-28': 'A', 'p60-21': 'A', 'p61-11': 'A'
};
KTN.adminLevel = function () {
  try { var v = sessionStorage.getItem('ktn-admin-level'); if (KTN.ADMIN_LEVELS[v]) return v; } catch (e) {}
  return KTN._adminLevel || 'A';
};
KTN.setAdminLevel = function (lv) {
  KTN._adminLevel = lv;
  try { sessionStorage.setItem('ktn-admin-level', lv); } catch (e) {}
  /* P90 系はページごと出し分けるので読み直す。公開のページはヘッダーと管理者だけの表示を描き直すだけ（デモバーのロールを保つ） */
  if (KTN.ADMIN_PAGE[window.ktnState.page]) { location.reload(); return; }
  document.querySelectorAll('[data-admin-level]').forEach(function (b) { b.classList.toggle('on', b.dataset.adminLevel === lv); });
  if (window.ktnRender) window.ktnRender();
  if (typeof syncAdminNote === 'function') syncAdminNote();
  document.dispatchEvent(new CustomEvent('ktn:adminlevel', { detail: lv }));
};
/* data-admin-lv="L|A"：その種類より下の管理者には出さない（管理者マニュアル P90-29 の業務・手順など・2026-11-09 ユーザー指示＝権限の少ない管理者は上の管理者の文を見られない）。
   本番はサーバーが、その管理者の種類で見せる部分だけを返す（画面で隠すだけにしない） */
function ktnAdminLvFilter() {
  var els = document.querySelectorAll('[data-admin-lv]'); if (!els.length) return;
  var n = KTN.ADMIN_LEVELS[KTN.adminLevel()].n;
  els.forEach(function (el) { var need = KTN.ADMIN_LEVELS[el.getAttribute('data-admin-lv')]; el.hidden = !!need && n < need.n; });
}
window.ktnAdminLvFilter = ktnAdminLvFilter;
/* admin（すべての権限）か。公開のページの管理者メニュー・管理者だけの表示（コメントの削除など）はこれで判定する（案2） */
KTN.isFullAdmin = function () { return window.ktnState && window.ktnState.role === 'admin' && KTN.adminLevel() === 'A'; };
/* ヘッダーを描くときのロール：公開のページで admin 以外の管理者は、管理者の操作を持たない役割（staff）として描く。ヘッダーを自前で描くページ（P6 系）もこれを通す */
/* E・L（staff）の公開のページのヘッダー：オーナーと同じ「編集」だけを出す（2026-12-21 ユーザー判断・追174-357 の小さな例外）。
   その編集画面を開ける管理者にだけ＝展覧会・クリエイター・ギャラリー・記事・レビュー。作品（P6 系）は編集が A だけなので出さない。
   削除・非公開などは編集画面の下の管理者の欄（ヘッダーには出さない）。この道から開いた操作は件の ③ に自動では残らない（補足に書く） */
function ktnStaffActions(page) {
  var to = /^p2(-[1-5]|-5-1)?$/.test(page) ? 'p2-11' : /^p3(-[1-3])?$/.test(page) ? 'p3-11' : /^p4(-[12])?$/.test(page) ? 'p4-11' : page === 'p7' ? 'p7-11.html?mode=edit' : page === 'p8' ? 'p8-11' : '';
  if (!to) return '';
  return owbtn('edit', '編集', "location.href='./kotennavi-" + (to.indexOf('.html') > 0 ? to : to + '.html') + "'");
}
KTN.headerRole = function (page, role) { return (role === 'admin' && !KTN.ADMIN_PAGE[page] && KTN.adminLevel() !== 'A') ? 'staff' : role; };
/* そのページを、今の種類で：'edit'＝使える／'view'＝見るだけ／false＝開けない */
KTN.adminAccess = function (page, lv) {
  var need = KTN.ADMIN_PAGE[page];
  if (!need) return 'edit';
  lv = KTN.ADMIN_LEVELS[lv || KTN.adminLevel()].n;
  if (typeof need === 'string') return lv >= KTN.ADMIN_LEVELS[need].n ? 'edit' : false;
  if (lv >= KTN.ADMIN_LEVELS[need.edit].n) return 'edit';
  return lv >= KTN.ADMIN_LEVELS[need.view].n ? 'view' : false;
};
/* ══ 削除の決まり（管理者・2026-10-29・docs/admin-roles.md）══
   展覧会・クリエイター・ギャラリー・作品・記事・レビュー・コメントの削除は、どれもこのモーダルを通す。
   理由（選択＋詳しい内容・どちらも必須）を書かないと消せない。消すと、理由つきの自動メール A-D-01J が管理者あてに届く（本番）。
   KTN.adminDelete({ kind:'作品', name:'オノマトペの庭', onDone:function(reason){…} })。外枠は P2-11 の確認モーダル（.p211-modal）と同じ */
/* 確認を依頼された展覧会（確認待ち）を管理者が削除するときの理由（2026-11-14 ユーザー指示）。選んだ理由は、オーナーへの自動のメール A-D-06 に載る（詳しい内容は管理者あての A-D-01J と記録にだけ残る） */
KTN.REVIEW_DELETE_REASONS = ['内容に不備がある(確認のお願いにお返事がない など)', '掲載の基準に合わない', 'すでに掲載されている展覧会と重複している', 'その他'];
KTN.REVIEW_DELETE_NOTE = '削除すると元に戻せません。オーナーに、選んだ理由を書いたメール(A-D-06)が自動で届きます。詳しい内容は、管理者あての削除の通知(A-D-01J)と記録にだけ残ります。';
KTN.DELETE_REASONS = ['重複している(同じ内容のページがほかにある)', '掲載の対象者からの削除の依頼', '問題報告への対応(掲載の方針に反する)', '投稿者からの依頼', 'その他'];
function ktnAfterText(label, doneLabel) {
  if (doneLabel && /ました$/.test(doneLabel)) return doneLabel.replace(/ました$/, 'たあとに開けます');
  if (/する$/.test(label || '')) return label.replace(/する$/, 'したあとに開けます');
  if (/[えけせてねべめれげぜでじぎ]る$/.test(label || '')) return label.replace(/る$/, 'たあとに開けます');   /* 進める→進めたあとに など（一段の動詞） */
  return '「' + (label || '操作') + '」のあとに開けます';
}
KTN.afterText = ktnAfterText;
/* 理由を聞かない操作の確認（2026-11-23・P90-12 の「公開に戻す」）。o＝{ title, note, okLabel, doneLabel, danger, done, onDone, mail（KTN.mailBox の設定） }。
   mail があるときは、操作しても閉じず、操作のボタンの下の開閉のボタンが押せるようになる（P90-5 の削除と同じ形） */
/* 機能申込（P11-2・P11-3・P11-4）の取り下げと再申込（2026-11-23 ユーザー確認）。
   ・審査中（確認中・口座登録・Stripe の審査中）は、本人が「申込を取り下げる」→ 取消（本人の取り下げ）。事務局へ自動のメール（P11-2／P11-3＝A-M-12J・register@／P11-4＝A-M-13J・liaison@）。本人へはメールを送らない（画面に出る）
   ・取消のあとは「改めて申し込む」＝前の内容が入った申込フォーム（新しい申込として審査）。事務局が取消のときに「再申込を受け付けない」を選んだときは出さず「お問い合わせください」
   o＝{ key, pending:[バナーの id], cancelled:バナーの id, mail:'A-M-12J', mailTo:'register@', setMode(mode), agree:同意のチェックの選択子, blocked()：再申込を止める別の理由 }。
   デモは sessionStorage ktnApplyCancel:{key}＝{ by:'office'|'self', no:true|false }。デモバーに「取消：事務局／本人の取り下げ」「再申込：受け付ける／受け付けない」 */
KTN.applyFlow = function (o) {
  var KEY = 'ktnApplyCancel:' + o.key;
  function rd() { try { return JSON.parse(window.sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function wr(v) { try { window.sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function el(id) { return document.getElementById(id); }
  /* 審査中のバナーに「申込を取り下げる」 */
  (o.pending || []).forEach(function (id) {
    var b = el(id); if (!b || b.querySelector('[data-apply-withdraw]')) return;
    b.insertAdjacentHTML('beforeend', '<p class="p114-status-notice__acts"><button type="button" class="ktn-op-btn ktn-op-btn--sm ktn-op-btn--danger-outline" data-apply-withdraw>申込を取り下げる</button></p>');
    b.querySelector('[data-apply-withdraw]').onclick = function () {
      KTN.opConfirm({ title: 'お申込みを取り下げますか？', okLabel: '取り下げる', danger: true,
        note: '取り下げると、審査は止まります。改めてお申込みいただく場合は、最初からお手続きください。',
        done: false,
        onDone: function () { wr({ by: 'self', no: false }); o.setMode('cancelled');
          /* 取り下げたら、トーストではなく完了のモーダルで知らせ、閉じるとこのページを離れる（2026-11-24 ユーザー指示）。事務局へのメール（A-M-12J／A-M-13J）は自動 */
          setTimeout(function () { KTN.submitDone({ title: 'お申込みを取り下げました', message: 'お申込みの取り下げを受け付けました。<br>改めてお申込みいただく場合は、最初からお手続きください。', action: { label: 'トップページへ', href: './kotennavi-p1.html' } }); }, 50); } });
    };
  });
  /* デモバー */
  var bar = el('dbar') || document.querySelector('.dbar');
  if (bar && !bar.querySelector('[data-apply-demo]')) {
    var s = rd();
    bar.insertAdjacentHTML('beforeend', '<span class="dbar-sep" data-apply-demo>取消：</span><button class="dbtn' + (s.by !== 'self' ? ' on' : '') + '" data-apply-by="office">事務局</button><button class="dbtn' + (s.by === 'self' ? ' on' : '') + '" data-apply-by="self">本人の取り下げ</button>' +
      '<span class="dbar-sep">再申込：</span><button class="dbtn' + (!s.no ? ' on' : '') + '" data-apply-no="0">受け付ける</button><button class="dbtn' + (s.no ? ' on' : '') + '" data-apply-no="1">受け付けない</button>');
    bar.addEventListener('click', function (e) {
      var by = e.target.closest('[data-apply-by]'), no = e.target.closest('[data-apply-no]'); if (!by && !no) return;
      var v = rd(); if (by) v.by = by.dataset.applyBy; if (no) v.no = no.dataset.applyNo === '1'; wr(v);
      bar.querySelectorAll('[data-apply-by]').forEach(function (x) { x.classList.toggle('on', x.dataset.applyBy === (v.by || 'office')); });
      bar.querySelectorAll('[data-apply-no]').forEach(function (x) { x.classList.toggle('on', (x.dataset.applyNo === '1') === !!v.no); });
      o.setMode('cancelled');
    });
  }
  /* 取消のバナーの中身（setMode のたびに呼ぶ） */
  function render() {
    var b = el(o.cancelled);
    /* 本人が取り下げた申込は、フォーム（と申込の流れ）を見せない＝状態の帯と「最初から申し込む」だけ（2026-12-02 ユーザー指示）。事務局の取消は、何を取り消されたか確かめられるよう読み取り専用のまま */
    document.body.classList.toggle('is-apply-withdrawn', !!(b && !b.hidden && rd().by === 'self'));
    if (!b || b.hidden) return;
    var v = rd(), self = v.by === 'self', blocked = v.no || (o.blocked && o.blocked());
    var tt = b.querySelector('.p114-status-notice__title'), ds = b.querySelector('.p114-status-notice__desc');
    if (tt) tt.textContent = self ? 'お申込みを取り下げました' : 'お申込みは取消となりました';
    if (ds) ds.textContent = self ? 'このお申込みは、取り下げられています。' : '今回のお申込みは取消になりました。理由につきましては、お送りしたメールをご確認ください。';
    /* 本人が取り下げたときは、前の内容を使わず、最初からやり直す（2026-11-23 ユーザー指示）。事務局の取消のときは、前の内容が入ったフォームで申し込み直す */
    var acts = b.querySelector('[data-apply-again]'); if (acts) acts.remove();
    b.insertAdjacentHTML('beforeend', blocked
      ? '<p class="p114-status-notice__acts" data-apply-again>改めての利用申請は、お受けしておりません。ご不明な点につきましては、<a class="ktn-guide-link" href="./kotennavi-p60-11.html">問合せ</a>ください。</p>'
      : self ? '<p class="p114-status-notice__acts" data-apply-again>改めてお申込みいただく場合は、最初からお手続きください。<button type="button" class="ktn-op-btn ktn-op-btn--sm" data-apply-reapply data-fresh>最初から申し込む</button></p>'
      : '<p class="p114-status-notice__acts" data-apply-again>改めてお申込みいただけます。前回の内容が入っていますので、ご確認のうえお申込みください。<button type="button" class="ktn-op-btn ktn-op-btn--sm" data-apply-reapply>改めて申し込む</button></p>');
    var rb = b.querySelector('[data-apply-reapply]');
    if (rb) rb.onclick = function () {
      var fresh = rb.hasAttribute('data-fresh');
      wr({}); o.setMode('form');
      if (fresh) document.querySelectorAll('.ktn-mgmt-wrap input, .ktn-mgmt-wrap textarea, .ktn-mgmt-wrap select').forEach(function (x) {   /* 最初から＝ページを開いたときの状態に戻す */
        if (x.type === 'checkbox' || x.type === 'radio') { x.checked = x.defaultChecked; x.dispatchEvent(new Event('change', { bubbles: true })); }
        else if (x.tagName === 'SELECT') { [].forEach.call(x.options, function (op) { op.selected = op.defaultSelected; }); }
        else if (x.type === 'file') { x.value = ''; }
        else { x.value = x.defaultValue; }   /* 郵便番号から入る住所（読み取りだけの欄）も、ページを開いたときの値に戻す */
      });
      if (o.agree) document.querySelectorAll(o.agree).forEach(function (c) { c.checked = false; c.disabled = false; c.dispatchEvent(new Event('change', { bubbles: true })); });   /* 同意は改めて */
      KTN.toast(fresh ? '新しいお申込みのフォームです。最初からご入力ください' : '前回の内容を入れました。ご確認のうえお申込みください(新しいお申込みとして確認します)');
      var f = document.querySelector('.ktn-mgmt-wrap'); if (f && f.scrollIntoView) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }
  return { render: render };
};
/* ══ 入力の途中でオーナーメニューからほかのページへ移るときの確認（2026-12-02 ユーザー判断）══
   P3／P4-12〜21 はオーナーメニューを残す（管理の画面のあいだを移る入口）。ただし入力の欄がある画面（取引デスクの発送の入力・販売代金の精算の設定・お問合わせへの返信）で、
   入れたまま保存していないときは、メニューの項目を押したら「入力した内容は保存されていません」と確かめる。絞り込み・検索の欄は数えない */
KTN.DIRTY_PAGES = ['p3-16', 'p4-16', 'p3-17', 'p4-17', 'p3-20', 'p4-20'];
KTN.formDirty = false;
function ktnDirtyField(t) {
  if (!t || !t.closest || !t.closest('.ktn-mgmt-wrap')) return false;
  if (t.type === 'search' || t.closest('.p319-toolbar, .p315-tab-nav, .ktn-pagination, [data-no-dirty]')) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !/^(checkbox|radio|button|submit)$/.test(t.type || '') || t.tagName === 'TEXTAREA';
}
document.addEventListener('input', function (e) { var pg = window.ktnState && window.ktnState.page; if (KTN.DIRTY_PAGES.indexOf(pg) >= 0 && ktnDirtyField(e.target)) KTN.formDirty = true; }, true);
document.addEventListener('click', function (e) {
  if (!KTN.formDirty) return;
  var it = e.target.closest && e.target.closest('#ktnActs .ktn-ddi'); if (!it || !it.getAttribute('onclick')) return;
  e.preventDefault(); e.stopPropagation();
  KTN.opConfirm({ title: '入力した内容は保存されていません', okLabel: 'ページを移る', done: false,
    note: 'ほかのページへ移ると、この画面で入力した内容は失われます。',
    onDone: function () { KTN.formDirty = false; it.click(); } });
}, true);
KTN.opConfirm = function (o) {
  var m = document.getElementById('ktnOpConfirmModal');
  if (!m) { m = document.createElement('div'); m.className = 'p211-modal'; m.id = 'ktnOpConfirmModal'; m.hidden = true; document.body.appendChild(m); m.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) m.hidden = true; }); }
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  m.innerHTML = '<div class="p211-modal__overlay" data-close></div><div class="p211-modal__box" role="dialog" aria-modal="true" style="max-height:calc(100vh - 40px);overflow-y:auto">' +
    '<p class="p211-modal__title">' + esc(o.title) + '</p>' + (o.note ? '<p class="p211-modal__note">' + o.note + '</p>' : '') +
    '<div class="p211-modal__foot"><button type="button" class="ktn-op-btn" data-close>' + esc(o.cancelLabel || 'キャンセル') + '</button><button type="button" class="ktn-op-btn ' + (o.danger ? 'ktn-op-btn--danger' : 'ktn-op-btn--primary') + '" data-ok>' + esc(o.okLabel || '実行する') + '</button></div>' +
    '<div class="p211-field" data-mailbox></div></div>';
  var mb = o.mail && KTN.mailBox ? KTN.mailBox(m.querySelector('[data-mailbox]'), Object.assign({ lockText: ktnAfterText(o.okLabel, o.doneLabel) }, o.mail)) : null;
  var ok = m.querySelector('[data-ok]'), cx = m.querySelector('.p211-modal__foot [data-close]');
  ok.onclick = function () {
    if (o.check && o.check(m) === false) return;   /* 入力のもれがあれば止める（o.check・2026.11.30） */
    if (o.onDone) o.onDone();
    if (o.done !== false) KTN.toast(o.done || '実行しました(デモ)');
    if (!mb) { m.hidden = true; return; }
    ok.disabled = true; ok.textContent = o.doneLabel || '済みました'; cx.textContent = '閉じる'; mb.unlock();
  };
  m.hidden = false;
};
KTN.adminDelete = function (o) {
  /* o.verb＝操作の名前（既定「削除」。P90-1 の強制退会は「強制退会」）・o.reasons＝理由の選択肢・o.note＝下の注意書き・o.done＝終わったときのトースト
     o.title／o.label／o.okLabel＝見出し・理由の欄の名前・実行ボタンの文字を差し替える（非公開＝KTN.adminHide）。o.danger===false で実行ボタンを青に */
  var verb = o.verb || '削除';
  var reasons = o.reasons || KTN.DELETE_REASONS;
  var m = document.getElementById('ktnAdminDeleteModal');
  if (!m) {
    m = document.createElement('div');
    m.className = 'p211-modal';
    m.id = 'ktnAdminDeleteModal';
    m.hidden = true;
    m.innerHTML = '<div class="p211-modal__overlay" data-close></div>' +
      '<div class="p211-modal__box" role="dialog" aria-modal="true" aria-labelledby="ktnAdminDeleteTtl">' +
      '<p class="p211-modal__title" id="ktnAdminDeleteTtl"></p>' +
      '<div class="p211-field"><label class="p211-label" for="ktnAdminDeleteReason"><span id="ktnAdminDeleteVerb"></span>の理由<span class="ktn-req">必須</span></label>' +
      '<select class="p211-select" id="ktnAdminDeleteReason"></select></div>' +
      '<div class="p211-field"><label class="p211-label" for="ktnAdminDeleteDetail">詳しい内容<span class="ktn-req">必須</span></label>' +
      '<textarea class="p211-textarea" id="ktnAdminDeleteDetail" rows="4" maxlength="500"></textarea></div>' +
      '<div class="p211-field" id="ktnAdminDeleteChoice" hidden></div>' +
      '<p class="p211-modal__note" id="ktnAdminDeleteNote"></p>' +
      '<div class="p211-field" id="ktnAdminDeleteMail"></div>' +
      '<p class="p90cm-err" id="ktnAdminDeleteErr" hidden>理由と詳しい内容を入力してください。</p>' +
      '<div class="p211-modal__foot"><button type="button" class="ktn-op-btn" data-close>キャンセル</button>' +
      '<button type="button" class="ktn-op-btn ktn-op-btn--danger" id="ktnAdminDeleteOk"></button></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (!e.target.closest('[data-close]')) return;
      /* 必須のお知らせ（非公開のあと）は、送るまで閉じない（2026-12-19）。操作の前のキャンセルは閉じてよい */
      if (m._mustSend && m._mb && m._done && !m._mb.sent()) { var er = document.getElementById('ktnAdminDeleteErr'); er.textContent = 'お知らせを送ってから閉じてください(非公開にしたら、必ず知らせます)。'; er.hidden = false; return; }
      m.hidden = true;
    });
  }
  var sel = document.getElementById('ktnAdminDeleteReason'), det = document.getElementById('ktnAdminDeleteDetail'), err = document.getElementById('ktnAdminDeleteErr');
  document.getElementById('ktnAdminDeleteTtl').textContent = o.title || ((o.kind || '') + '「' + (o.name || '') + '」を' + verb + 'しますか？');
  document.getElementById('ktnAdminDeleteVerb').textContent = o.label || verb;
  sel.innerHTML = '<option value="">選んでください</option>' + reasons.map(function (r) { return '<option>' + r + '</option>'; }).join('');
  det.placeholder = o.placeholder || '例：同じ展覧会が2件登録されていたため、新しいほうを削除(残したページ：…)';
  document.getElementById('ktnAdminDeleteNote').textContent = o.note || '削除すると元に戻せません。理由は、削除の通知として管理者あてのメールで届き、記録に残ります。';
  var okb = document.getElementById('ktnAdminDeleteOk');
  okb.textContent = o.okLabel || (verb + 'する');
  okb.className = 'ktn-op-btn ' + (o.danger === false ? 'ktn-op-btn--primary' : 'ktn-op-btn--danger');
  det.value = ''; err.hidden = true; err.textContent = '理由と詳しい内容を入力してください。';
  /* o.choice＝必ず選ぶ欄 { label, options:[[値, 文]] }（P90-12 の作品の非公開＝並んでいる申込の扱い・2026-11-04）。選んだ値は onDone の x.choice */
  var ch = document.getElementById('ktnAdminDeleteChoice');
  ch.hidden = !o.choice;
  ch.innerHTML = o.choice ? '<p class="p211-label">' + o.choice.label + '<span class="ktn-req">必須</span></p>' + (o.choice.lead ? '<p class="p211-help">' + o.choice.lead + '</p>' : '') +
    o.choice.options.map(function (op) { return '<label class="p211-check ktn-admin-choice"><input type="radio" name="ktnAdminChoice" value="' + op[0] + '"> <span>' + op[1] + '</span></label>'; }).join('') : '';
  /* o.mail＝操作のあとに送るメールの欄（KTN.mailBox の設定・2026-11-23）。操作の前から見え、操作するとモーダルは閉じずに使えるようになる */
  var mbEl = document.getElementById('ktnAdminDeleteMail'), cx0 = m.querySelector('.p211-modal__foot [data-close]');
  sel.disabled = false; det.disabled = false; okb.disabled = false; if (cx0) cx0.textContent = 'キャンセル';
  var mb = o.mail && KTN.mailBox ? KTN.mailBox(mbEl, Object.assign({ lockText: ktnAfterText(o.okLabel || (verb + 'する'), o.doneLabel) }, o.mail)) : null;
  if (!mb && mbEl) mbEl.innerHTML = '';
  m._mb = mb; m._mustSend = !!(o.mustSend && mb); m._done = false;
  document.getElementById('ktnAdminDeleteOk').onclick = function () {
    var cv = o.choice ? ((ch.querySelector('input[name="ktnAdminChoice"]:checked') || {}).value || '') : '';
    if (!sel.value || !det.value.trim() || (o.choice && !cv)) { err.textContent = o.choice ? '理由・詳しい内容と、「' + o.choice.label + '」を選んでください。' : '理由と詳しい内容を入力してください。'; err.hidden = false; return; }
    var res = { reason: sel.value, detail: det.value.trim(), choice: cv };
    if (mb) {   /* メールの欄があるときは閉じない：操作の欄はそのまま見られる */
      m._done = true; err.hidden = true;
      okb.disabled = true; var L0 = o.okLabel || (verb + 'する'); okb.textContent = o.doneLabel || (/する$/.test(L0) ? L0.replace(/する$/, 'しました') : L0 + '(済み)'); sel.disabled = true; det.disabled = true;
      ch.querySelectorAll('input').forEach(function (x) { x.disabled = true; }); if (cx0) cx0.textContent = '閉じる';
      if (o.onDone) o.onDone(res); mb.unlock(res); KTN.toast(o.done || '削除しました。理由を管理者あてのメールで送りました(デモ)'); return;
    }
    m.hidden = true;
    if (o.onDone) o.onDone(res);
    KTN.toast(o.done || '削除しました。理由を管理者あてのメールで送りました(デモ)');
  };
  m.hidden = false;
  sel.focus();
};

/* ══ 非公開の理由（2026-11-01・handoff 追174-377）══
   非公開にするときは、削除と同じ形のモーダルで理由（選ぶ＋詳しい内容・どちらも必須）を書く。理由は操作の記録（P90-28）に残る。
   メールは送らない（削除の A-D-01J とは違う）。公開に戻すときは理由を聞かない。
   使う場所：P90-3・P90-5・P90-7・P90-8・P90-23 の一覧と、編集画面の「公開の状態と削除」。P90-21 の一時非公開は、受付番号と報告の理由が自動で入る */
KTN.HIDE_REASONS = ['問題報告への対応(確かめるあいだ一時的に)', '掲載の方針に反する', '掲載の対象者からの依頼', '投稿者からの依頼', 'その他'];
/* 作品（LIAISON+）を非公開にする理由（2026-11-17 ユーザー指示＝作品用に分ける）。出品者は自分で出品取消できるので「投稿者からの依頼」は無い。
   画像・説明の誤りなど急がないものは非公開にせず「出品者に連絡する」（S-W-01〜03）で直してもらう */
KTN.WORK_HIDE_REASONS = ['権利侵害の疑い(他人の作品・無断転載)', '偽物・販売できない物の疑い', '規約に反する出品', '掲載の対象者からの依頼', '個人情報・不適切な画像(急いで隠す)', 'その他'];
KTN.adminHide = function (o) {
  KTN.adminDelete({ mustSend: !!(o.mail && o.mail.required), kind: o.kind, name: o.name, verb: '非公開', title: (o.kind || '') + '「' + (o.name || '') + '」を非公開にしますか？', label: '非公開', okLabel: '非公開にする', danger: false,
    reasons: o.reasons || KTN.HIDE_REASONS, placeholder: o.placeholder || '例：問題報告(R-1024)を受け、内容を確かめるあいだ一時的に非公開にする',
    note: (o.pre || '') + '公開のページに表示されなくなります。あとで公開に戻せます。理由は操作の記録に残ります。',
    choice: o.choice, done: o.done || '非公開にしました(デモ)', onDone: o.onDone, mail: o.mail });
};
/* 公開に戻す（2026-12-25 ユーザー指示）：どの画面でも同じ理由のモーダル。オーナー・投稿者へのお知らせ（S-FR-03・任意）の欄を操作のボタンの下に出す（非公開と同じ形） */
KTN.UNHIDE_REASONS = ['確認の結果、問題がなかった', '掲載者が内容を直した', '異議の申出を受けて確かめた', '誤って非公開にしていた', 'その他'];
KTN.adminUnhide = function (o) {
  KTN.adminDelete({ kind: o.kind, name: o.name, verb: '公開に戻す', title: (o.kind || '') + '「' + (o.name || '') + '」を公開に戻しますか？', label: '公開に戻す', okLabel: '公開に戻す', danger: false,
    reasons: o.reasons || KTN.UNHIDE_REASONS, placeholder: o.placeholder || '例：報告(R-1024)の内容を確かめ、掲載の方針に反していないと判断した',
    note: (o.pre || '') + '公開のページに、もう一度表示されます。理由は操作の記録に残ります。',
    done: o.done || '公開に戻しました(デモ)', onDone: o.onDone, mail: o.mail });
};
/* 操作の記録に1行足す（デモ。本番はサーバーが操作の API の中で足す）。t＝対象の種類（KTN.AUDIT.T のキー） */
/* 確認済の展覧会の削除の依頼（P2-11 → P90-5・2026-11-17）。状態＝requested（依頼中）／declined（断られた）。
   P2-11 は状態を見て表示を変える（断られたら理由を出し、もう一度依頼できる）。P90-5 は依頼中のものを一覧に出し、処理したものを「処理した依頼」に残す。
   デモは sessionStorage（本番は展覧会のデータと削除の依頼の記録） */
KTN.exhDelReq = (function () {
  var KEY = 'ktnExhDelReq', HKEY = 'ktnDelReqDone';
  function rd(k, d) { try { return JSON.parse(window.sessionStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } }
  function wr(k, v) { try { window.sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function now() { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '.' + z(d.getMonth() + 1) + '.' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function ago(d, hm) { var t = new Date(); t.setDate(t.getDate() - d); var z = function (n) { return (n < 10 ? '0' : '') + n; }; return t.getFullYear() + '.' + z(t.getMonth() + 1) + '.' + z(t.getDate()) + ' ' + hm; }
  /* 処理した依頼の見本（日付は今日からの日数） */
  var DONE_DEMO = [
    { nid: '197655', title: '秋山千尋 個展「夜の温室」', who: '秋山千尋', role: 'creator', uid: 'U-10366', term: '2026.11.20 〜 2026.11.30', reqAt: ago(5, '20:10'), reqReason: '開催が中止になった', result: 'deleted', why: 'オーナーの依頼による削除：会場の都合で中止。つながり(記事なし・LIAISON の作品 3)を確かめた', by: '佐藤(編集・問合せ)', at: ago(4, '10:30') },
    { nid: '197480', title: 'グループ展「紙の仕事」', who: 'ギャラリー白', role: 'gallery', uid: 'U-10471', term: '2026.11.08 〜 2026.11.22', reqAt: ago(10, '13:00'), reqReason: '内容に大きな誤りがあり、登録し直す', result: 'declined', why: '申込・取引が進んでいる：LIAISON+ の作品に申込が2件あるため。取引が終わってから、あらためてご依頼ください', by: '山本(admin)', at: ago(9, '15:45') }
  ];
  return {
    get: function (nid) { return rd(KEY, '{}')[nid] || null; },
    all: function () { return rd(KEY, '{}'); },
    request: function (nid, x) { var o = rd(KEY, '{}'); x.status = 'requested'; x.at = now(); o[nid] = x; wr(KEY, o); },
    decline: function (nid, why) { var o = rd(KEY, '{}'); if (o[nid]) { o[nid].status = 'declined'; o[nid].declinedAt = now(); o[nid].why = why; wr(KEY, o); } },
    remove: function (nid) { var o = rd(KEY, '{}'); delete o[nid]; wr(KEY, o); },
    /* 処理した依頼（削除した／断った）を足す・直近 days 日を新しい順に */
    done: function (x) { var a = rd(HKEY, '[]'); x.at = now(); a.unshift(x); wr(HKEY, a.slice(0, 50)); },
    history: function (days) {
      var lim = new Date(); lim.setDate(lim.getDate() - (days || 30)); lim.setHours(0, 0, 0, 0);
      return rd(HKEY, '[]').concat(DONE_DEMO).filter(function (x) { var m = x.at.match(/(\d{4})\.(\d{2})\.(\d{2})/); return m && new Date(+m[1], +m[2] - 1, +m[3]) >= lim; })
        .sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    }
  };
})();
/* 展覧会のつながり（削除の依頼の「詳細」・2026-11-17 ユーザー指示）：記事・チェックイン（レビュー）・LIAISON の作品・LIAISON+ の作品。
   0 のものは出さない。LIAISON は申込が無いので数だけ。LIAISON+ は数（申込があるときだけ「申込 N」を添える＝断る理由「申込・取引が進んでいる」の判断のため） */
KTN.exhLinksText = function (L) {
  if (!L || typeof L === 'string') return L || '—';
  var a = [];
  if (L.art) a.push('記事 ' + L.art);
  if (L.ci) a.push('チェックイン ' + L.ci + (L.rv ? '(うちレビュー ' + L.rv + ')' : ''));
  if (L.li) a.push('LIAISON の作品 ' + L.li);
  if (L.lp) a.push('LIAISON+ の作品 ' + L.lp + (L.lpApply ? '(申込 ' + L.lpApply + ')' : ''));
  return a.length ? a.join('・') : 'なし';
};
/* 展覧会を削除すると一緒に消えるもの（P2-11 のオーナーの削除・削除の依頼、P90-5 の削除で同じ文・2026-11-17 ユーザー指示） */
KTN.EXH_DELETE_CASCADE = 'この展覧会に掲載された記事と、この展覧会へのチェックイン(レビューを含む)も、あわせて削除されます。LIAISON・LIAISON+ に出品した作品は、作品ストックに残ります(この展覧会への出品は外れます)。';
/* 件数つきの言い方（P90-5 の削除のモーダル）：あわせて削除されるもの＝記事・チェックイン（レビュー）／作品ストックに残るもの＝出品した作品 */
KTN.exhDeleteCascadeFor = function (L) {
  if (!L || typeof L !== 'object') return KTN.EXH_DELETE_CASCADE;
  var del = [], keep = [];
  if (L.art) del.push('記事 ' + L.art);
  if (L.ci) del.push('チェックイン ' + L.ci + (L.rv ? '(うちレビュー ' + L.rv + ')' : ''));
  if (L.li) keep.push('LIAISON の作品 ' + L.li);
  if (L.lp) keep.push('LIAISON+ の作品 ' + L.lp);
  return (del.length ? 'あわせて削除されるもの：' + del.join('・') + '。' : '') + (keep.length ? keep.join('・') + 'は、作品ストックに残ります(この展覧会への出品は外れます)。' : '');
};
/* オーナーが確認前（確認待ち・下書き）に削除した展覧会（P90-5 の確認待ちのタブの下に直近30日を出す・2026-11-17 ユーザー指示）。
   P2-11 でオーナーが削除すると1行足す（デモは sessionStorage。本番は削除の記録を API で返す）。事務局あてには A-D-02J（add-event@） */
KTN.ownerDel = (function () {
  var KEY = 'ktnOwnerDel';
  /* 見本（日付は今日からの日数で作る＝いつ開いても直近30日に入る。最後の1件は30日より前で出ない・2026-11-17） */
  function ago(d, hm) { var t = new Date(); t.setDate(t.getDate() - d); var z = function (n) { return (n < 10 ? '0' : '') + n; }; return t.getFullYear() + '.' + z(t.getMonth() + 1) + '.' + z(t.getDate()) + ' ' + hm; }
  var DEMO = [
    { nid: '198668', term: '2026.12.05 〜 2026.12.20', name: '佐藤 葵 個展「余白の庭」', owner: '佐藤 葵', role: 'creator', uid: 'U-10455', before: '確認待ち', at: ago(0, '09:20'), asked: false },
    { nid: '198655', term: '2026.11.28 〜 2026.12.08', name: '小林 遥 個展「水のかたち」', owner: '小林 遥', role: 'creator', uid: 'U-10377', before: '確認待ち', at: ago(2, '21:40'), asked: true },
    { nid: '198652', term: '2026.12.10 〜 2026.12.24', name: 'グループ展「線と面」', owner: 'Gallery SOIL 渋谷', role: 'gallery', uid: 'U-10402', before: '確認待ち', at: ago(6, '14:05'), asked: false },
    { nid: '198647', term: '2027.01.08 〜 2027.01.19', name: '木村 直人 写真展', owner: '木村 直人', role: 'creator', uid: 'U-10311', before: '下書き', at: ago(11, '18:30'), asked: false },
    { nid: '198640', term: '2026.11.20 〜 2026.11.30', name: '秋の工芸市(仮)', owner: 'ギャラリーみなと', role: 'gallery', uid: 'U-10388', before: '下書き', at: ago(15, '10:12'), asked: false },
    { nid: '198636', term: '2026.11.14 〜 2026.11.24', name: '山口 恵 陶展「器のある暮らし」', owner: '山口 恵', role: 'creator', uid: 'U-10296', before: '確認待ち', at: ago(24, '11:48'), asked: true },
    { nid: '198601', term: '2026.10.01 〜 2026.10.12', name: '春の小品展', owner: '森 一郎', role: 'creator', uid: 'U-10290', before: '確認待ち', at: ago(58, '16:05'), asked: false }
  ];
  function saved() { try { return JSON.parse(window.sessionStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  return {
    add: function (x) { var a = saved(); a.unshift(x); try { window.sessionStorage.setItem(KEY, JSON.stringify(a.slice(0, 50))); } catch (e) {} },
    /* 直近 days 日（新しい順） */
    recent: function (days) {
      var lim = new Date(); lim.setDate(lim.getDate() - (days || 30)); lim.setHours(0, 0, 0, 0);
      return saved().concat(DEMO).filter(function (x) { var m = x.at.match(/(\d{4})\.(\d{2})\.(\d{2})/); return m && new Date(+m[1], +m[2] - 1, +m[3]) >= lim; })
        .sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    }
  };
})();
KTN.auditRecord = function (act, target, why, change) {   /* change＝変えた内容（任意・P90-28 の「理由・内容」に出る） */
  if (!KTN.AUDIT) return;
  var lv = KTN.adminLevel ? KTN.adminLevel() : 'A', uid = { A: 'U-90001', L: 'U-90002', E: 'U-90003' }[lv];
  /* つながり：件の詳細（P90-21-1・P90-13-1）の「編集画面を開く →」から来た操作は、受付番号を自動で添える（?back= に件の URL が入っている・2026-12-19）。本番は記録の「つながり」の列 */
  var bk = (location.search.match(/[?&]back=([^&]+)/) || [])[1], cm = bk ? decodeURIComponent(bk).match(/p90-(?:21|13)-1\.html\?(?:id|case)=([\w-]+)/) : null;
  if (cm) why = (why ? why + '／' : '') + 'つながり：問合せ・報告 ' + cm[1];
  if (cm && KTN.caseLink && KTN.caseLink.fromBack) KTN.caseLink.fromBack('編集画面で：' + act + '(' + (target.name || '') + ')');   /* 件の詳細の ③「操作の記録」に自動で残す（2026.12.21） */
  var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
  KTN.AUDIT.add({ at: d.getFullYear() + '.' + z(d.getMonth() + 1) + '.' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()), by: uid, act: act,
    t: target.t || '', nid: String(target.nid || ''), name: target.name || '', url: target.url || '', why: why || '', change: change || '' });
};
/* いま操作している管理者の表示名（例「山本（A）」・操作の記録と同じ。申込の結果の「処理した管理者」などに使う） */
KTN.adminMeText = function () {
  var lv = KTN.adminLevel ? KTN.adminLevel() : 'A', uid = { A: 'U-90001', L: 'U-90002', E: 'U-90003' }[lv];
  return KTN.AUDIT && KTN.AUDIT.adminText ? KTN.AUDIT.adminText(uid) : uid;
};
/* 展覧会の内容の問い合わせの状態（確認待ちの展覧会・P90-5／P2-11 に出す・2026-11-14 ユーザー指示）。
   問い合わせる＝ask（日時・メールの番号・テンプレート名）／オーナーが直して確認を依頼し直す＝reRequest／確認済にする・削除する＝clear。
   デモは sessionStorage（画面をまたいで残す）。本番は展覧会のデータに持ち、確認の依頼（A-E-03J）が来たら reRequest、確認・削除で消す */
KTN.exhAsk = (function () {
  var KEY = 'ktnExhAsk';
  function all() { try { return JSON.parse(window.sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function put(o) { try { window.sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function now() { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '.' + z(d.getMonth() + 1) + '.' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function get(nid) { return nid ? all()[nid] || null : null; }
  return {
    get: get,
    ask: function (nid, no, name) { if (!nid) return; var o = all(); o[nid] = { at: now(), no: no || '', name: name || '', re: '' }; put(o); },
    reRequest: function (nid) { var o = all(); if (o[nid]) { o[nid].re = now(); put(o); } },
    clear: function (nid) { var o = all(); if (o[nid]) { delete o[nid]; put(o); } },
    html: function (nid) {
      var x = get(nid); if (!x) return '';
      return x.re ? '<p class="ktn-ask-state is-re">問い合わせのあと、オーナーが確認を依頼し直しました(' + x.re + ')<span class="ktn-ask-state__sub">問合せ：' + x.at + '・' + x.no + ' ' + x.name + '</span></p>'
        : '<p class="ktn-ask-state">問合せ中：' + x.at + '・' + x.no + ' ' + x.name + '</p>';
    }
  };
})();
KTN.reasonText = function (r) { return r && r.reason ? r.reason + '：' + r.detail : ''; };

/* 公開のページのヘッダーの「管理者」メニュー（admin だけ）の、削除・強制削除・強制退会（なりすましログインは 2026-11-18 にやめた）・ログインを、P90 系と同じ手順にする
   （どこから押しても理由のモーダル＋A-D-01J／A-O-03J・案2・2026.10.29）。メニューの項目は getActions のまま、押したときだけここで受ける */
(function () {
  var KIND = { p2: '展覧会', p3: 'クリエイター', p4: 'ギャラリー', p5: 'ユーザー', p6: '作品', p7: '記事', p8: 'レビュー', p61: 'お知らせ' };
  function kindOf(page) { var m = String(page || '').match(/^(p\d+)/); return m ? KIND[m[1]] : ''; }
  function nameOf() {
    var el = document.querySelector('.p2-title-band__title, .p3-head__name, .p4-head__name, .p5-head__name, .p6-hero__title, .p7-article__title, .p8-head__title, h1');
    return (el ? el.textContent : document.title.split(/[|｜—]/)[0]).replace(/\s+/g, ' ').trim();
  }
  document.addEventListener('click', function (e) {
    var item = e.target.closest('.ktn-ddmenu .ktn-ddi');
    if (!item || item.hasAttribute('onclick')) return;
    var w = item.closest('.ktn-ddw'), btn = w && w.querySelector('.ktn-ddbtn');
    if (!btn || btn.textContent.trim().indexOf('管理者') !== 0) return;
    var label = item.textContent.trim(), page = window.ktnState.page;
    if (/^(削除|強制削除)$/.test(label)) {
      if (typeof closeAllPanels === 'function') closeAllPanels();
      KTN.adminDelete({ kind: kindOf(page), name: nameOf() });
    } else if (label === '強制退会') {
      if (typeof closeAllPanels === 'function') closeAllPanels();
      KTN.adminDelete({ kind: 'ユーザー', name: nameOf(), verb: '強制退会',
        reasons: ['規約に反する利用(迷惑行為・なりすましなど)', '本人からの依頼(自分で退会できない事情)', '重複したアカウント', 'その他'],
        note: '強制退会すると元に戻せません。理由は退会の通知として管理者あてのメールで届きます。', done: '強制退会しました。理由を管理者あてのメールで送りました(デモ)' });
    }
  });
})();

/* P90 系のページ：デモバーに「管理者の種類」を足し、開けない種類なら中身の代わりに案内を出す・見るだけの種類なら帯を出す */
function ktnAdminGateInit() {
  var page = window.ktnState.page;
  var bar = document.getElementById('dbar') || document.querySelector('.dbar');
  /* 公開のページでも、デモバーに「管理者」のロールがあれば種類の切り替えを出す（案2：admin 以外にはヘッダーの管理者メニューが出ないことを確かめるため） */
  var hasAdminRole = bar && bar.querySelector('[onclick*="setR(\'admin\'"]');
  if (!KTN.ADMIN_PAGE[page] && !hasAdminRole) return;
  var lv = KTN.adminLevel();
  /* デモバーのロールの「管理者」ボタンを「管理者-A」「管理者-L」「管理者-E」の3つに分ける（2026-10-29 ユーザー指示）。
     押すと種類を決めてから、元の「管理者」ボタンと同じ処理（setR('admin') など）を呼ぶ。P90 系は種類でページの中身が変わるので読み直す */
  if (bar && hasAdminRole && !bar.querySelector('[data-admin-level]')) {
    var orig = hasAdminRole.getAttribute('onclick');
    var isAdminNow = window.ktnState.role === 'admin';
    var html = ['A', 'L', 'E'].map(function (k) {
      return '<button class="dbtn' + (isAdminNow && k === lv ? ' on' : '') + '" data-admin-level="' + k + '" title="' + KTN.ADMIN_LEVELS[k].label + '">管理者-' + k + '</button>';
    }).join('');
    hasAdminRole.insertAdjacentHTML('afterend', html);
    hasAdminRole.remove();
    bar.querySelectorAll('[data-admin-level]').forEach(function (b) {
      b.addEventListener('click', function () {
        KTN._adminLevel = b.dataset.adminLevel;
        try { sessionStorage.setItem('ktn-admin-level', b.dataset.adminLevel); } catch (e) {}
        if (KTN.ADMIN_PAGE[window.ktnState.page]) { location.reload(); return; }
        (new Function(orig)).call(b);   /* 元の「管理者」ボタンの処理（ロールを管理者にして描き直す）を、押したボタンを this にして呼ぶ */
        bar.querySelectorAll('[data-admin-level]').forEach(function (x) { x.classList.toggle('on', x === b); });
        if (typeof renderSidebar === 'function') renderSidebar();
        if (typeof renderBottomNav === 'function') renderBottomNav();
        if (typeof syncAdminNote === 'function') syncAdminNote();
        if (window.ktnRender) window.ktnRender();
        document.dispatchEvent(new CustomEvent('ktn:adminlevel', { detail: b.dataset.adminLevel }));
      });
    });
  }
  var acc = KTN.adminAccess(page, lv);
  var wrap = document.querySelector('.ktn-mgmt-wrap');
  if (!wrap || acc === 'edit') return;
  /* 使えない操作には、だれならできるかを書かない（管理上の理由・2026-11-18 ユーザー指示） */
  var msg = acc === 'view'
    ? 'このページは見るだけです(変更する権限がありません)。'
    : '操作する権限がありません。';
  var note = '<div class="ktn-admin-deny' + (acc === 'view' ? ' is-view' : '') + '" role="note"><p class="ktn-admin-deny__msg">' + msg + '</p>' +
    (acc === 'view' ? '' : '<a class="ktn-action-btn" href="kotennavi-p90.html">管理者メニューへ →</a>') + '</div>';
  wrap.insertAdjacentHTML('beforebegin', note);
  if (acc === false) wrap.hidden = true;
  else wrap.classList.add('is-admin-view');
}

KTN.init = function (opts) {
  opts = opts || {};
  if (opts.page) window.ktnState.page = opts.page;
  if (opts.role) window.ktnState.role = opts.role;

  function _syncHH() {
    var hdr = document.getElementById('ktnHeader');
    if (!hdr) return;
    var h = hdr.offsetHeight;
    if (h > 10) document.documentElement.style.setProperty('--hh', h + 'px');
  }

  /* ロールで出し分ける要素（共通・2026-12-24）：data-roles="guest user creator gallery admin"（出すロールを空白で区切る）。
     user＝ログインしたユーザー（クリエイター・ギャラリーでない人）、creator・gallery はユーザーの機能も含む本人。ロールが変わるたびに描き直す */
  function _applyRoleVis() {
    var r = (window.ktnState && window.ktnState.role) || 'guest';
    var g = r === 'admin' ? 'admin' : r === 'guest' ? 'guest' : /creator/.test(r) ? 'creator' : /gallery/.test(r) ? 'gallery' : 'user';
    [].forEach.call(document.querySelectorAll('[data-roles]'), function (el) { el.hidden = (' ' + el.getAttribute('data-roles') + ' ').indexOf(' ' + g + ' ') < 0; });
  }
  function _renderHeader() {
    _applyRoleVis();
    var page = window.ktnState.page;
    var role = window.ktnState.role;
    document.documentElement.style.setProperty('--w-page', getWidthVar());
    var bcEl = document.getElementById('ktnBc');
    var acEl = document.getElementById('ktnActs');
    /* p7＝掲載先デモ切替（switchP7Context）中の文脈を、ロール切替等の再描画（renderAll）でも
       保持する。デモバーのロールボタンはp7BreadcrumbForの判定材料ではないため、
       常にP7_CURRENT_CONTEXT（掲載先の選択）側を優先する。 */
    var bcOverride;
    if (page === 'p7' && typeof window.p7BreadcrumbFor === 'function' && window.P7_CONTEXTS) {
      bcOverride = window.p7BreadcrumbFor(window.P7_CONTEXTS[window.P7_CURRENT_CONTEXT || 'artwork']);
    }
    if (bcEl) bcEl.innerHTML = renderBc(page, bcOverride);
    /* 公開のページ（P90 系以外）のヘッダーの「管理者」メニューは admin だけ（案2・2026-10-29・docs/admin-roles.md）。
       「編集・問合せ」「LIAISON+ 対応」の管理者には出さない（その人の仕事の入口は P90 系）＝管理者の操作を持たない役割（staff）として描く */
    var hdrRole = KTN.headerRole(page, role);
    /* E・L（staff）は公開のページでシェア・興味あり！なども出さない（管理者はユーザーの機能を使わない・2026-12-01 ユーザー指示）＝ヘッダーの右側は空 */
    if (acEl) acEl.innerHTML = hdrRole === 'staff' ? ktnStaffActions(page) : getActions(page, hdrRole);
    if (typeof ktnNoWorksView === 'function') ktnNoWorksView();   /* P2-5／P2-5-1 の作品0点：役割で 404／プレビューの帯（2026.11.22） */
    /* 作成・編集の画面（入力の途中）では、ヘッダーのメニュー（オーナー・my・管理者・…）を出さない＝ガイドだけ（2026-11-04 ユーザー指示：
       編集の途中でメニューからページを移るのは好ましくない。どの設定がどのメニューかは、画面に入る前にメニューで見ている）。
       削除は、それぞれの画面の下のボタン（P2-11・P6-11・P61-11）。管理者のクローンは一覧（P90-5・P90-23）から */
    if (acEl && KTN.EDIT_NO_MENU.indexOf(page) >= 0) acEl.querySelectorAll('.ktn-ddw').forEach(function (x) { x.remove(); });
  }

  // common.jsのrenderAllから呼ばれるフック。P2 系のオーナー向けの帯（下書き・確認依頼中・公開前）もあわせて描き直す
  window.ktnRender = function () { _renderHeader(); if (typeof window.p2SyncOwnerNotice === 'function') window.p2SyncOwnerNotice(); if (typeof window.ktnInviteP2 === 'function') window.ktnInviteP2(); };   /* 招待券プレゼントの欄もロールに合わせて描き直す（2026.12.04） */

  /* innerWidth が変わった時だけ再計測する。
     iOS オーバースクロール・URLバー表示切替は innerHeight しか変わらないため無視できる。 */
  var _prevInnerW = 0;
  function _onResize() {
    var w = window.innerWidth;
    if (w === _prevInnerW) return;
    _prevInnerW = w;
    requestAnimationFrame(_syncHH);
  }

  /* p2系サブナビ（横スクロール・スクロールバー非表示）：狭い画面でアクティブタブが
     右端にはみ出して見えなくなるため、読み込み時にアクティブタブを可視位置へ寄せる */
  function _scrollActiveSubnav() {
    var bar = document.querySelector('.p2-subnav-bar');
    if (!bar || bar.scrollWidth <= bar.clientWidth) return;
    var act = bar.querySelector('.p2-subnav__item.is-active');
    if (!act) return;
    var barRect = bar.getBoundingClientRect();
    var actRect = act.getBoundingClientRect();
    if (actRect.right > barRect.right) bar.scrollLeft += actRect.right - barRect.right + 12;
    else if (actRect.left < barRect.left) bar.scrollLeft -= barRect.left - actRect.left + 12;
  }

  /* ── P10系「詳しい条件」ドロワーの展開パネル（p10 / p10-1〜p10-7 共通） ──
     HTML側は開くボタンに data-toggle="range|tags|prefs" を付けるだけ。パネル本体はここで生成して
     ボタンの直後へ挿入する（8ページのHTML重複と47都道府県の直書きを避けるため）。
     pages.js のチップ結線より前に呼ぶこと＝生成した .p10-chip[data-f] がそのまま実フィルタになる。 */
  function _p10Chips(items, prefix, label) {
    return '<div class="p10-adv__panel-chips">' + items.map(function (v) {
      return '<button class="p10-chip" data-f="' + prefix + v + '" type="button">' + (label ? label(v) : v) + '</button>';
    }).join('') + '</div>';
  }
  function _p10PanelHtml(kind) {
    if (kind === 'range') {
      return '<div class="p10-adv__panel"><div class="p10-adv__range">'
        + '<input class="p10-adv__date" type="date" aria-label="開始日">'
        + '<span class="p10-adv__range-sep">〜</span>'
        + '<input class="p10-adv__date" type="date" aria-label="終了日" disabled>'
        + '<span class="p10-adv__note">会期がこの期間に1日でも重なる展覧会を探します。1日だけ見たいときは、開始日と終了日に同じ日付を入れてください。</span>'
        + '<span class="p10-adv__note">開始日だけの指定もできます(＝その日以降に会期がかかる展覧会)。終了日は開始日を入れると選べます。</span>'
        /* **過去日付の効果は展覧会検索（P10）だけの話**（2026-09-21・追174-98 ③）。
           既定では開催中・これから開催だけを出し、日付を明示したときに限って終了済みも対象に入る。
           作品・クリエイター・ギャラリーの検索は母集団の性質が違うのでこの注記を出さない。 */
        + (window.ktnState && window.ktnState.page === 'p10'
          ? '<span class="p10-adv__note"><strong>過去の日付を指定すると、会期を終えた展覧会も検索結果に入ります。</strong></span>'
          : '')
        + '</div></div>';
    }
    if (kind === 'tokyo') {
      return '<div class="p10-adv__panel"><div class="p10-adv__panel-chips">'
        + P10_TOKYO_AREAS.map(function (a) {
          return '<button class="p10-chip p10-chip--area" data-f="tarea:' + a[0] + '" type="button">'
            + '<span class="p10-chip__area-name">' + a[0]
            + (a[1] ? '<span class="p10-chip__area-alias">' + a[1] + '</span>' : '') + '</span>'
            + '<span class="p10-chip__area-wards">' + a[2] + '</span></button>';
        }).join('') + '</div></div>';
    }
    return '<div class="p10-adv__panel">' + P10_PREF_GROUPS.map(function (g) {
      return '<div class="p10-adv__pref-group"><span class="p10-adv__pref-label">' + g[0] + '</span>'
        + _p10Chips(g[1], 'area:') + '</div>';
    }).join('') + '</div>';
  }
  function _p10AdvInit() {
    var drawer = document.querySelector('.p10-adv');
    if (!drawer) return;
    /* [data-toggle] はドロワーの外（結果直上の絞込バー・追174-159）にも置かれるようになったため、
       document全体から拾う（data-toggleはこのパネル展開の仕組み専用の属性で他用途に使われていない
       ため、スコープを広げても既存の動作は変わらない）。 */
    document.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.insertAdjacentHTML('afterend', _p10PanelHtml(btn.dataset.toggle));
      var panel = btn.nextElementSibling;
      btn.addEventListener('click', function () {
        var open = !panel.classList.contains('is-open');
        panel.classList.toggle('is-open', open);
        btn.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    /* 「条件をクリア」で日付欄も空に戻す（チップの解除は pages.js 側が担当）。
       終了日は開始日が空のあいだ無効＝クリア後も初期状態（disabled）へ戻す（追174-45） */
    var clr = drawer.querySelector('[id$="AdvClear"]');
    if (clr) clr.addEventListener('click', function () {
      drawer.querySelectorAll('.p10-adv__date').forEach(function (d, i) {
        d.value = '';
        if (i > 0) { d.disabled = true; d.min = ''; }
      });
    });
  }

  function _runPage() {
    _renderHeader();
    requestAnimationFrame(_syncHH); /* ヘッダーレンダリング直後に --hh を実測更新 */
    /* フォントロード・折り返し変化など任意のタイミングでヘッダー高さが変わったら --hh を更新 */
    if (window.ResizeObserver) {
      var _hdrEl = document.getElementById('ktnHeader');
      if (_hdrEl) new ResizeObserver(_syncHH).observe(_hdrEl);
    } else if (document.fonts && document.fonts.ready) {
      /* ResizeObserver が無い環境向けの代替。document.fonts も無い環境があるので同じ行で守る
         （下の _scrollActiveSubnav 側は既にガード済みだった・2026.09.21） */
      document.fonts.ready.then(function(){ requestAnimationFrame(_syncHH); });
    }
    renderSidebar();
    renderBottomNav();
    renderFooter();
    renderTagbar(window.ktnState.page);
    renderPageTags(window.ktnState.page);
    updateActiveState(window.ktnState.page);
    requestAnimationFrame(_scrollActiveSubnav);
    /* フォント読込で幅が変わった後にも再調整（未スクロール時のみ実質作用） */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { requestAnimationFrame(_scrollActiveSubnav); });
    }
    _prevInnerW = window.innerWidth;
    window.addEventListener('resize', _onResize, { passive: true });
    /* P10系ドロワーの展開パネルを先に生成（pages.js のチップ結線対象に含めるため） */
    _p10AdvInit();
    /* P90 系：管理者の種類（デモバー）と、使えない種類のときの案内 */
    ktnAdminGateInit();
    /* ページ固有関数を実行（kotennavi-pages.js で定義） */
    var pageId = window.ktnState.page;
    if (window.KTN.pages && typeof window.KTN.pages[pageId] === 'function') {
      window.KTN.pages[pageId]();
    }
    /* 購入停止の表示と、作品0点の展覧会の表示（ページ固有処理の後＝作品の一覧・ボタンが描かれてから・2026-11-18） */
    if (!window._ktnStopDone) { window._ktnStopDone = true; ktnStopApply(); }
    /* CTAウィジェット共通初期化（ページ固有処理の後に実行） */
    if (window.KTN.cta && typeof window.KTN.cta.init === 'function') {
      window.KTN.cta.init();
    }
    /* 認証ウォール（該当要素が無いページは no-op）。ページ固有処理の後＝初期表示の確定後に判定する */
    syncAuthWall();
    /* 要対応バーの件数表示（p3-15/p4-15限定。該当要素が無いページは no-op） */
    p315SyncUrgentCount();
    /* ログイン／新規登録から戻ったとき：ログイン状態にして、ログイン前に押した操作を実行し直す（代案①） */
    if (KTN._replayPending) KTN._replayPending();
    /* 料率の表示（[data-fee-rate]）を今の料率で埋める */
    ktnFillFeeRate();
    /* 会場フライヤー・会場チェックインQR経由（?checkin=1）の自動チェックインモーダル起動（P2限定） */
    if (pageId === 'p2' && location.search.indexOf('checkin=1') !== -1 && typeof openCheckinModal === 'function') {
      requestAnimationFrame(function () { openCheckinModal(); });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _runPage);
  } else {
    _runPage();
  }
};


/* ══════════════════════════════════
   KTN.pagination — 管理一覧の共通ページング
   （p3-14/p4-14/p3-19 等・件数が多い一覧の並べ替え・絞り込みと組合せて使う）
══════════════════════════════════ */
KTN.pagination = (function () {
  /* 現在ページを中心に前後1ページ＋先頭/末尾を表示し、間は … で省略 */
  function _pageList(cur, total) {
    var list = [];
    for (var i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= cur - 1 && i <= cur + 1)) list.push(i);
    }
    var out = [], prev = 0;
    list.forEach(function (i) {
      if (prev && i - prev > 1) out.push('…');
      out.push(i);
      prev = i;
    });
    return out;
  }

  function render(el, opts) {
    if (!el) return;
    var page = opts.page || 1;
    var totalPages = Math.max(1, opts.totalPages || 1);
    var onGoto = opts.onGoto || function () {};
    if (totalPages <= 1) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    var html = '<button type="button" class="ktn-pagination__btn ktn-pagination__btn--prev"' +
      (page <= 1 ? ' disabled' : '') + ' aria-label="前のページ">‹</button>';
    _pageList(page, totalPages).forEach(function (p) {
      html += (p === '…')
        ? '<span class="ktn-pagination__ellipsis">…</span>'
        : '<button type="button" class="ktn-pagination__btn' + (p === page ? ' is-active' : '') +
          '" data-page="' + p + '"' + (p === page ? ' aria-current="page"' : '') + '>' + p + '</button>';
    });
    html += '<button type="button" class="ktn-pagination__btn ktn-pagination__btn--next"' +
      (page >= totalPages ? ' disabled' : '') + ' aria-label="次のページ">›</button>';
    el.innerHTML = html;
    el.querySelectorAll('.ktn-pagination__btn[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () { onGoto(parseInt(btn.dataset.page, 10)); });
    });
    var prevBtn = el.querySelector('.ktn-pagination__btn--prev');
    var nextBtn = el.querySelector('.ktn-pagination__btn--next');
    if (prevBtn) prevBtn.addEventListener('click', function () { if (page > 1) onGoto(page - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { if (page < totalPages) onGoto(page + 1); });
  }

  return { render: render };
}());

/* ══════════════════════════════════
   KTN.insightList — インサイト（p3-12/p4-12等）の
   年別グループ表示＋ページング＋列ソート共通描画
   items は呼び出し側で日付降順ソート・年グループ済みの配列
   （各要素 { href, name, year, stats:['値<span class="unit">単位</span>', …],
     sales（任意・展覧会のオンラインの売上 { total, after }＝LIAISON+ で取引が完了した作品代金と、そのうちアフターセール〔会期のあと、販売期間の中で申込があった分〕。会期の下に積む）,
     period（任意・展覧会の会期テキスト。名前の下段に積む＝独立列にしない。
       列にすると狭幅で展覧会名の表示幅が足りなくなるため・2026.09.02）,
     linkTarget（任意・記事の**投稿先**'exhibition'|'artwork'|'creator'|'gallery'。
       これを持つ item は名前列の前に**投稿先列**（`.ins-item-list__target`）を出す＝ラベルが横一列に並ぶ。
       'exhibition'/'artwork' は文字マーク（cb系バッジは使わない）、
       **'creator'/'gallery'（自分のページへの直接投稿）はノーマーク＝空セル**で列だけ揃える。
       linkTarget を持たないリスト〔展覧会・作品〕では投稿先列そのものを出さない） }）
   groupByYear=false のとき（ソート適用時）は年見出しを出さずフラットに表示する
══════════════════════════════════ */
KTN.insightList = (function () {
  function render(listEl, pagerEl, items, page, perPage, onGoto, groupByYear) {
    if (!listEl) return page;
    if (groupByYear == null) groupByYear = true;
    var totalPages = Math.max(1, Math.ceil(items.length / perPage));
    if (page > totalPages) page = totalPages;
    listEl.querySelectorAll('.ins-item-list__row,.ins-item-list__year').forEach(function (el) { el.remove(); });
    /* 「さらに読み込む」で perPage 件ずつ下に足す（ページ送りはやめた＝ページの途中の段のページャは分かりにくい・2026-12-30）。page＝何回分を出しているか */
    var pageRows = items.slice(0, page * perPage);
    var lastYear = null;
    pageRows.forEach(function (it) {
      if (groupByYear && it.year !== lastYear) {
        var yh = document.createElement('div');
        yh.className = 'ins-item-list__year';
        yh.textContent = it.year + '年';
        listEl.appendChild(yh);
        lastYear = it.year;
      }
      var row = document.createElement('div');
      row.className = 'ins-item-list__row';
      var main = '<a class="ins-item-list__name" href="' + it.href + '">' + it.name + '</a>';
      /* 投稿先列（linkTarget を持つリストのみ）。creator/gallery はノーマーク＝空セルで列だけ揃える */
      var lbl = targetLabel(it.linkTarget);
      var targetCell = it.linkTarget
        ? '<span class="ins-item-list__target">' + (lbl ? '<span class="ins-item-list__link-mark">' + lbl + '</span>' : '') + '</span>'
        : '';
      /* 会期は独立列にせず名前の下段に積む（スマホで展覧会名の表示幅を確保するため・2026-09-02 差し戻し） */
      if (it.period) {
        main += '<span class="ins-item-list__period">' + it.period + '</span>';
      }
      /* 展覧会のオンラインの売上（LIAISON+ で取引が完了した作品代金・2026-10-15）。会期と同じく列にせず下段に積む（狭幅で展覧会名を読めるように） */
      if (it.sales) {
        main += '<span class="ins-item-list__sales">LIAISON+ で売れた額 <b>¥' + it.sales.total.toLocaleString('ja-JP') + '</b>' +
          (it.sales.after ? '(うちアフターセール ¥' + it.sales.after.toLocaleString('ja-JP') + ')' : '') + '</span>';
      }
      var html = targetCell + '<div class="ins-item-list__main">' + main + '</div>';
      it.stats.forEach(function (s) { html += '<span class="ins-item-list__stat">' + s + '</span>'; });
      row.innerHTML = html;
      listEl.appendChild(row);
    });
    if (pagerEl) {
      /* 検索の結果と同じ「さらに読み込む」（.p10-more-wrap の .ktn-op-btn）。残りが無ければ出さない */
      var more = page < totalPages;
      pagerEl.hidden = !more;
      pagerEl.innerHTML = more ? '<button type="button" class="ktn-op-btn">さらに読み込む</button>' : '';
      if (more) pagerEl.firstChild.addEventListener('click', function () { onGoto(page + 1); });
    }
    return page;
  }
  // 投稿先（linkTarget）→ 表示ラベル。creator/gallery は '' ＝ノーマーク。描画とソートで同じ値を使う（単一ソース）
  function targetLabel(v) {
    return v === 'exhibition' ? '展覧会' : v === 'artwork' ? '作品' : '';
  }
  // stats等のHTML断片（'654'／'34<span class="unit">人</span>'／'1,240'）から数値だけを取り出す（ソート用）
  function numFromHtml(html) {
    /* 欄の最初の数だけを読む（下段の「うち 24」などを足さない・2026-12-30） */
    var m = String(html).replace(/<[^>]+>/g, ' ').match(/\d[\d,]*/);
    var n = m ? parseInt(m[0].replace(/,/g, ''), 10) : NaN;
    return isNaN(n) ? 0 : n;
  }
  // 列見出しの並べ替えボタン（.p315-buyers-sort-btn・data-sort）を一括結線
  function bindSort(headEl, applyFn) {
    if (!headEl) return null;
    var btns = headEl.querySelectorAll('.p315-buyers-sort-btn');
    var curKey = null, curDir = 1;
    function apply(key, dir) {
      curKey = key; curDir = dir;
      btns.forEach(function (b) { b.classList.remove('is-active', 'is-desc'); });
      var m = headEl.querySelector('.p315-buyers-sort-btn[data-sort="' + key + '"]');
      if (m) {
        m.classList.add('is-active');
        if (dir === -1) m.classList.add('is-desc');
      }
      applyFn(key, dir);
    }
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.sort;
        var dir = (curKey === key) ? curDir * -1 : (key === 'name' ? 1 : -1);
        apply(key, dir);
      });
    });
    return { apply: apply };
  }
  return { render: render, numFromHtml: numFromHtml, bindSort: bindSort, targetLabel: targetLabel };
}());

/* ══════════════════════════════════
   チェックイン・レビュー モーダル
══════════════════════════════════ */
function openCheckinModal() {
  var role = (window.ktnState && window.ktnState.role) || 'guest';
  var isLoggedIn = (role !== 'guest');
  var _CI_ICON = '<svg viewBox="0 0 16 16" fill="none"><circle cx="10" cy="5" r="4" fill="#fff" opacity=".9"/><circle cx="5" cy="11" r="2.4" fill="#fff" opacity=".75"/></svg>';
  var _CLOSE_BTN = '<button class="ktn-auth-close" onclick="closeCheckinModal()" aria-label="閉じる"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';

  var existing = document.getElementById('ktnCheckinModal');
  if (existing) existing.remove();

  var html;
  if (!isLoggedIn) {
    /* ── 未ログイン：ログイン促進 ── */
    html =
      '<div class="ktn-auth-overlay" id="ktnCheckinModal" onclick="if(event.target===this)closeCheckinModal()">' +
      '<div class="ktn-auth-modal">' +
      '<div class="ktn-auth-top">' +
          '<button class="ktn-modal__close" onclick="closeCheckinModal()" aria-label="閉じる">\u00d7</button>' +
      '<div class="ktn-auth-icon">' + _CI_ICON + '</div>' +
      '<div class="ktn-auth-ttl">ログインが必要です</div>' +
            '<div class="ktn-auth-sub">ログインすると、ウォッチ・興味あり！・<br>チェックインが使えます。</div>' +
            '<div class="ktn-modal__btn-col">' +
              '<a href="' + KTN.authUrl('kotennavi-p11.html') + '" class="ktn-btn ktn-btn--primary">ログイン</a>' +
              '<a href="' + KTN.authUrl('kotennavi-p11-1.html') + '" class="ktn-btn">新規ユーザー登録(無料)</a>' +
            '</div>' +
            '<div class="ktn-modal__note">ユーザー登録は無料です。<a href="/terms">利用規約</a>・<a href="/privacy">プライバシーポリシー</a>に<br>同意のうえご利用ください。</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  } else {
    /* ── ログイン済み：チェックイン＋レビューフォーム ── */
    var now = new Date();
    var defaultDate = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0');
    html =
      '<div class="ktn-modal-overlay" id="ktnCheckinModal" onclick="if(event.target===this)closeCheckinModal()">' +
        '<div class="ktn-modal">' +
          '<button class="ktn-modal__close" onclick="closeCheckinModal()" aria-label="閉じる">\u00d7</button>' +
          '<div class="ktn-modal__inner">' +
            '<div class="ktn-modal__title">チェックイン</div>' +
            '<div class="ktn-modal__form-row">' +
              '<div class="ktn-modal__label">チェックイン日時</div>' +
              '<input type="date" class="ktn-modal__input" id="ktnCiDate" value="' + defaultDate + '">' +
            '</div>' +
            '<div class="ktn-modal__form-row">' +
              '<div class="ktn-modal__label">評価</div>' +
              '<div class="ktn-modal__stars" id="ktnStars">' +
                '<span class="ktn-modal__star" data-v="1" onclick="ktnSetStar(1)">\u2605</span>' +
                '<span class="ktn-modal__star" data-v="2" onclick="ktnSetStar(2)">\u2605</span>' +
                '<span class="ktn-modal__star" data-v="3" onclick="ktnSetStar(3)">\u2605</span>' +
                '<span class="ktn-modal__star" data-v="4" onclick="ktnSetStar(4)">\u2605</span>' +
                '<span class="ktn-modal__star" data-v="5" onclick="ktnSetStar(5)">\u2605</span>' +
              '</div>' +
            '</div>' +
            '<div class="ktn-modal__form-row">' +
              '<div class="ktn-modal__label">レビュー</div>' +
              '<textarea class="ktn-modal__textarea" id="ktnReviewText" placeholder="\u611f\u60f3\u3092\u304a\u66f8\u304d\u304f\u3060\u3055\u3044\u2026"></textarea>' +
            '</div>' +
            '<div class="ktn-modal__form-row">' +
              '<button class="ktn-modal__photo-btn" type="button">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="14" height="14"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>' +
                '\u5199\u771f\u3092\u6dfb\u4ed8\u3059\u308b' +
              '</button>' +
            '</div>' +
            '<button class="ktn-btn ktn-btn--primary ktn-modal__submit" onclick="ktnSubmitCheckin()">' +
              '\u6295\u7a3f\u3059\u308b' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  document.body.insertAdjacentHTML('beforeend', html);
}

function closeCheckinModal() {
  var m = document.getElementById('ktnCheckinModal');
  if (m) m.remove();
}

/* 来場のきっかけ（チェックイン時必須・共通語彙）。id はオーディエンス側の集計キーとしても使う */
const CHECKIN_REASONS = [
  { id: 'sns',      label: 'SNS(Instagram・Xなど)' },
  { id: 'kotennavi', label: '個展なびで見つけた' },
  { id: 'dm',        label: 'DM・フライヤー' },
  { id: 'referral',  label: '知人の紹介' },
  { id: 'know',      label: 'クリエイター・ギャラリーを以前から知っている' },
  { id: 'walkby',    label: '通りがかり' },
  { id: 'other',     label: 'その他' },
];
function ktnCheckinReasonLabel(id) {
  var r = CHECKIN_REASONS.filter(function (r) { return r.id === id; })[0];
  return r ? r.label : '';
}

/* ── openCheckinModal（旧実装を上書き） ── */
function openCheckinModal() {
  var role = (window.ktnState && window.ktnState.role) || 'guest';
  if (KTN.adminBlocked && KTN.adminBlocked()) return;
  var isLoggedIn = (role !== 'guest');

  /* ゲストは共通ログインモーダル（#ktnAuthModal）に一本化 */
  if (!isLoggedIn) {
    if (window.KTN && KTN.action && KTN.action.show) KTN.action.show('checkin');
    return;
  }

  var existing = document.getElementById('ktnCheckinModal');
  if (existing) existing.remove();

  var CLOSE_BTN = '<button class="ktn-auth-close" onclick="closeCheckinModal()" aria-label="閉じる"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
  var CI_ICON = '<svg viewBox="0 0 16 16" fill="none"><circle cx="10" cy="5" r="4" fill="#fff" opacity=".9"/><circle cx="5" cy="11" r="2.4" fill="#fff" opacity=".75"/></svg>';
  var html;

  {
    var now = new Date();
    var defaultDate = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    var ciT = (KTN.exh && KTN.exh.term) || [], ciR = KTN.ciRange(ciT[0], ciT[1]);   /* この展覧会の会期の初日〜今日 */
    html =
      '<div class="ktn-auth-overlay" id="ktnCheckinModal" onclick="if(event.target===this)closeCheckinModal()">' +
      '<div class="ktn-auth-modal">' +
      '<div class="ktn-auth-top ktn-auth-top--compact">' +
      CLOSE_BTN +
      '<div class="ktn-auth-icon">' + CI_ICON + '</div>' +
      '<div class="ktn-auth-ttl">チェックイン</div>' +   /* レビューは任意なので、題に入れない（2026.10.24 ユーザー） */
      '</div>' +
      '<div class="ktn-auth-body">' +
      '<div class="ktn-modal__form-row">' +
      '<div class="ktn-modal__label">チェックイン日</div>' +
      '<input type="date" class="ktn-modal__input" id="ktnCiDate" value="' + KTN.ciClamp(defaultDate, ciR) + '" min="' + ciR.min + '" max="' + ciR.max + '">' +
      '<div class="ktn-modal__err-msg" id="ktnCiDateErr" hidden></div>' +
    '</div>' +
    '<div class="ktn-modal__form-row" id="ktnCiReasonRow">' +
    '<div class="ktn-modal__label">来場のきっかけ<span class="ktn-req">必須</span></div>' +
    '<select class="ktn-modal__input" id="ktnCiReason" onchange="this.closest(\'.ktn-modal__form-row\').classList.remove(\'is-error\');document.getElementById(\'ktnCiReasonErr\').hidden=true;">' +
    '<option value="">選択してください</option>' +
    CHECKIN_REASONS.map(function (r) { return '<option value="' + r.id + '">' + r.label + '</option>'; }).join('') +
    '</select>' +
    '<div class="ktn-modal__err-msg" id="ktnCiReasonErr" hidden>来場のきっかけを選択してください</div>' +
    '</div>' +
    '<div class="ktn-modal__form-row">' +
    '<div class="ktn-modal__label">評価(任意)</div>' +
    '<div class="ktn-modal__stars" id="ktnStars">' +
    '<span class="ktn-modal__star" data-v="1" onclick="ktnSetStar(1)">★</span>' +
    '<span class="ktn-modal__star" data-v="2" onclick="ktnSetStar(2)">★</span>' +
    '<span class="ktn-modal__star" data-v="3" onclick="ktnSetStar(3)">★</span>' +
    '<span class="ktn-modal__star" data-v="4" onclick="ktnSetStar(4)">★</span>' +
    '<span class="ktn-modal__star" data-v="5" onclick="ktnSetStar(5)">★</span>' +
    '</div>' +
    '</div>' +
    '<div class="ktn-modal__form-row">' +
    '<div class="ktn-modal__label">レビュー(任意)</div>' +
    '<textarea class="ktn-modal__textarea" id="ktnReviewText" placeholder="感想をお書きください…"></textarea>' +
    '</div>' +
    '<div class="ktn-modal__form-row">' +
    '<button class="ktn-modal__photo-btn" type="button">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="14" height="14"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>' +
    '写真を1枚添付(任意)' +
    '</button>' +
    '</div>' +
      '<button class="ktn-auth-btn-primary ktn-modal__submit" onclick="ktnSubmitCheckin()">チェックインする</button>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  document.body.insertAdjacentHTML('beforeend', html);
  var m = document.getElementById('ktnCheckinModal');
  if (m) requestAnimationFrame(function () { m.classList.add('open'); });
}

function ktnSetStar(v) {
  document.querySelectorAll('.ktn-modal__star').forEach(function(s) {
    s.classList.toggle('on', parseInt(s.dataset.v) <= v);
  });
}

function ktnSubmitCheckin() {
  var reasonSel = document.getElementById('ktnCiReason');
  var reasonRow = document.getElementById('ktnCiReasonRow');
  var reasonErr = document.getElementById('ktnCiReasonErr');
  if (reasonSel && !reasonSel.value) {
    if (reasonRow) reasonRow.classList.add('is-error');
    if (reasonErr) reasonErr.hidden = false;
    reasonSel.focus();
    return;
  }
  if (reasonRow) reasonRow.classList.remove('is-error');
  if (reasonErr) reasonErr.hidden = true;
  var ciIn = document.getElementById('ktnCiDate'), ciE = document.getElementById('ktnCiDateErr');
  if (ciIn) { var ciMsg = KTN.ciDateErr(ciIn.value, { min: ciIn.min, max: ciIn.max }); if (ciE) { ciE.textContent = ciMsg; ciE.hidden = !ciMsg; } if (ciMsg) { ciIn.focus(); return; } }
  showToast('チェックインしました');   /* 旧「投稿しました！」＝レビューが無いチェックインもあるため（2026.10.24） */
  ktnCheckinShowWatchStep();
}

/* \u30c1\u30a7\u30c3\u30af\u30a4\u30f3\u5b8c\u4e86\u5f8c\uff1a\u3053\u306e\u5c55\u89a7\u4f1a\u306e\u30af\u30ea\u30a8\u30a4\u30bf\u30fc\uff0b\u30ae\u30e3\u30e9\u30ea\u30fc\u306e\u30a6\u30a9\u30c3\u30c1\u63d0\u6848\u30b9\u30c6\u30c3\u30d7\u3002
   \u6295\u7a3f\u8005\uff08\u63b2\u8f09\u4e3b\uff09\u3067\u306f\u306a\u304f\u6765\u5834\u8005\u304c\u5b9f\u969b\u306b\u4f53\u9a13\u3057\u305f\u5bfe\u8c61\uff1d\u30af\u30ea\u30a8\u30a4\u30bf\u30fc\u3092\u4e3b\u5f79\u306b\u3059\u308b\uff082026-08-24\uff09\u3002
   \u30af\u30ea\u30a8\u30a4\u30bf\u30fc\uff0f\u30ae\u30e3\u30e9\u30ea\u30fc\u306f\u30b0\u30eb\u30fc\u30d7\u5206\u3051\u3057\u3066\u8868\u793a\uff08\u30ae\u30e3\u30e9\u30ea\u30fc\u540d\u304c\u9577\u3044\u5834\u5408\u306e\u6298\u308a\u8fd4\u3057\u30fb\u5207\u308c\u5bfe\u7b56\u30012026-08-24\uff09\u3002 */
function ktnCheckinShowWatchStep() {
  var modal = document.querySelector('#ktnCheckinModal .ktn-auth-modal');
  if (!modal) { closeCheckinModal(); return; }
  var CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  var CLOSE_BTN = '<button class="ktn-auth-close" onclick="closeCheckinModal()" aria-label="\u9589\u3058\u308b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
  var WATCH_SVG = '<svg viewBox="0 0 16 16" fill="none" width="15" height="15"><circle cx="8" cy="8" r="7" fill="#7a8a99" opacity=".3"/><circle class="wi-inner" cx="8" cy="8" r="2.6"/></svg>';
  /* \u30c7\u30e2\u7528\uff1a\u51fa\u5c55\u8005\u6570\u306e\u4e0a\u9650\u8868\u793a\uff08100\u4eba\u898f\u6a21\u306e\u5c55\u89a7\u4f1a\u3067\u3082\u7834\u7dbb\u3057\u306a\u3044\u3053\u3068\uff09\u3092\u30d6\u30e9\u30a6\u30b6\u4e0a\u3067\u78ba\u8a8d\u3067\u304d\u308b\u3088\u3046\u3001
     \u5b9f\u30c7\u30fc\u30bf\uff08p2.html\u306e\u7530\u4e2d\u900f\u30fb\u5c71\u7530\u8475\u306e2\u540d\uff09\u3088\u308a\u591a\u30445\u540d\u3067\u691c\u8a3c\u7528\u306b\u6c34\u5897\u3057\u3057\u3066\u3044\u308b\u3002\u540d\u524d\u306e\u307f\u306e\u8efd\u91cf\u884c\u306e\u305f\u3081\u3001
     \u30ab\u30fc\u30c9\u5f62\u5f0f\uff08.cc--h.cc--panel\uff09\u306f\u4f7f\u308f\u306a\u3044\uff1d\u591a\u4eba\u6570\u3067\u3082\u30b9\u30af\u30ed\u30fc\u30eb\u304c\u7834\u7dbb\u3057\u306a\u3044\u69cb\u6210\u3002 */
  var creators = [
    { href: 'kotennavi-p3.html', name: '\u7530\u4e2d \u900f' },
    { href: 'kotennavi-p2-4.html', name: '\u5c71\u7530 \u8475' },
    { href: 'kotennavi-p3.html', name: '\u6751\u4e0a \u73b2\u5b50' },
    { href: 'kotennavi-p3.html', name: '\u4f0a\u85e4 \u6176\u5b50' },
    { href: 'kotennavi-p3.html', name: '\u6a4b\u672c \u660e' }
  ];
  var venues = [
    { href: 'kotennavi-p4.html', name: 'Gallery SOIL \u6e0b\u8c37' }
  ];
  /* \u30a6\u30a9\u30c3\u30c1\u5024\u3092\u3053\u306e\u30e2\u30fc\u30c0\u30eb\u3067\u78ba\u5b9f\u306b\u53d6\u5f97\u3059\u308b\u305f\u3081\u3001\u5168\u51fa\u5c55\u8005\u30fb\u4f1a\u5834\u3092\u30e2\u30fc\u30c0\u30eb\u5185\u3067\u5b8c\u7d50\u3055\u305b\u308b\uff08\u4ee5\u524d\u306f4\u4eba\u76ee\u4ee5\u964d\u304c\u300c\u307b\u304b\uff0e\u540d \u2192 \u51fa\u5c55\u8005\u4e00\u89a7\u300d\u306e\u5916\u90e8\u30ea\u30f3\u30af\u306b\u306a\u3063\u3066\u304a\u308a\u3001\u305d\u306e\u5206\u306e\u30a6\u30a9\u30c3\u30c1\u304c\u30e2\u30fc\u30c0\u30eb\u5185\u3067\u53d6\u308c\u306a\u304b\u3063\u305f\u3002\u4eba\u6570\u304c\u591a\u3044\u5c55\u89a7\u4f1a\u3067\u306f`.ktn-ci-watch__list`\u306eCSS\u304c\u30b9\u30af\u30ed\u30fc\u30eb\u3092\u4ed8\u3051\u308b\u30012026-08-30\uff09\u3002 */
  function buildCiWatchGroup(label, items) {
    if (!items.length) return '';
    var rows = items.map(function (c) {
      return '<div class="ktn-ci-watch__row">' +
        '<a class="ktn-ci-watch__name" href="' + c.href + '">' + c.name + '</a>' +
        '<button class="ktn-btn ktn-ci-watch__wbtn" data-off="watch" data-on="watching" data-action="watch" onclick="handleAction(this,\'watch\');event.preventDefault()">' + WATCH_SVG + ' watch<span class="tip">\u30a6\u30a9\u30c3\u30c1\u3059\u308b</span></button>' +
        '</div>';
    }).join('');
    return '<div class="ktn-ci-watch__group">' +
      '<p class="ktn-ci-watch__group-label">' + label + '</p>' +
      '<div class="ktn-ci-watch__list">' + rows + '</div>' +
      '</div>';
  }

  /* キャンペーンのチェックインクーポン（2026-10-12）：チェックインの完了の画面で、渡せたときだけ知らせる。判定は pages.js KTN.CAMPAIGN.grant */
  var ciCoupon = KTN.CAMPAIGN && KTN.CAMPAIGN.grant ? KTN.CAMPAIGN.grant('checkin') : '';
  modal.innerHTML =
    '<div class="ktn-auth-top ktn-auth-top--compact">' +
    CLOSE_BTN +
    '<div class="ktn-auth-icon">' + CHECK_ICON + '</div>' +
    '<div class="ktn-auth-ttl">\u30c1\u30a7\u30c3\u30af\u30a4\u30f3\u304c\u5b8c\u4e86\u3057\u307e\u3057\u305f</div>' +
    '</div>' +
    '<div class="ktn-auth-body">' +
    (ciCoupon ? '<div class="ktn-ci-coupon">' + ciCoupon + '<a class="ktn-guide-link" href="./kotennavi-p5-17.html">クーポンを見る →</a></div>' : '') +
    '<p class="ktn-ci-watch__lead">\u3053\u306e\u5c55\u89a7\u4f1a\u306e\u30af\u30ea\u30a8\u30a4\u30bf\u30fc\u3084\u30ae\u30e3\u30e9\u30ea\u30fc\u3092\u30a6\u30a9\u30c3\u30c1\u3059\u308b\u3068\u3001\u65b0\u4f5c\u3084\u6b21\u56de\u5c55\u306e\u60c5\u5831\u304c\u5c4a\u304d\u307e\u3059\u3002</p>' +
    buildCiWatchGroup('\u30af\u30ea\u30a8\u30a4\u30bf\u30fc', creators) +
    buildCiWatchGroup('\u30ae\u30e3\u30e9\u30ea\u30fc', venues) +
    '<button class="ktn-auth-btn-primary" onclick="closeCheckinModal()">\u9589\u3058\u308b</button>' +
    '</div>';
}

/* \u2500\u2500 \u30c1\u30a7\u30c3\u30af\u30a4\u30f3\uff06\u30ec\u30d3\u30e5\u30fc \u7de8\u96c6\u30e2\u30fc\u30c0\u30eb\uff08\u5171\u6709\uff1ap5-2\uff0f\u5c06\u6765 p2\u30fbp8-11 \u304c\u518d\u5229\u7528\uff09 \u2500\u2500
   opts: { title, date(yyyy-mm-dd), reason(id), stars(0-5), review, focusReview, onSave({date,reason,stars,review}) } */
function openCheckinEditModal(opts) {
  opts = opts || {};
  var existing = document.getElementById('ktnCheckinModal');
  if (existing) existing.remove();

  var CLOSE_BTN = '<button class="ktn-auth-close" onclick="closeCheckinModal()" aria-label="\u9589\u3058\u308b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
  var CI_ICON = '<svg viewBox="0 0 16 16" fill="none"><circle cx="10" cy="5" r="4" fill="#fff" opacity=".9"/><circle cx="5" cy="11" r="2.4" fill="#fff" opacity=".75"/></svg>';
  var stars = opts.stars || 0;
  var starHtml = '';
  for (var i = 1; i <= 5; i++)
    starHtml += '<span class="ktn-modal__star' + (i <= stars ? ' on' : '') + '" data-v="' + i + '" onclick="ktnSetStar(' + i + ')">\u2605</span>';

  var html =
    '<div class="ktn-auth-overlay" id="ktnCheckinModal" onclick="if(event.target===this)closeCheckinModal()">' +
    '<div class="ktn-auth-modal">' +
    '<div class="ktn-auth-top ktn-auth-top--compact">' + CLOSE_BTN +
    '<div class="ktn-auth-icon">' + CI_ICON + '</div>' +
    '<div class="ktn-auth-ttl">' + (opts.title || '\u30c1\u30a7\u30c3\u30af\u30a4\u30f3\uff06\u30ec\u30d3\u30e5\u30fc\u3092\u7de8\u96c6') + '</div>' +
    '</div>' +
    '<div class="ktn-auth-body">' +
    '<div class="ktn-modal__form-row">' +
    '<div class="ktn-modal__label">\u30c1\u30a7\u30c3\u30af\u30a4\u30f3\u65e5</div>' +
    '<input type="date" class="ktn-modal__input" id="ktnCiDate" value="' + (opts.date || '') + '" min="' + KTN.ciRange(opts.from, opts.to).min + '" max="' + KTN.ciRange(opts.from, opts.to).max + '">' +
    '<div class="ktn-modal__err-msg" id="ktnCiDateErr" hidden></div>' +
    '</div>' +
    '<div class="ktn-modal__form-row" id="ktnCiReasonRow">' +
    '<div class="ktn-modal__label">\u6765\u5834\u306e\u304d\u3063\u304b\u3051<span class="ktn-req">\u5fc5\u9808</span></div>' +
    '<select class="ktn-modal__input" id="ktnCiReason" onchange="this.closest(\'.ktn-modal__form-row\').classList.remove(\'is-error\');document.getElementById(\'ktnCiReasonErr\').hidden=true;">' +
    '<option value="">\u9078\u629e\u3057\u3066\u304f\u3060\u3055\u3044</option>' +
    CHECKIN_REASONS.map(function (r) { return '<option value="' + r.id + '"' + (r.id === opts.reason ? ' selected' : '') + '>' + r.label + '</option>'; }).join('') +
    '</select>' +
    '<div class="ktn-modal__err-msg" id="ktnCiReasonErr" hidden>\u6765\u5834\u306e\u304d\u3063\u304b\u3051\u3092\u9078\u629e\u3057\u3066\u304f\u3060\u3055\u3044</div>' +
    '</div>' +
    '<div class="ktn-modal__form-row">' +
    '<div class="ktn-modal__label">\u8a55\u4fa1</div>' +
    '<div class="ktn-modal__stars" id="ktnStars">' + starHtml + '</div>' +
    '</div>' +
    '<div class="ktn-modal__form-row">' +
    '<div class="ktn-modal__label">\u30ec\u30d3\u30e5\u30fc</div>' +
    '<textarea class="ktn-modal__textarea" id="ktnReviewText" placeholder="\u611f\u60f3\u3092\u304a\u66f8\u304d\u304f\u3060\u3055\u3044\u2026"></textarea>' +
    '</div>' +
    '<div class="ktn-modal__form-row">' +
    '<button class="ktn-modal__photo-btn" type="button">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="14" height="14"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>' +
    '\u5199\u771f\u30921\u679a\u6dfb\u4ed8' +
    '</button>' +
    '</div>' +
    '<button class="ktn-auth-btn-primary ktn-modal__submit" id="ktnCiSaveBtn">\u4fdd\u5b58\u3059\u308b</button>' +
    '</div></div></div>';

  document.body.insertAdjacentHTML('beforeend', html);
  var t = document.getElementById('ktnReviewText');
  if (t) t.value = opts.review || '';
  var saveBtn = document.getElementById('ktnCiSaveBtn');
  if (saveBtn) saveBtn.addEventListener('click', function () {
    var reasonSel = document.getElementById('ktnCiReason');
    var reasonRow = document.getElementById('ktnCiReasonRow');
    var reasonErr = document.getElementById('ktnCiReasonErr');
    if (reasonSel && !reasonSel.value) {
      if (reasonRow) reasonRow.classList.add('is-error');
      if (reasonErr) reasonErr.hidden = false;
      reasonSel.focus();
      return;
    }
    var ciIn2 = document.getElementById('ktnCiDate'), ciE2 = document.getElementById('ktnCiDateErr');
    if (ciIn2) { var ciMsg2 = KTN.ciDateErr(ciIn2.value, { min: ciIn2.min, max: ciIn2.max }); if (ciE2) { ciE2.textContent = ciMsg2; ciE2.hidden = !ciMsg2; } if (ciMsg2) { ciIn2.focus(); return; } }
    var d = (document.getElementById('ktnCiDate') || {}).value || '';
    var rs = reasonSel ? reasonSel.value : (opts.reason || '');
    var s = document.querySelectorAll('.ktn-modal__star.on').length;
    var r = ((document.getElementById('ktnReviewText') || {}).value || '').trim();
    if (typeof opts.onSave === 'function') opts.onSave({ date: d, reason: rs, stars: s, review: r });
    closeCheckinModal();
    showToast('\u4fdd\u5b58\u3057\u307e\u3057\u305f');
  });
  var m = document.getElementById('ktnCheckinModal');
  if (m) requestAnimationFrame(function () { m.classList.add('open'); });
  if (opts.focusReview && t) t.focus();
}

/* \u2500\u2500 \u5171\u6709 \u78ba\u8a8d\u30e2\u30fc\u30c0\u30eb\uff08\u524a\u9664\u78ba\u8a8d\u30fbp5-2\uff0f\u5c06\u6765 p2\u30fbp8-11 \u304c\u518d\u5229\u7528\uff09 \u2500\u2500
   opts: { title, message(HTML\u53ef), confirmLabel, cancelLabel, danger(=true), onConfirm } */
/* キャンペーンのお知らせ・キャンペーン・特典（P3-21／P4-21）・キャンペーン・クーポン（P5-17）へのリンクは、別のタブで開く（2026-10-26 ユーザー）。
   クーポン・特典の部品（券・価格のそば・1行・専用のページ・クーポンの欄・チェックインの完了）の中のリンクだけが対象。ほかのナビ（サイドバー・メニュー）はそのまま。
   部品は JS で描き直されるので、押した瞬間に target を付ける（本番は部品の Link に target を持たせる） */
(function () {
  var AREA = '.ktn-coupon,.ktn-coupon-hint,.ktn-coupon-got,.ktn-terms,.ktn-terms-line,.ktn-ci-coupon,.ktn-coupon-opt,.p26-coupon-line,.p2-visitor__camp,[data-checkin-camp],[data-qr-banner],[data-watch-coupon],[data-venue-optout],.ktn-exh-perk';
  var TO = /kotennavi-p61-1\.html\?c=|kotennavi-p[34]-21\.html|kotennavi-p5-17\.html/;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !TO.test(a.getAttribute('href')) || !a.closest(AREA)) return;
    a.target = '_blank'; a.rel = 'noopener';
  }, true);
})();
function ktnConfirmModal(opts) {
  opts = opts || {};
  var existing = document.getElementById('ktnConfirmModal');
  if (existing) existing.remove();
  var danger = opts.danger !== false;
  var confirmCls = 'ktn-op-btn ' + (danger ? 'ktn-op-btn--danger' : 'ktn-op-btn--primary');
  var html =
    '<div class="ktn-auth-overlay" id="ktnConfirmModal" onclick="if(event.target===this)ktnCloseConfirm()">' +
    '<div class="ktn-auth-modal ktn-confirm-modal">' +
    '<div class="ktn-auth-body">' +
    '<div class="ktn-confirm-modal__title">' + (opts.title || '\u78ba\u8a8d') + '</div>' +
    '<div class="ktn-confirm-modal__msg">' + (opts.message || '') + '</div>' +
    '<div class="ktn-confirm-modal__foot">' +
    '<button class="ktn-op-btn" onclick="ktnCloseConfirm()">' + (opts.cancelLabel || '\u30ad\u30e3\u30f3\u30bb\u30eb') + '</button>' +
    '<button class="' + confirmCls + '" id="ktnConfirmOk">' + (opts.confirmLabel || '\u524a\u9664\u3059\u308b') + '</button>' +
    '</div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  var ok = document.getElementById('ktnConfirmOk');
  if (ok) ok.addEventListener('click', function () {
    if (typeof opts.onConfirm === 'function') opts.onConfirm();
    ktnCloseConfirm();
  });
  var m = document.getElementById('ktnConfirmModal');
  if (m) requestAnimationFrame(function () { m.classList.add('open'); });
}
function ktnCloseConfirm() {
  var m = document.getElementById('ktnConfirmModal');
  if (m) { m.classList.remove('open'); setTimeout(function () { m.remove(); }, 200); }
}

/* ── 共有オーナー操作メニュー（body追従・共有：p2／p5-2） ──
   btn: トリガー要素 / items: [{ label, danger, sep, onClick }] */
function ktnCloseOwnerMenu() {
  var m = document.getElementById('ktnOwnerMenu');
  if (m) m.remove();
}
function ktnOpenOwnerMenu(btn, items) {
  if (document.getElementById('ktnOwnerMenu')) { ktnCloseOwnerMenu(); return; }
  var menu = document.createElement('div');
  menu.className = 'ktn-owner-menu';
  menu.id = 'ktnOwnerMenu';
  (items || []).forEach(function (it) {
    if (it.sep) { var sp = document.createElement('div'); sp.className = 'ktn-owner-menu__sep'; menu.appendChild(sp); }
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ktn-owner-menu__item' + (it.danger ? ' ktn-owner-menu__item--danger' : '');
    b.textContent = it.label;
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      ktnCloseOwnerMenu();
      if (typeof it.onClick === 'function') it.onClick();
    });
    menu.appendChild(b);
  });
  document.body.appendChild(menu);
  var r = btn.getBoundingClientRect();
  menu.style.top = (window.scrollY + r.bottom + 4) + 'px';
  menu.style.left = (window.scrollX + Math.min(r.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8)) + 'px';
  setTimeout(function () { document.addEventListener('click', ktnCloseOwnerMenu, { once: true }); }, 0);
}
window.addEventListener('resize', ktnCloseOwnerMenu);

/* ── 出展者リスト切替（3件以下：プロフィール形式 / 4件以上：.cc--h グリッド） ── */
function initP2CreatorList(creators) {
  var container = document.getElementById('p2CreatorList');
  if (!container) return;
  if (creators.length <= 3) return; /* 3件以下：プロフィール形式を維持 */
  /* 4件以上：cc--h グリッドに切替。カードは共通 buildPersonCard を使う（2026-09-22 是正）＝
     以前はここだけ手書きのマークアップで .cc__genre に c.genre（連結済み文字列）をそのまま
     出しており、P10-2の「ジャンル（6区分）＋タグ」表示と食い違っていた。ジャンル名と同じタグを
     落とす dedupe も buildCreatorCard 側と同じロジックをここでも踏む（単一ソースに寄せるのが
     理想だが、データ形が P2 側の c.av（クラスの直指定）で異なるため、組み立てだけ複製する）。 */
  container.innerHTML =
    '<div class="p2-creator-grid">' +
    creators.map(function (c) {
      var gs = c.genres || [];
      var ts = (c.genreTags || []).filter(function (t) { return gs.indexOf(t) === -1; });
      var sub = gs.join('・');
      if (ts.length) sub = sub ? sub + ' · ' + ts.join('・') : ts.join('・');
      return buildPersonCard({
        type: 'creator', avClass: c.av, ini: c.ini, name: c.name, genre: sub,
        exh: c.exh, watch: c.watch, status: 'live', panel: false, href: c.url || '#'
      });
    }).join('') +
    '</div>';
}
/* ── 出展者表示切替（デモバー用） ── */
function setCreatorView(n, btn) {
  document.querySelectorAll('.dbtn-creator').forEach(function(b) { b.classList.remove('on'); });
  if (btn) btn.classList.add('on');
  var container = document.getElementById('p2CreatorList');
  if (!container) return;
  if (n === 1) {
    container.innerHTML = window.P2_CREATOR_PROFILE_HTML || '';
  } else {
    initP2CreatorList(window.P2_CREATORS_ALL || []);
  }
}


/* ══════════════════════════════════
   KTN.cta — CTAウィジェット共通モジュール
   .ktn-cta-widget[data-cta-name/type/url/action] からメタを読取
   ・QR / ウォッチャーモーダル（全ページ統一）
   ・リードテキスト動的生成
   ・data-action="interest" ボタントグル初期化
══════════════════════════════════ */
KTN.cta = (function () {
  var _qrInit  = false;
  var _QR_OVL  = 'ktnQrOverlay';
  var _W_OVL   = 'ktnWatcherOverlay';

  /* デモ用ウォッチャーデータ（全ページ共通） */
  var _W_DATA = [
    { name: '山本花子',   color: '#b8608c', watch: 12, checkin: 3,  interest: 28, collection: 5 },
    { name: 'あおい',     color: '#4a7a9a', watch: 8,  checkin: 1,  interest: 35 },
    { name: '中村めぐみ', color: '#c87aa0', watch: 5,  checkin: 2,  interest: 44, collection: 2 },
    { name: '高橋りな',   color: '#a07090', watch: 9,  checkin: 4,  interest: 31 },
    { name: 'saki',       color: '#7a90b8', watch: 3,  checkin: 0,  interest: 18 },
    { name: '西村ゆい',   color: '#b88a7a', watch: 14, checkin: 6,  interest: 52 },
    { name: 'hana',       color: '#8a7ab8', watch: 7,  checkin: 1,  interest: 29 },
    { name: '伊藤ともこ', color: '#7aa87a', watch: 11, checkin: 2,  interest: 37 },
    { name: 'mitsuki',    color: '#9a7a5a', watch: 6,  checkin: 0,  interest: 21 },
    { name: '加藤なな',   color: '#c87a90', watch: 18, checkin: 5,  interest: 40 },
    { name: 'yui',        color: '#5a8a9a', watch: 4,  checkin: 2,  interest: 16 },
    { name: '小林さくら', color: '#8a6a9a', watch: 22, checkin: 8,  interest: 33, collection: 12 },
    { name: 'RIKO',       color: '#6a9a7a', watch: 2,  checkin: 0,  interest: 11 },
    { name: '松本えり',   color: '#b8907a', watch: 9,  checkin: 3,  interest: 26 },
    { name: 'tomoko',     color: '#7a6ab8', watch: 15, checkin: 1,  interest: 48 },
  ];

  var SVG_W    = '<svg viewBox="0 0 16 16" fill="none" width="11" height="11"><circle cx="8" cy="8" r="7" fill="#3a90e0"/><circle cx="8" cy="8" r="2.6" fill="#fff"/></svg>';
  var SVG_C    = '<svg viewBox="0 0 16 16" fill="none" width="11" height="11"><circle cx="10" cy="5" r="4" fill="#3a90e0"/><circle cx="5" cy="11" r="2.4" fill="#3a90e0"/></svg>';
  var SVG_I    = '<svg viewBox="0 0 16 16" fill="none" width="11" height="11"><path d="M8 13.2C7.6 12.9 1.5 9 1.5 5.5a3.1 3.1 0 0 1 6.5-.55 3.1 3.1 0 0 1 6.5.55C14.5 9 8.4 12.9 8 13.2z" fill="#3a90e0" stroke="#3a90e0" stroke-width=".6" stroke-linejoin="round"/></svg>';
  var SVG_COLL = '<svg viewBox="0 0 16 16" fill="none" width="11" height="11"><rect x="2" y="2" width="12" height="12" rx="1.5" stroke="#4da3f5" stroke-width="1.4"/><rect x="4.5" y="4.5" width="7" height="7" rx=".5" stroke="#4da3f5" stroke-width="1"/></svg>';

  function _getWidget() {
    return document.querySelector('.ktn-cta-widget');
  }

  function _getCanonicalUrl() {
    var w = _getWidget();
    var u = w && w.dataset.ctaUrl;
    if (u) { var a = document.createElement('a'); a.href = u; return a.href; }
    return location.href;
  }

  function _esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ── QRモーダル ── */
  function _ensureQrOverlay() {
    if (document.getElementById(_QR_OVL)) return;
    var w = _getWidget();
    var name = w && w.dataset.ctaName || '';
    var type = w && w.dataset.ctaType || '';
    var badge = type === 'creator' ? '<span class="cb cb-person cb-creator">CREATOR</span><br>' :
                type === 'gallery' ? '<span class="cb cb-person cb-gallery">GALLERY</span><br>' : '';
    var title = name
      ? ((type === 'exhibition' || type === 'work')
          ? '「' + _esc(name) + '」<br>をシェア'
          : badge + _esc(name) + '<br>をシェア')
      : 'このページをシェア';
    var d = document.createElement('div');
    d.id = _QR_OVL;
    d.className = 'p2-qr-overlay';
    d.setAttribute('onclick', 'if(event.target===this)KTN.cta.closeQrModal()');
    d.innerHTML =
      '<div class="p2-qr-modal">' +
        '<button class="ktn-modal__close" onclick="KTN.cta.closeQrModal()">✕</button>' +
        '<div class="p2-qr-modal__inner">' +
          '<div class="p2-qr-modal__title">' + title + '</div>' +
          '<div class="p2-qr-modal__code" id="ktnQrCode"></div>' +
          '<div class="p2-qr-modal__url" id="ktnQrUrl"></div>' +
          '<button class="ktn-op-btn ktn-op-btn--primary p2-qr-modal__copy"' +
            ' onclick="KTN.cta.copyQrUrl()">URLをコピー</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d);
  }

  function openQrModal() {
    _ensureQrOverlay();
    var overlay = document.getElementById(_QR_OVL);
    if (!overlay) return;
    overlay.classList.add('open');
    var canonUrl = _getCanonicalUrl();
    var a = document.createElement('a'); a.href = canonUrl;
    var urlEl = document.getElementById('ktnQrUrl');
    if (urlEl) urlEl.textContent = a.host + a.pathname;
    if (!_qrInit && window.QRCode) {
      var el = document.getElementById('ktnQrCode');
      if (el) {
        new QRCode(el, { text: canonUrl, width: 200, height: 200,
          colorDark: '#231815', colorLight: '#ffffff' });
        _qrInit = true;
      }
    }
  }

  function closeQrModal() {
    var el = document.getElementById(_QR_OVL);
    if (el) el.classList.remove('open');
  }

  function copyQrUrl() {
    var btn = document.querySelector('#' + _QR_OVL + ' .p2-qr-modal__copy');
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(_getCanonicalUrl()).then(function () {
      if (btn) {
        btn.textContent = 'コピーしました！';
        setTimeout(function () { btn.textContent = 'URLをコピー'; }, 2000);
      }
    });
  }

  /* ── ウォッチャーモーダル（全ページ統一） ── */
  function _ensureWatcherOverlay() {
    if (document.getElementById(_W_OVL)) return;
    var d = document.createElement('div');
    d.id = _W_OVL;
    d.className = 'p2-watcher-overlay';
    d.setAttribute('onclick', 'if(event.target===this)KTN.cta.closeWatcherModal()');
    d.innerHTML =
      '<div class="ktn-modal p2-watcher-modal">' +
        '<button class="ktn-modal__close" onclick="KTN.cta.closeWatcherModal()">✕</button>' +
        '<div class="ktn-modal__inner">' +
          '<div class="p2-watcher-modal__head">' +
            '<svg viewBox="0 0 16 16" fill="none" width="14" height="14" id="ktnWatcherIcon"></svg>' +
            '<span class="p2-watcher-modal__title" id="ktnWatcherTitle"></span>' +
          '</div>' +
          '<div class="p2-watcher-list" id="ktnWatcherList"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d);
  }

  function openWatcherModal() {
    _ensureWatcherOverlay();
    var overlay = document.getElementById(_W_OVL);
    if (!overlay) return;
    var w = _getWidget();
    var isWatch = w && w.dataset.ctaAction === 'watch';
    var iconEl = document.getElementById('ktnWatcherIcon');
    if (iconEl) {
      iconEl.innerHTML = isWatch
        ? '<circle cx="8" cy="8" r="7" fill="#3a90e0"/><circle cx="8" cy="8" r="2.6" fill="#fff"/>'
        : '<path d="M8 13.2C7.6 12.9 1.5 9 1.5 5.5a3.1 3.1 0 0 1 6.5-.55 3.1 3.1 0 0 1 6.5.55C14.5 9 8.4 12.9 8 13.2z" fill="#3a90e0" stroke="#3a90e0" stroke-width=".6" stroke-linejoin="round"/>';
    }
    var numEl = document.querySelector('.ktn-cta-widget .p2aw-num, .p2-action-widget .p2aw-num');
    var count = numEl ? numEl.textContent : '';
    var ttlEl = document.getElementById('ktnWatcherTitle');
    if (ttlEl) {
      ttlEl.innerHTML =
        (isWatch ? 'ウォッチャー ' : '興味あり！ ') +
        '<span class="p2-watcher-modal__count">' + _esc(count) + '人</span> — ' +
        '<span class="ktn-sec-en">' + (isWatch ? 'Watchers' : 'Interest') + '</span>';
    }
    var data = window.KTN_CTA_WATCHERS || _W_DATA;
    var listEl = document.getElementById('ktnWatcherList');
    if (listEl) {
      listEl.innerHTML = data.map(function (u) {
        return '<div class="p2-watcher-item">' +
          '<a href="#" class="p2-watcher-item__avatar p2-watcher-item__avatar--user" style="background:' + u.color + '">' + _esc(u.name.charAt(0)) + '</a>' +
          '<div class="p2-watcher-item__info">' +
            '<a href="#" class="p2-watcher-item__name">' + _esc(u.name) + '</a>' +
            '<div class="p2-watcher-item__counts">' +
              '<span class="p2-watcher-item__count">' + SVG_W + u.watch    + '</span>' +
              '<span class="p2-watcher-item__count">' + SVG_C + u.checkin  + '</span>' +
              '<span class="p2-watcher-item__count">' + SVG_I + u.interest + '</span>' +
              (u.collection ? '<span class="p2-watcher-item__count">' + SVG_COLL + u.collection + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');
    }
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeWatcherModal() {
    var el = document.getElementById(_W_OVL);
    if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
  }

  /* ── CTAボタントグル初期化 ── */
  function initCtaButtons() {
    document.querySelectorAll('.ktn-cta-widget .ktn-btn[data-action], .p2-action-widget .ktn-btn[data-action]').forEach(function (btn) {
      if (btn.dataset.ctaInit) return;
      btn.removeAttribute('onclick');
      btn.dataset.ctaInit = '1';
      var action = btn.dataset.action || 'interest';
      btn.addEventListener('click', function () {
        KTN.action.handle(btn, action);
        btn.setAttribute('aria-pressed', btn.classList.contains('on').toString());
      });
    });
  }

  /* ── リードテキスト生成 ── */
  function _injectLead() {
    var w = _getWidget();
    if (!w) return;
    if (w.querySelector('.p2-action-widget__lead')) return;
    var name   = w.dataset.ctaName   || '';
    var type   = w.dataset.ctaType   || '';
    var action = w.dataset.ctaAction || 'interest';
    if (!name) return;
    var lead = document.createElement('div');
    lead.className = 'p2-action-widget__lead';
    if (action === 'watch') {
      lead.innerHTML = _esc(name) + 'をウォッチすると<br>'
        + '<a class="p2-action-widget__lead-link" href="kotennavi-p5.html">my展覧会カレンダー</a>で<br>最新情報を受取れる！';
    } else {
      var q = (type === 'exhibition' || type === 'work')
        ? '「' + _esc(name) + '」' : _esc(name);
      var isExh     = (type === 'exhibition');
      var linkLabel = isExh ? 'my展覧会カレンダー' : 'my興味あり！';
      var linkHref  = isExh ? 'kotennavi-p5.html' : 'kotennavi-p5-3.html';
      lead.innerHTML = q + '<br>興味あり！マークで<br>'
        + '<a class="p2-action-widget__lead-link" href="' + linkHref + '">' + linkLabel + '</a>に追加！';
    }
    var btnRow = w.querySelector('.p2-action-widget__btn-row');
    if (btnRow) w.insertBefore(lead, btnRow);
    var leadLink = lead.querySelector('.p2-action-widget__lead-link');
    if (leadLink) {
      leadLink.addEventListener('click', function (e) {
        if (window.ktnState.role === 'guest') {
          e.preventDefault();
          KTN.action.show(action);
        }
      });
    }
  }

  function init() {
    _injectLead();
    initCtaButtons();
  }

  return {
    openQrModal: openQrModal, closeQrModal: closeQrModal,
    copyQrUrl: copyQrUrl,
    openWatcherModal: openWatcherModal, closeWatcherModal: closeWatcherModal,
    init: init,
  };
}());

/* グローバルエイリアス（ページ固有コードから上書きしないこと） */
window.openQrModal       = KTN.cta.openQrModal;
window.closeQrModal      = KTN.cta.closeQrModal;
window.copyQrUrl         = KTN.cta.copyQrUrl;
window.openWatcherModal  = KTN.cta.openWatcherModal;
window.closeWatcherModal = KTN.cta.closeWatcherModal;

/* ══════════════════════════════════════════════════════
   KTN.action — Watch / Interest / Check-in 共通アクション
══════════════════════════════════════════════════════ */
/* 管理者はユーザーのロールを持たない（2026-11-16）：ウォッチ・興味あり！・チェックイン・購入の申込を押したら「管理者は使えません」と出して止める。
   true を返したら呼び出し側は何もしない */
/* 郵便番号から住所の一部（都道府県・市区町村・町名）を入れる（2026-11-16 ユーザー指示＝クリエイターは住所の入力に抵抗を感じる人が多いので、
   クリエイター機能の申込〔P11-2〕と基本情報〔P3-11〕では郵便番号だけを入れてもらい、番地・建物名は LIAISON+ の利用申請〔P11-4〕のときにお願いする）。
   KTN.bindZip(zip, pref, city, note)：郵便番号が7桁になったら引いて入れる（見つからなければ空にして note に一言）。
   デモの表（本番は郵便番号のデータ〔日本郵便の郵便番号データなど〕から引く） */
KTN.ZIP_DEMO = { '1500001': ['東京都', '渋谷区神宮前'], '1500002': ['東京都', '渋谷区渋谷'], '1000001': ['東京都', '千代田区千代田'], '1600022': ['東京都', '新宿区新宿'],
  '2310023': ['神奈川県', '横浜市中区山下町'], '4600008': ['愛知県', '名古屋市中区栄'], '5300001': ['大阪府', '大阪市北区梅田'], '6008216': ['京都府', '京都市下京区東塩小路町'],
  '8100001': ['福岡県', '福岡市中央区天神'], '0600001': ['北海道', '札幌市中央区北一条西'] };
KTN.zipLookup = function (zip) { var d = String(zip || '').replace(/\D/g, ''); return d.length === 7 ? (KTN.ZIP_DEMO[d] || null) : null; };
KTN.bindZip = function (zip, pref, city, note) {
  if (!zip) return;
  function run() {
    var d = zip.value.replace(/\D/g, ''), hit = KTN.zipLookup(d);
    if (pref) pref.value = hit ? hit[0] : ''; if (city) city.value = hit ? hit[1] : '';
    if (note) note.textContent = d.length < 7 ? '' : hit ? '' : 'この郵便番号の住所が見つかりませんでした。番号をお確かめください(デモでは 150-0001・100-0001・530-0001 などで試せます)。';
  }
  zip.addEventListener('input', run); run();
};

KTN.adminBlocked = function () {
  if (((window.ktnState || {}).role) !== 'admin') return false;
  if (KTN.toast) KTN.toast('管理者は使えません');
  return true;
};

KTN.action = (function () {

  var ACTION_LABELS = {
    watch:    { off: 'ウォッチする',        on: 'ウォッチ中 — 解除する', iconOff: 'ウォッチする',        iconOn: 'ウォッチ中 — 解除する', guest: 'ウォッチにはログインが必要です'  },
    interest: { off: '興味あり！に追加する', on: '興味あり！ — 解除する', iconOff: '興味あり！に追加する', iconOn: '興味あり！ — 解除する', guest: 'この機能にはログインが必要です' },
    checkin:  { off: '訪問済みにする',       on: '訪問済み — 解除する',   iconOff: '訪問済みにする',       iconOn: '訪問済み — 解除する',   guest: 'この機能にはログインが必要です' },
  };

  var ACTION_ICONS = {
    watch:    '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" fill="#fff" opacity=".9"/><circle cx="8" cy="8" r="2.6" fill="#3a90e0"/></svg>',
    interest: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 13.2C7.6 12.9 1.5 9 1.5 5.5a3.1 3.1 0 0 1 6.5-.55 3.1 3.1 0 0 1 6.5.55C14.5 9 8.4 12.9 8 13.2z" fill="#fff" stroke="#fff" stroke-width=".6"/></svg>',
    checkin:  '<svg viewBox="0 0 16 16" fill="none"><circle cx="10" cy="5" r="4" fill="#fff" opacity=".9"/><circle cx="5" cy="11" r="2.4" fill="#fff" opacity=".75"/></svg>',
    apply:    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    search:   '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>',
  };

  /* モーダル見出し・説明文（action 別）。未定義の action は DEFAULT_AUTH を使う */
  var DEFAULT_AUTH = {
    ttl: 'ログインが必要です',
    sub: 'ログインすると、ウォッチ・興味あり！・<br>チェックインが使えます。',
  };
  var ACTION_AUTH = {
    apply: {
      ttl: '購入申込にはログインが必要です',
      sub: 'ログインすると作品の購入申込や<br>出品者とのやり取りができるようになります',
    },
    claim: {
      ttl: 'ページの管理のお申込みにはログインが必要です',
      sub: 'ログイン(または無料のユーザー登録)のあと、<br>このページを引き継いだ申込フォームに進みます',
    },
    comment: {
      ttl: 'コメントの投稿にはログインが必要です',
      sub: 'ログインすると、作品へのコメントや<br>クリエイター・ギャラリーへのお問い合わせができるようになります',
    },
    apply: {   /* クリエイター機能・ギャラリー機能の申込（P11-2・P11-3・2026.12.27） */
      ttl: 'お申込みにはログインが必要です',
      sub: 'ログイン(または無料のユーザー登録)のあと、<br>申込のフォームに進みます',
    },
    tokusho: {   /* 特定商取引法に基づく開示の請求（P70-6・2026.12.21） */
      ttl: '開示の請求にはログインが必要です',
      sub: 'ログイン(または無料のユーザー登録)のあと、<br>開示を請求するフォームに進みます',
    },
    search: {
      ttl: 'この検索にはログインが必要です',
      sub: 'ログインすると作品・クリエイター・ギャラリーも<br>検索できるようになります',
    },
  };

  var ACTION_NAMES = { watch: 'watch', interest: 'interest!', checkin: 'check in' };

  /* CTA トグル時のトースト文言（action 別・全ページ共通）。固有名を含めない汎用文言で統一 */
  var ACTION_TOAST = {
    watch:    { on: 'ウォッチしました',            off: 'ウォッチを解除しました' },
    interest: { on: '「興味あり！」に追加しました', off: '「興味あり！」を取り消しました' },
    checkin:  { on: '訪問済みにしました',          off: '訪問済みを取り消しました' },
  };

  function handle(btn, action) {
    if (window.ktnState.role === 'guest') { show(action); return; }
    if (KTN.adminBlocked()) return;
    var isOn = btn.classList.toggle('on');
    var tn = Array.from(btn.childNodes).find(function (n) {
      return n.nodeType === 3 && n.textContent.trim();
    });
    if (tn && btn.dataset.off && btn.dataset.on) {
      tn.textContent = ' ' + (isOn ? btn.dataset.on : btn.dataset.off);
    }
    var tip = btn.querySelector('.tip');
    if (tip && ACTION_LABELS[action]) {
      var lbl = ACTION_LABELS[action];
      var isIcon = btn.classList.contains('ktn-icon-btn');
      tip.textContent = isOn ? (isIcon ? lbl.iconOn : lbl.on) : (isIcon ? lbl.iconOff : lbl.off);
    }
    if (KTN.toast && ACTION_TOAST[action]) {
      /* キャンペーンのクーポン（2026-10-12）：興味あり！に入れた直後に、渡せたときだけ完了の文に足す（渡せないときは何も足さない＝期待させない）。判定は pages.js KTN.CAMPAIGN.grant */
      var got = isOn && action === 'interest' && KTN.CAMPAIGN && KTN.CAMPAIGN.grant ? KTN.CAMPAIGN.grant('interest') : '';
      KTN.toast((isOn ? ACTION_TOAST[action].on : ACTION_TOAST[action].off) + (got ? '。' + got : ''));
    }
    btn.blur();
    btn.classList.add('is-just-clicked');
    btn.addEventListener('pointerleave', function handler() {
      btn.classList.remove('is-just-clicked');
      btn.removeEventListener('pointerleave', handler);
    });
  }

  function show(action) {
    var modal = document.getElementById('ktnAuthModal');
    if (!modal) return;
    /* ログイン後に押し直す操作を覚える（検索ゲートは呼び出し側が行き先を渡す／signup は操作ではないので対象外） */
    if (KTN._authPrepare && action !== 'search' && action !== 'claim' && action !== 'comment') {
      if (action === 'signup') KTN._authClear(); else KTN._authPrepare(action);
    }
    var icon = document.getElementById('ktnAuthIcon');
    if (icon) icon.innerHTML = ACTION_ICONS[action] || '';
    var cfg = ACTION_AUTH[action] || DEFAULT_AUTH;
    var ttlEl = document.getElementById('ktnAuthTtl');
    var subEl = document.getElementById('ktnAuthSub');
    if (ttlEl) ttlEl.innerHTML = cfg.ttl;
    if (subEl) subEl.innerHTML = cfg.sub;
    modal.classList.add('open');
  }

  function close(e) {
    if (e && e.target !== document.getElementById('ktnAuthModal')) return;
    var modal = document.getElementById('ktnAuthModal');
    if (modal) modal.classList.remove('open');
    if (KTN._authClear) KTN._authClear();
  }

  function _inject() {
    var el = document.createElement('div');
    el.className = 'ktn-auth-overlay';
    el.id = 'ktnAuthModal';
    el.setAttribute('onclick', 'KTN.action.close(event)');
    el.innerHTML =
      '<div class="ktn-auth-modal">'
      + '<div class="ktn-auth-top">'
      + '<button class="ktn-auth-close" onclick="KTN.action.close()">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      + '</button>'
      + '<div class="ktn-auth-icon" id="ktnAuthIcon"></div>'
      + '<div class="ktn-auth-ttl" id="ktnAuthTtl">ログインが必要です</div>'
      + '<div class="ktn-auth-sub" id="ktnAuthSub">ログインすると、ウォッチ・興味あり！・<br>チェックインが使えます。</div>'
      + '</div>'
      + '<div class="ktn-auth-body">'
      + '<div class="ktn-auth-btns">'
      + '<button class="ktn-auth-btn-primary" onclick="location.href=KTN.authUrl(\'kotennavi-p11.html\')">ログイン</button>'
      + '<div class="ktn-auth-divider">または</div>'
      + '<button class="ktn-auth-btn-secondary" onclick="location.href=KTN.authUrl(\'kotennavi-p11-1.html\')">新規ユーザー登録(無料)</button>'
      + '</div>'
      + '<div class="ktn-auth-note">ユーザー登録は無料です。<a href="#">利用規約</a>・<a href="#">プライバシーポリシー</a>に同意のうえご利用ください。</div>'
      + '</div>'
      + '</div>';
    document.body.appendChild(el);
  }

  document.addEventListener('DOMContentLoaded', function () {
    _inject();
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  });

  return { handle: handle, show: show, close: close };
}());

window.handleAction   = function (btn, action) { KTN.action.handle(btn, action); };
window.closeAuthModal = function (e)            { KTN.action.close(e); };

/* ══════════════════════════════════════════════════════
   ログイン必須の検索・一覧へ向かうリンクのゲスト制御（サイト共通）
   ゲストが使えるのは展覧会検索のみ（作品／クリエイター／ギャラリー検索・一覧はログイン必須）。
   同じ見た目のまま出したうえで、ゲストが押したら遷移させずログインモーダルを出す
   ＝「押すとログインを促す」動線。注記や非活性は付けない（何を探せるかを先に伝えるのが目的のため）。
   ロールはデモバーでリロードなしに切り替わるので、bind時ではなくクリック時に読む。

   2系統を1つのリスナーで扱う：
   ① 検索対象スイッチ `.p10-search__type`（P10系）＝**既定が制限**。ゲスト可のタブだけ
      HTML 側の data-guest="ok" で除外する（判定をURLに依存させない）。
   ② `data-guest="login"` を持つ任意のリンク＝**制限先への個別導線**。軸ページ（P10-4-2／P10-4-3）の
      チップ「◯◯のギャラリー」→ P10-7 のように、**ゲストにも見せる回遊ページから**ログイン必須ページへ
      張る箇所で使う。素通りさせると認証ウォールのページまで1ページ飛ばされ、戻るのに操作が要る。
      ここで止めればゲストは軸ページに留まったままログインを促され、閉じれば元の文脈に戻れる。 */
document.addEventListener('click', function (e) {
  var t = e.target;
  if (!t || !t.closest) return;
  var gated = t.closest('[data-guest="login"]');
  if (!gated) {
    var tab = t.closest('.p10-search__type');
    if (!tab || tab.dataset.guest === 'ok' || tab.classList.contains('is-active')) return;
  }
  if (window.ktnState.role !== 'guest') return;
  e.preventDefault();
  /* ログイン後はこのリンク先（行きたかった検索ページ）へ直接戻す */
  var link = gated || t.closest('.p10-search__type');
  var u = link && link.href ? new URL(link.href, location.href) : null;
  /* モーダルの文はリンクの data-guest-action で選ぶ（無ければ検索の文・2026-12-21＝P70-6 の開示の請求が検索の文になっていた） */
  var act = (gated && gated.dataset.guestAction) || 'search';
  if (KTN._authPrepare) KTN._authPrepare(act, u ? u.pathname.split('/').pop() + u.search + u.hash : null);
  KTN.action.show(act);
});

/* ── デモバー高さ同期：モバイルで折り返すと高さが変わるため --dh を実測更新 ── */
(function () {
  /* デモバーが無い（本番・デモバーを置かないページ）／非表示なら --dh を 0 にする。
     :root の既定値 34px のまま残すと、ヘッダー上に空白が1段できる（P11系で発覚・2026.09.26）。
     ＝本番でデモバーを外しても CSS 変数を手で 0 に直す必要はない。 */
  function syncDH() {
    var dbar = document.querySelector('.dbar');
    var h = dbar ? dbar.offsetHeight : 0;
    document.documentElement.style.setProperty('--dh', h + 'px');
  }
  function init() {
    syncDH();
    if (window.ResizeObserver) {
      var dbar = document.querySelector('.dbar');
      if (dbar) new ResizeObserver(syncDH).observe(dbar);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('resize', syncDH);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncDH);
  }
}());

/* サイト内の URL は、ドメインのあと（koten-navi.com/ の後ろ）だけで入れる（2026-11-12 ユーザー指示）。
   URL をまるごと貼ったときは、その場でドメインまでを外して「ドメインのあと」にそろえる。対象＝NID・URL の欄（.p90cm-nid）と [data-site-path] の欄。
   取り込み（capture）で先に直すので、欄ごとの検索の処理はそろえた値で動く */
KTN.sitePath = function (v) { return String(v || '').trim().replace(/^https?:\/\/(www\.)?koten-navi\.com\/?/i, '').replace(/^\/+/, ''); };
document.addEventListener('input', function (e) {
  var el = e.target; if (!el || !el.matches || !el.matches('input.p90cm-nid, input[data-site-path]')) return;
  if (/^\s*(https?:\/\/(www\.)?koten-navi\.com|\/)/i.test(el.value)) el.value = KTN.sitePath(el.value);
}, true);
