/* WP9.1 bounded interaction layer. WP8 facts remain unchanged.
   Classification adapter (2026-11-10, 本人決定で変更): walk は、出発地点から
   入口（確認済みの場合）または施設の代表点までの直線距離を、一般的な徒歩速度
   80m/分で割った「目安」で判定する。段差・傾斜・道路形状は考慮しない。
   入口も代表点も無い施設は未確認のまま。 */
let mapInstance = null;
const facilityMarkers = new Map();
/* 当たり判定専用の透明マーカー（A1-3）: facility → 見た目のピンの下に敷く
   透明な大きい円。refreshMapOverlays 等で見た目のピンと一緒に消す。 */
const facilityHitMarkers = new Map();
const markerBaseStyles = new Map();
/* ピンの判定の色と形（決定76、項目8b）: 判定A/B/Cは色だけに頼らず形でも区別する
   （A=丸／B=三角／C=四角。色は従来どおり維持し、形と色の二重符号化にする）。
   色を落としても（グレースケール）形だけで判定が読み分けられる。 */
const PIN_COLORS = { A: '#1f6d58', B: '#a76617', C: '#546ba1' };
const PIN_SHAPES = { A: 'circle', B: 'triangle', C: 'square' };
function pinKindForItems(items) { return items.some(x => x.e.kind === 'A') ? 'A' : items.some(x => x.e.kind === 'B') ? 'B' : 'C'; }
function pinIconHtml(kind, ent, selected) {
  const size = (ent ? 32 : 24) + (selected ? 8 : 0);
  return `<div class="pin-visual pin-visual-${ent ? 'ent' : 'fac'}${selected ? ' pin-selected' : ''}" style="width:${size}px;height:${size}px"><div class="pin-shape pin-shape-${PIN_SHAPES[kind]}" style="--pin-color:${PIN_COLORS[kind]}"></div></div>`;
}
function makePinIcon(kind, ent, selected) {
  const L = window.L;
  if (!L || typeof L.divIcon !== 'function') return null;
  const size = (ent ? 32 : 24) + (selected ? 8 : 0);
  return L.divIcon({ className: 'pin-div-icon', html: pinIconHtml(kind, ent, selected), iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
}
let guideTargets = [];
/* spotId → {sec, idx}: 結果リスト内での位置。ピンを押したとき、対象カードが
   初期表示（各セクション8件）の外にある場合に、そのセクションを広げてから
   ハイライトするために使う（Codexレビュー 2026-11-27 指摘への対応）。 */
let cardIndex = new Map();
const wp8Render = render;
const wp8Detail = renderDetail;
const wp8Filter = renderFilter;

/* 検索結果画面UX（決定16・17、2026-11-09）: 下部シート・状態保持・2種類ピン。
   sheetOpen はシートの開閉、state.resultsView は詳細から戻ったときの
   地図位置・一覧スクロール位置の保持に使う。 */
let sheetOpen = false;
let intentMenuOpen = false;
let suppressSheetClick = false;
/* 出発地点ポップアップ（2026-11-20 本人指示）: ホームで出発地点が未設定のまま
   用途を選ぶと、先に出発地点を決めるダイアログを出す。pendingIntent は
   ダイアログ表示中の用途ID。出発地点が決まった時点で結果画面へ進む。 */
let pendingIntent = null;
function proceedPendingIntent() { if (!pendingIntent) return false; const p = pendingIntent; pendingIntent = null; chooseIntent(p); return true; }
/* 決定83: 結果画面にいる間の出発地点の変更は、新しい検索として数える
   （仕様書 第2.2項）。用途選択へ進んだ場合は chooseIntent 側で数える
   ため、呼び出し側は proceedPendingIntent() が false のときだけ呼ぶ
   （二重計数の防止）。 */
function trackSearchAfterOriginChange() { if (state.screen === 'results') analyticsCall('trackSearch'); }
/* フィードバックの動き（2026-12-19）: 現在地の取得中だけ、状態表示にスピナーを付けて
   「動いていること」を伝える（取得中以外のメッセージには付けない）。 */
/* 現在地の許可を拒否済みの人向けの専用案内（2026-12-31、決定・文言は戦略側の確定版
   work/geo-denied-wording-final-20261231.md。ブラウザは拒否済みの場合に許可ダイアログを
   再表示できないため、許可し直す方法を見出し付きで案内する）。 */
const GEO_DENIED_HEADING = '位置情報が許可されていません';
const GEO_DENIED_MESSAGE = '現在地で探すには、ブラウザの設定でこのサイトの位置情報を許可にしてください。必要に応じてページを読み込み直してから、もう一度「現在地で探す」を押してください。エリアを選んで探すこともできます。';
function originMessageHtml(cls) {
  if (!state.originMessage) return '';
  if (state.originMessage === GEO_DENIED_MESSAGE) {
    return `<div class="origin-message origin-denied${cls ? ' ' + cls : ''}" role="status"><h3>${esc(GEO_DENIED_HEADING)}</h3><p>${esc(state.originMessage)}</p></div>`;
  }
  const spin = state.originMessage === '現在地を取得しています…' ? '<span class="spinner" aria-hidden="true"></span>' : '';
  return `<p class="origin-message${cls ? ' ' + cls : ''}" role="status">${spin}${esc(state.originMessage)}</p>`;
}
function renderOriginPrompt() {
  if (!pendingIntent) return '';
  const i = INTENTS[pendingIntent];
  /* 行き先は距離で絞らないため、「近い順」の表現を使わない（決定111） */
  const lead = pendingIntent === 'destination'
    ? `「${esc(i.label)}」の行き先は、距離では絞りません。出発地点は、現在地の都道府県と日帰り圏の目安を出すために使います。先に出発地点を決めてください。`
    : `「${esc(i.label)}」の場所は、出発地点から近い順に表示されます。先に出発地点を決めてください。`;
  return `<div class="origin-prompt-overlay"><div class="origin-prompt" role="dialog" aria-modal="true" aria-labelledby="originPromptTitle"><h2 id="originPromptTitle">出発地点を設定してください</h2><p>${lead}</p>${originMessageHtml('')}<div class="origin-prompt-actions"><button class="primary" data-action="geolocate">現在地を使う</button><button class="secondary" data-action="manualOrigin">場所を選ぶ</button><button class="secondary" data-action="originPromptCancel">キャンセル</button></div><p class="muted">位置情報はこの画面の中だけで使います。</p></div></div>`;
}
cycleQuickCondition = function (key) { const mode = state.filters[key] || 'off'; if (mode === 'must' && key !== 'walk' && !state.relaxed.has(key)) { state.relaxed.add(key); } else if (mode === 'must') { state.relaxed.delete(key); state.filters[key] = 'prefer'; if (key === 'price') state.priceMode = 'freePrefer'; } else if (mode === 'prefer') { state.filters[key] = 'off'; state.relaxed.delete(key); if (key === 'price') state.priceMode = 'includePaid'; } else { state.filters[key] = 'must'; if (key === 'price') state.priceMode = 'freeOnly'; } render(); };
const wpChooseIntent = chooseIntent;
chooseIntent = function (intent) { state.resultsView = null; sheetOpen = false; intentMenuOpen = false; saveLastIntent(intent); wpChooseIntent(intent); /* 決定83: 用途の選択を数える（仕様書 第2.2項。フックは包み側に置く） */ analyticsCall('trackSearch'); };
/* 料金チップの表示は、条件画面のラジオと同じ言葉（無料のみ／無料優先／有料も含む）で
   統一する（2026-11-28 シナリオテスト第1弾の指摘：結果のチップだけ「無料 必須」等と
   別表現で、同じ設定なのに画面ごとに言葉が違った）。 */
const PRICE_MODE_WORDS = { freeOnly: '無料のみ', freePrefer: '無料優先', includePaid: '有料も含む' };
function stripChips() {
  const quick = new Set(QUICK_CONDS[state.intent] || []);
  return Object.entries(state.filters).filter(([k, v]) => v !== 'off' && !quick.has(k)).map(([k, v]) => { const relaxed = state.relaxed.has(k); if (k === 'price') { const cur = PRICE_MODE_WORDS[state.priceMode] + (relaxed ? '（未確認も含む）' : ''); const tap = v === 'must' ? (relaxed ? 'タップで無料優先に変えます' : 'タップで、無料のみのまま、確認できていない場所も含めます') : 'タップで有料も含むに変えます'; return `<button class="chip ${relaxed ? 'relaxed' : ''}" data-action="chipCondition" data-key="price" aria-label="利用料金：${esc(cur)}。${esc(tap)}">利用料金 · ${esc(cur)}</button>`; } const cur = relaxed ? '未確認も含む' : v === 'must' ? '必須' : 'できれば'; const next = v === 'must' ? (k === 'walk' ? 'できれば' : relaxed ? 'できれば' : '未確認も含む') : '指定しない'; const label = `${CONDS[k].label}${k === 'walk' ? ` ${state.walkMinutes}分` : ''}`; return `<button class="chip ${relaxed ? 'relaxed' : ''}" data-action="chipCondition" data-key="${k}" aria-label="${esc(label)}：${cur}。タップで${next}に変更">${esc(label)} · ${cur}</button>`; }).join('');
}
let stripDownPos = null, stripDragMoved = false;
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('pointerdown', ev => { stripDownPos = (ev.target && ev.target.closest && ev.target.closest('.chips-strip')) ? { x: ev.clientX, y: ev.clientY } : null; }, { passive: true });
  document.addEventListener('pointerup', ev => { if (stripDownPos && (Math.abs(ev.clientX - stripDownPos.x) > 8 || Math.abs(ev.clientY - stripDownPos.y) > 8)) { stripDragMoved = true; if (typeof setTimeout === 'function') setTimeout(() => { stripDragMoved = false; }, 150); } stripDownPos = null; }, { passive: true });
  document.addEventListener('click', ev => { if (stripDragMoved && ev.target && ev.target.closest && ev.target.closest('.chips-strip')) { ev.stopPropagation(); ev.preventDefault(); stripDragMoved = false; } }, true);
  document.addEventListener('input', ev => { if (ev.target && ev.target.id === 'areaFilter') { const q = ev.target.value.trim(); const nq = areaFilterNorm(q); document.querySelectorAll('.area-list [data-action="areaPick"]').forEach(b => { b.style.display = (!nq || areaFilterNorm(b.dataset.search || '').includes(nq)) ? '' : 'none'; }); const noMatchEl = document.getElementById('areaNoMatch'); if (noMatchEl) { const anyVisible = [...document.querySelectorAll('.area-list [data-action="areaPick"]')].some(b => b.style.display !== 'none'); noMatchEl.hidden = !(q && !anyVisible); } /* 区分見出し（都道府県・地方）は、中のエリアが全て絞り込みで消えたら見出しごと隠す（見出しだけ残ると壊れて見えるため）。地方ジャンプも絞り込み中は隠す。都道府県の開閉（2026-12-07 本人指示）は、絞り込み中は一致のある都道府県だけを開き、絞り込みを消したら全て閉じた初期状態へ戻す。 */ document.querySelectorAll('.area-pref').forEach(g => { const any = [...g.querySelectorAll('[data-action="areaPick"]')].some(b => b.style.display !== 'none'); g.style.display = any ? '' : 'none'; const body = g.querySelector('.area-pref-body'); const toggle = g.querySelector('[data-action="prefToggle"]'); if (body && toggle) { const open = q ? any : false; body.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); } }); document.querySelectorAll('.area-region').forEach(g => { g.style.display = [...g.querySelectorAll('.area-pref')].some(p => p.style.display !== 'none') ? '' : 'none'; }); const jump = document.getElementById('regionJump'); if (jump) jump.style.display = q ? 'none' : ''; /* 決定83: エリア絞り込みのワードを数える（仕様書 第2.5項）。ヒット件数は絞り込みで残ったエリア数 */ try { const a = window.SugumiruAnalytics; if (a && a.noteWord) { const visible = [...document.querySelectorAll('.area-list [data-action="areaPick"]')].filter(b => b.style.display !== 'none').length; a.noteWord('area', ev.target.value, visible); } } catch (e) {} } });
}
function resultsScrollSig() {
  // スクロール位置の復元が「いつの結果一覧のものか」を判定する署名。目的・条件・徒歩・料金・
  // 出発地点・並び替えのどれかが変わったら別の一覧なので、古い位置は復元しない（2026-11-28
  // シナリオテスト第1弾の指摘：前の目的のスクロール位置が次の目的の一覧に残って見えた。
  // 並び替えは2026-12-03 レビュー指摘で追加：並びが変わると表示件数も先頭から見直すため、
  // 切り替え前のスクロール位置を復元し続けると別の並びの途中に取り残される）。
  const o = state.origin;
  return JSON.stringify({ i: state.intent, f: state.filters, w: state.walkMinutes, p: state.priceMode, r: [...state.relaxed].sort(), o: o ? [o.kind, o.lat, o.lon] : null, m: state.sortMode });
}
function originKey() {
  // 地図位置の復元が「いつの中心のものか」を判定するキー（resultsScrollSig の中心部分と同じ考え方）。
  // 中心が変わっていたら、古い中心側で保存した地図位置は復元しない。
  const o = state.origin;
  return o ? JSON.stringify([o.kind, o.lat, o.lon]) : null;
}
function attachSheet() {
  const body = document.getElementById('sheetBody');
  if (body) {
    if (state.resultsView && state.resultsView.scroll && state.resultsView.sig === resultsScrollSig()) body.scrollTop = state.resultsView.scroll;
    else if (state.screen === 'results') body.scrollTop = 0;
    /* 詳細から戻ったときの位置復元: 保存したスクロール位置そのものを復元する。
       以前は開いたカードの相対位置を基準に補正していたが、補正でカードが先頭に
       来てしまう事象がシナリオテスト第3弾（2026-11-29・所見5）で観察されたため、
       保存値の復元に一本化した。再描画直後は高さが確定していないことがあるので、
       次フレームと少し遅れてもう一度、同じ値を入れ直す。 */
    const rv = state.resultsView;
    if (rv && typeof rv.scroll === 'number' && rv.scroll > 0 && rv.sig === resultsScrollSig()) {
      const restore = () => { if (state.screen !== 'results') return; const b = document.getElementById('sheetBody'); if (b) b.scrollTop = rv.scroll; };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(restore);
      if (typeof setTimeout === 'function') setTimeout(restore, 400);
    }
    body.addEventListener('scroll', () => { if (state.screen === 'results') { state.resultsView = state.resultsView || { intent: state.intent }; state.resultsView.scroll = body.scrollTop; state.resultsView.sig = resultsScrollSig(); } }, { passive: true });
  }
  if (typeof document.querySelector !== 'function') return;
  const handle = document.querySelector('.sheet-handle'), sheet = document.getElementById('resultSheet'), stage = document.querySelector('.results-stage');
  if (!handle || !sheet || !stage || !handle.addEventListener) return;
  let startY = null, startVisible = 0, moved = false;
  /* UIUXスキル試行（2026-12-16、apple-design §5 速度の引き継ぎ・§6 勢いの投影）:
     ドラッグ中の高さ方向の速度を記録し、離した時の開閉判定は現在位置ではなく
     投影した到達位置で行う。速度が取れない場合は従来どおり現在位置で判定する。 */
  let lastY = null, lastT = 0, velH = null;
  const nowMs = () => (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  /* D-24（2026-12-27）: シートは height ではなく transform で駆動する。
     要素の高さは 88% に固定し、見えている高さ = 要素の高さ − translateY 量。
     現在の translateY 量は、stage の下端とシートの下端の差から取る
     （取れない環境では開閉状態から推定する）。 */
  const sheetVisibleNow = () => {
    const sheetH = sheet.getBoundingClientRect().height;
    const sr = sheet.getBoundingClientRect(), tr = stage.getBoundingClientRect();
    if (typeof sr.bottom === 'number' && typeof tr.bottom === 'number' && isFinite(sr.bottom) && isFinite(tr.bottom)) return sheetH - (sr.bottom - tr.bottom);
    return sheet.classList.contains('open') ? sheetH : 76;
  };
  /* 端を超えた分には抵抗を掛ける（ラバーバンド、D-24で同時採用） */
  const RUBBER = 0.35;
  const rubberClamp = (v, min, max) => v > max ? max + (v - max) * RUBBER : (v < min ? min + (v - min) * RUBBER : v);
  handle.addEventListener('pointerdown', ev => { startY = ev.clientY; startVisible = sheetVisibleNow(); moved = false; lastY = ev.clientY; lastT = nowMs(); velH = null; if (handle.setPointerCapture) { try { handle.setPointerCapture(ev.pointerId); } catch (e) {} } });
  handle.addEventListener('pointermove', ev => {
    if (startY === null) return;
    const now = nowMs();
    if (lastY !== null && now > lastT) { const v = (lastY - ev.clientY) / (now - lastT); velH = velH === null ? v : (v * 0.6 + velH * 0.4); }
    lastY = ev.clientY; lastT = now;
    const dy = startY - ev.clientY;
    if (Math.abs(dy) > 4) moved = true;
    if (!moved) return;
    const sheetH = sheet.getBoundingClientRect().height;
    const visible = rubberClamp(startVisible + dy, 76, sheetH);
    sheet.classList.add('dragging');
    sheet.style.transform = 'translateY(' + (sheetH - visible) + 'px)';
  });
  const finish = () => {
    if (startY === null) return;
    startY = null;
    sheet.classList.remove('dragging');
    if (!moved) return;
    suppressSheetClick = true;
    setTimeout(() => { suppressSheetClick = false; }, 50);
    const stageH = stage.getBoundingClientRect().height;
    const sheetH = sheet.getBoundingClientRect().height;
    const curVisible = sheetVisibleNow();
    /* 投影（apple-design §6）: 到達位置 = 現在位置 + 速度 × 0.998 / (1 − 0.998)。
       velH は高さ方向の速度（px/ms、上向き＝開く向きが正）。ほぼ静止なら現在位置で判定する。 */
    const hasVel = velH !== null && Math.abs(velH) > 0.05;
    const projected = hasVel ? Math.max(76, Math.min(sheetH, curVisible + velH * (0.998 / (1 - 0.998)))) : curVisible;
    sheetOpen = projected > stageH * 0.55;
    sheet.style.transform = '';
    sheet.classList.toggle('open', sheetOpen);
    handle.setAttribute('aria-expanded', String(sheetOpen));
    const label = handle.querySelector('.sheet-toggle'); if (label) label.textContent = sheetOpen ? '閉じる' : '一覧を広げる';
  };
  handle.addEventListener('pointerup', finish);
  handle.addEventListener('pointercancel', finish);
}

let resultsResizePinned = false;
function pinResultsScroll() {
  window.scrollTo(0, 0);
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { if (state.screen === 'results') window.scrollTo(0, 0); });
  if (typeof setTimeout === 'function') setTimeout(() => { if (state.screen === 'results') window.scrollTo(0, 0); }, 350);
  if (!resultsResizePinned && typeof window.addEventListener === 'function') { resultsResizePinned = true; window.addEventListener('resize', () => { if (state.screen === 'results') window.scrollTo(0, 0); }, { passive: true }); }
}
function entrance(spot) { return FACILITY_ENTRANCES[spot.facility] || null; }
function originLabel() { return state.origin ? state.origin.label : '中心は未設定'; }
function haversine(a, b) {
  const rad = x => x * Math.PI / 180, dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
/* A7-3（未収録エリアの正直な表示、決定97文言、2026-12-25）ここから */
const UNCOVERED_THRESHOLD_M = 3000;
function nearestAreas(limit) {
  if (!state.origin || typeof AREA_ANCHORS === 'undefined') return [];
  return Object.entries(AREA_ANCHORS).map(([name, at]) => ({ name, distM: haversine(state.origin, at) })).sort((x, y) => x.distM - y.distM).slice(0, limit || 3);
}
function areaDistanceLabel(distM) { const km = distM / 1000; return km < 10 ? `約${km.toFixed(1)}km` : `約${Math.round(km)}km`; }
function uncoveredZeroHtml() {
  const near = nearestAreas(3);
  if (!near.length || near[0].distM <= UNCOVERED_THRESHOLD_M) return '';
  /* 誤発動防止（Codex関門第1回の中指摘、2026-12-25）：アンカー中心から遠くても、
     半径3km以内に収録スポットが1件でもあれば「未収録」とは言わない。 */
  const anyNearSpot = SPOTS.some(sp => { const wp = walkPoint(sp); return wp && haversine(state.origin, wp.at) <= UNCOVERED_THRESHOLD_M; });
  if (anyNearSpot) return '';
  const btns = near.map(x => `<button class="option" data-action="areaPick" data-key="${esc(x.name)}">${esc(x.name)}エリア（${areaDistanceLabel(x.distM)}） →</button>`).join('');
  return `<section class="zero uncovered" role="status"><h2>この周辺はまだ収録していません</h2><p>公式情報で確認できた場所だけを掲載しています。最寄りの収録エリアから探せます。</p><div class="options">${btns}</div></section>`;
}
/* エリア絞り込みの表記ゆれ吸収（N5-2、群1）：空白除去＋カタカナ→ひらがな化して比べる */
function areaFilterNorm(v) { return String(v || '').replace(/[\s　]/g, '').replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60)); }
/* A7-3 ここまで */
/* 徒歩判定と距離表示の基点: 入口が確認済みなら入口、なければ施設の代表点。
   代表点は「施設の場所」であって入口ではないので、表示では言い分ける。
   道順の目的地には使わない（従来どおり入口座標か施設名検索）。 */
function walkPoint(spot) {
  const at = entrance(spot);
  if (at) return { at, entrance: true };
  if (typeof FACILITY_POINTS !== 'undefined' && FACILITY_POINTS[spot.facility]) return { at: FACILITY_POINTS[spot.facility], entrance: false };
  return null;
}
function walkEstimateMin(spot) {
  if (!state.origin) return null;
  const wp = walkPoint(spot);
  if (!wp) return null;
  return haversine(state.origin, wp.at) / 80;
}
const wpCondValue = condValue;
condValue = function (spot, key) {
  if (key !== 'walk') return wpCondValue(spot, key);
  /* おでかけ探索 第1段（決定111、2026-12-31）: 行き先は徒歩条件の対象から
     外す。INTENTS の定義（決定15）は work/test-destination.js の契約として
     残し、実働層のここで無効化する（仕様記録
     work/destination-explore-stage1-spec-20261231.md）。 */
  if (state.intent === 'destination') return 'yes';
  const est = walkEstimateMin(spot);
  if (est === null) return 'unknown';
  return est <= state.walkMinutes ? 'yes' : 'no';
};
function distanceLabel(spot) {
  const wp = walkPoint(spot);
  if (!wp) return '施設の場所：未確認';
  if (!state.origin) return '中心が未設定のため、距離は未確認';
  const d = haversine(state.origin, wp.at);
  const body = `直線約${Math.round(d / 10) * 10}m（徒歩約${Math.max(1, Math.round(d / 80))}分の目安`;
  return wp.entrance ? `施設入口まで${body}）` : `施設の場所まで${body}）`;
}
/* 日帰り圏の目安（おでかけ探索 第1段、決定111）: 行き先の距離は括りで出す。
   括りの境界 30km／80km は仮置き（本人の確定判断はまだ。仕様記録
   work/destination-explore-stage1-spec-20261231.md）。直線距離で判定する。 */
const DAY_TRIP_BOUNDS_KM = [30, 80];
function dayTripLabel(spot) {
  const wp = walkPoint(spot);
  if (!wp) return '施設の場所：未確認';
  if (!state.origin) return '中心が未設定のため、日帰り圏の目安は未確認';
  const km = haversine(state.origin, wp.at) / 1000;
  if (km < DAY_TRIP_BOUNDS_KM[0]) return `日帰り圏の目安：約${DAY_TRIP_BOUNDS_KM[0]}km圏内`;
  if (km < DAY_TRIP_BOUNDS_KM[1]) return `日帰り圏の目安：約${DAY_TRIP_BOUNDS_KM[1]}km圏内`;
  return `日帰り圏の目安：${DAY_TRIP_BOUNDS_KM[1]}kmより遠く`;
}
/* 行き先の並び（第1段）: 分類の定義順→名前順。距離は使わない。 */
const DEST_CATEGORY_ORDER = Object.keys(DEST_CATEGORY_LABELS);
function destCategoryIndex(spot) {
  const i = DEST_CATEGORY_ORDER.indexOf(spot.facts && spot.facts.destination_category);
  return i < 0 ? DEST_CATEGORY_ORDER.length : i;
}
function destCompare(p, q) {
  return (destCategoryIndex(p.s) - destCategoryIndex(q.s)) || String(p.s.name).localeCompare(String(q.s.name), 'ja');
}
/* 「いま使える」判定（2026-11-27 UI改善セット）: 公式確認済みの営業時間が
   「9:00–17:00」のような単一の時間帯として読み取れる場合だけ、現在時刻と比べて
   営業中かどうかを返す。読み取れない・未確認の場合は null（バッジを付けない。
   付けないこと自体が「分からないことを断定しない」設計）。曜日別の閉館日などは
   単一時間帯の形をしていないため、この判定には入らない。 */
function openNow(spot, now) {
  const h = String(spot.hours ?? '').trim();
  if (h === '24時間' || h === '24時間営業') return true;
  const m = h.match(/^(\d{1,2}):(\d{2})\s*[–—\-〜~～]\s*(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  // 時刻としてあり得ない値（分が60以上、開始が24時台、終了が24:00超）は
  // 「読み取れない」として null を返す（Codexレビュー 2026-11-27 指摘）。
  if (Number(m[2]) > 59 || Number(m[4]) > 59) return null;
  if (Number(m[1]) > 23) return null;
  if (Number(m[3]) > 24 || (Number(m[3]) === 24 && Number(m[4]) !== 0)) return null;
  const open = Number(m[1]) * 60 + Number(m[2]);
  let close = Number(m[3]) * 60 + Number(m[4]);
  const t = (now || new Date());
  let cur = t.getHours() * 60 + t.getMinutes();
  if (close <= open) { close += 1440; if (cur < open) cur += 1440; }
  return cur >= open && cur < close;
}
/* 緩めた初期状態（利用者が「必須」を1つも付けていない状態）かどうか。
   この状態では候補が全国分に膨らむため、近い順の上限表示を併用する
   （2026-12-19 本人決定＋試算 sugumiru-default-filter-sim-20261219）。 */
function isLooseState() {
  return !Object.values(state.filters || {}).some(m => m === 'must');
}
/* 上限件数は既存の表示仕様（もっと見るの拡大単位 SECTION_CAP=100）と
   そろえた100件。A（条件に一致）とB（未確認の候補）の合計で数える。 */
const LOOSE_CAP = 100;
function candidateView() {
  const list = SPOTS.filter(supportsIntent).map(s => ({s, e: evaluate(s)})).filter(x => x.e.kind !== 'D');
  state._looseHidden = 0;
  if (!isLooseState() || list.length <= LOOSE_CAP) return list;
  if (state.intent === 'destination') {
    /* 行き先は上限で切るときも距離ではなく分類→名前順で切る（決定111） */
    state._looseHidden = list.length - LOOSE_CAP;
    return [...list].sort(destCompare).slice(0, LOOSE_CAP);
  }
  const dec = list.map(x => ({ x, d: sortDistance(x.s) }));
  dec.sort((p, q) => ((p.d === null ? Infinity : p.d) - (q.d === null ? Infinity : q.d)));
  state._looseHidden = list.length - LOOSE_CAP;
  return dec.slice(0, LOOSE_CAP).map(y => y.x);
}
/* 並び順：必須の該当数が多い順 → 出発地点から近い順（2026-11-08 本人指示）。
   並び替えの距離はこの sortPoint のまま。表示用の距離は distanceLabel が担当し、
   入口が無い施設は代表点を「施設の場所まで」と明記して出す（2026-11-10）。 */
/* 施設写真（Wikimedia Commons の自由ライセンス画像のみ。無い施設・読み込み失敗時は表示しない） */
function facilityPhoto(spot) { return (typeof FACILITY_PHOTOS !== 'undefined' && FACILITY_PHOTOS[spot.facility]) || null; }
function photoUrl(p, width) { return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(p.file)}?width=${width}`; }
function photoCredit(p) { return [p.credit, p.license].filter(Boolean).join(' / ') + ' · Wikimedia Commons'; }
function cardPhotoHtml(spot) { const p = facilityPhoto(spot); if (!p) return ''; return `<div class="card-photo"><img src="${photoUrl(p, 300)}" alt="${esc(spot.facility)}の写真" loading="lazy" onerror="this.closest('.card-photo').style.display='none'"><span class="photo-credit">${esc(photoCredit(p))}</span></div>`; }
function detailPhotoHtml(spot) { const p = facilityPhoto(spot); if (!p) return ''; return `<figure class="spot-photo"><img src="${photoUrl(p, 1000)}" alt="${esc(spot.facility)}の写真" loading="lazy" onerror="this.closest('.spot-photo').style.display='none'"><figcaption>写真：${esc(photoCredit(p))}</figcaption></figure>`; }
/* スポット概要（2026-11-27 本人決定・敬語指定）: 確認済み（true / FREE 等）の事実からのみ
   表示時に組み立てる。文章は保存しないので、事実が更新されれば概要も自動で追随する。
   未確認・否定済みの項目には触れない（「ありません」とも書かない）。 */
function spotSummaryText(spot) {
  const f = spot.facts || {};
  const T = k => f[k] === true;
  const isDest = typeof isDestCategory === 'function' ? isDestCategory(f.destination_category) : !!f.destination_category;
  const joinNouns = list => list.length <= 1 ? (list[0] || '') : list.slice(0, -1).join('・') + 'と' + list[list.length - 1];
  const floorStr = String(spot.floor ?? '');
  let floorPhrase = '', floorToken = '';
  const fm = floorStr.match(/^(\d+)F$/), bm = floorStr.match(/^B(\d+)F$/);
  if (fm) { floorPhrase = `の${fm[1]}階`; floorToken = fm[0]; }
  else if (bm) { floorPhrase = `の地下${bm[1]}階`; floorToken = bm[0]; }
  let name = String(spot.name ?? '');
  if (floorToken && name.startsWith(floorToken)) {
    const stripped = name.slice(floorToken.length).replace(/^[\s　]+/, '');
    if (stripped) name = stripped; else floorPhrase = '';
  }
  const facility = String(spot.facility ?? '');
  let s1;
  if (facility && name && name !== facility && !name.startsWith(facility)) s1 = `${facility}${floorPhrase}にある${name}です。`;
  else if (facility && name.startsWith(facility)) s1 = `${name}です。`;
  else if (facility) s1 = `${facility}${floorPhrase}にあるスポットです。`;
  else s1 = `${name}です。`;
  // 料金の正本は fee_type（app.js の feeCondValue と同じ規則に統一、2026-11-28 v60）。
  // 以前は呼び出し側の引数で price 優先／fee_type 優先が切り替わり、条件チップと
  // 要約文で料金の言い方が食い違う場合があった。
  const priceSentence = () => {
    const v = (f.fee_type && f.fee_type !== 'UNKNOWN') ? f.fee_type : f.price;
    if (v === 'FREE') return '利用は無料です。';
    if (v === 'PAID') return '利用は有料です。';
    if (v === 'PURCHASE_REQUIRED') return '利用には購入が必要です。';
    if (v === 'CONDITIONAL_FREE') return '条件付きで無料です。';
    if (f.purchase_required === true) return '利用には購入が必要です。';
    return '';
  };
  const accessSentence = () => {
    let s = '';
    if (T('elevator_present') && T('step_free')) s = 'エレベーターがあり、段差のない経路で到達できます。';
    else if (T('elevator_present')) s = 'エレベーターがあります。';
    else if (T('step_free')) s = '段差のない経路で到達できます。';
    if (T('stroller_ok') && !isDest) s += 'ベビーカーをたたまずに入れます。';
    return s;
  };
  const body = [];
  let price = '';
  if (isDest) {
    // 行き先スポット（決定14）: 確認済みの子連れ設備だけを文にする。
    // 子連れ設備7項目のうち文章化する分はここで扱う（stroller_ok は
    // アクセス文ではなく行き先分岐の文にする。Codex関門レビュー
    // 2026-12-11 の中指摘：概要文での扱い漏れ）。
    const items = [];
    if (T('nursing_room')) items.push('授乳室');
    if (T('diaper_table')) items.push('おむつ替え台');
    if (T('kids_toilet')) items.push('キッズトイレ');
    if (T('rest_area')) items.push('休憩所');
    body.push(items.length ? `${joinNouns(items)}が利用できます。` : '子連れ向けの行き先です。');
    if (T('stroller_rental')) body.push('ベビーカーのレンタルができます。');
    if (T('stroller_ok')) body.push('ベビーカーをたたまずに入れます。');
    price = priceSentence();
  } else if (T('luggage_storage')) {
    const st = f.storage_type;
    body.push(st === 'LOCKER' ? 'コインロッカーが利用できます。'
      : st === 'STAFFED' ? '有人預かりが利用できます。'
      : st === 'BOTH' ? 'コインロッカーと有人預かりが利用できます。'
      : '荷物預かりが利用できます。');
    if (T('suitcase_ok')) body.push('スーツケースも預けられます。');
    if (T('ic_payment')) body.push('ICカードで支払いができます。');
    price = priceSentence();
  } else if (T('workspace')) {
    const usable = [];
    if (T('wifi_available')) usable.push('Wi-Fi');
    if (T('power_available')) usable.push('電源');
    if (usable.length) body.push(`${joinNouns(usable)}が利用できます。`);
    const canDo = [];
    if (T('calls_allowed')) canDo.push('通話やWeb会議');
    if (T('food_allowed')) canDo.push('飲食');
    if (canDo.length) body.push(`${canDo.join('、')}も可能です。`);
    if (!usable.length && !canDo.length) body.push('作業スペースが利用できます。');
    price = priceSentence();
  } else if (T('nursing_room') || T('diaper_table')) {
    const items = [];
    if (T('nursing_room')) items.push('授乳室');
    if (T('diaper_table')) items.push('おむつ替え台');
    if (T('accessible_toilet')) items.push('多目的トイレ');
    if (T('kids_space')) items.push('キッズスペース');
    body.push(`${joinNouns(items)}が利用できます。`);
    if (T('male_accessible')) body.push('男性も利用できます。');
    price = priceSentence();
  } else if (T('kids_space')) {
    body.push('キッズスペースが利用できます。');
    const extras = [];
    if (T('nursing_room')) extras.push('授乳室');
    if (T('diaper_table')) extras.push('おむつ替え台');
    if (extras.length) body.push(`${joinNouns(extras)}も利用できます。`);
    price = priceSentence();
  } else if (T('toilet')) {
    const base = T('accessible_toilet') ? '多目的トイレ' : 'トイレ';
    const extras = [];
    if (T('diaper_table')) extras.push('おむつ替え台');
    if (T('nursing_room')) extras.push('授乳室');
    if (T('kids_space')) extras.push('キッズスペース');
    body.push(extras.length ? `${base}と${joinNouns(extras)}が利用できます。` : `${base}が利用できます。`);
    if (T('male_accessible') && T('diaper_table')) body.push('男性も利用できます。');
    price = priceSentence();
  } else if (T('seating')) {
    if (T('eating_allowed') && T('outside_food_allowed')) body.push('座席があり、飲食や飲食物の持ち込みができます。');
    else if (T('eating_allowed')) body.push('座席があり、飲食ができます。');
    else if (T('outside_food_allowed')) body.push('座席があり、飲食物の持ち込みができます。');
    else body.push('座席があり、休憩に利用できます。');
    // 購入が必要（確認済み）のスポットでは「無料で座れます」を出さない（両立データが実在するため、強い利用条件を優先する）
    price = T('purchase_required') ? '利用には購入が必要です。' : T('free_seating') ? '無料で座れます。' : priceSentence();
  } else {
    price = priceSentence();
  }
  return [s1, ...body, accessSentence(), price].filter(Boolean).join('');
}
function detailSummaryHtml(spot) { const t = spotSummaryText(spot); return t ? `<p class="spot-summary">${esc(t)}</p>` : ''; }
function sortPoint(spot) {
  const at = entrance(spot);
  if (at) return at;
  if (typeof FACILITY_POINTS !== 'undefined' && FACILITY_POINTS[spot.facility]) return FACILITY_POINTS[spot.facility];
  if (typeof AREA_ANCHORS !== 'undefined' && AREA_ANCHORS[spot.area]) return AREA_ANCHORS[spot.area];
  return null;
}
function floorPenaltyM(spot) {
  // 階数差を並び替え専用の換算距離にする（1階との差 × 約4m）。同じ施設の中では下の階が上に来る。
  // 階が複数ある表記（「1F・3F」など）は地上に一番近い階で数える。未確認はペナルティなし。
  const floors = [];
  const re = /B(\d+)F|(\d+)F/g;
  let m;
  while ((m = re.exec(String(spot.floor || ''))) !== null) floors.push(m[1] ? -Number(m[1]) : Number(m[2]));
  if (!floors.length) return 0;
  return Math.min(...floors.map(f => Math.abs(f - 1))) * 4;
}
function sortDistance(spot) {
  if (!state.origin) return null;
  const p = sortPoint(spot);
  return p ? haversine(state.origin, p) + floorPenaltyM(spot) : null;
}
function mustYesCount(spot) {
  let n = 0;
  for (const [key, mode] of Object.entries(state.filters)) {
    if (mode === 'must' && condValue(spot, key) === 'yes') n++;
  }
  return n;
}
function preferYesCount(spot) {
  let n = 0;
  for (const [key, mode] of Object.entries(state.filters)) {
    if (mode === 'prefer' && condValue(spot, key) === 'yes') n++;
  }
  return n;
}
/* 並び替え（UIチェックリスト 2-3、決定48パッケージ2）: 既定は「おすすめ順」
   （従来の並び）。「近い順」は区分の中で距離だけを見る。選択は端末内
   （localStorage）にだけ保存し、次に開いたときも前回の並びを維持する
   （2026-12-03 本人決定。当初は保存しない形で実装し、同日の決定で変更）。 */
function loadSortMode(){ try{ const v=localStorage.getItem('yasumiru.sortMode'); return v==='distance'||v==='recommended' ? v : 'recommended'; }catch(e){ return 'recommended'; } }
function saveSortMode(){ try{ localStorage.setItem('yasumiru.sortMode', state.sortMode); }catch(e){} }
if (!state.sortMode) state.sortMode = loadSortMode();
function sortCandidates(list, mustDiscount) {
  /* おでかけ探索 第1段（決定111）: 行き先の並びは分類の定義順→名前順。
     距離と並び替えスイッチは使わない。 */
  if (state.intent === 'destination') return [...list].sort(destCompare);
  // 2026-11-16 本人指示: 「できれば」に該当する候補を上位に表示する。ただし遠方の候補が近くの候補を
  // 追い越さないよう、一致1件あたり250m分の距離割引として並び替え専用の距離にだけ反映する（2026-11-08の並び順指示と両立させる）。
  // 2026-11-28 追加（シナリオテストの指摘）: 「条件に一致」以外の候補セクションでは、必須の該当数だけで
  // 並べると数km先の場所が近くの場所より上に来てしまうため、必須の該当数も1件あたり250mの距離割引に
  // 換算して距離優先で並べる。一致セクション（A）の並び順は従来どおり（必須の該当数が多い順→近い順）。
  if (state.sortMode === 'distance') {
    const dec = list.map(x => ({ x, m: mustYesCount(x.s), d: sortDistance(x.s) }));
    dec.sort((p, q) => ((p.d === null ? Infinity : p.d) - (q.d === null ? Infinity : q.d)) || (q.m - p.m));
    return dec.map(y => y.x);
  }
  const decorated = list.map(x => { const d = sortDistance(x.s); return {x, m: mustYesCount(x.s), d: d === null ? null : Math.max(0, d - 250 * preferYesCount(x.s) - (mustDiscount ? 250 * mustYesCount(x.s) : 0))}; });
  if (mustDiscount) decorated.sort((p, q) => ((p.d === null ? Infinity : p.d) - (q.d === null ? Infinity : q.d)) || (q.m - p.m));
  else decorated.sort((p, q) => (q.m - p.m) || ((p.d === null ? Infinity : p.d) - (q.d === null ? Infinity : q.d)));
  return decorated.map(y => y.x);
}
function loadHiddenIntents(){ try{ const v=JSON.parse(localStorage.getItem('yasumiru.hiddenIntents')||localStorage.getItem('cocomiru.hiddenIntents')||'[]'); return new Set(Array.isArray(v)?v.filter(x=>INTENTS[x]):[]); }catch(e){ return new Set(); } }
function saveHiddenIntents(){ try{ localStorage.setItem('yasumiru.hiddenIntents', JSON.stringify([...state.hiddenIntents])); }catch(e){} }
/* 前回の中心の記憶（UIチェックリスト 6-2、決定48パッケージ1）: 出発地点を
   端末内（localStorage）にだけ保存し、再訪時は前回の中心から始められるように
   する。保存するのは種類・座標・表示名と取得時刻だけで、位置情報を端末外へは
   出さない。GPSの中心は、再訪時にそのまま「現在地」とは名乗らず「前回の現在地」
   と出す（古い位置をいまの位置と誤認させないため）。
   再訪時のGPS自動更新（2027-01-02 本人の実地報告を受けて追加）: 前回の中心が
   GPSだった場合は、開いた直後に新しい位置の取得を試みる。許可済みなら黙って
   最新の現在地へ差し替え、未決定なら取得試行でブラウザの許可カードが出る。
   拒否済みの場合はブラウザ仕様で再表示できないため、開いた直後は何もせず、
   案内は現在地ボタン側の専用文（項目27）に任せる。取得できるまでは「前回の
   現在地」のまま使う。 */
function saveOrigin(){ try{ if (state.origin) localStorage.setItem('yasumiru.origin', JSON.stringify({ kind: state.origin.kind, name: state.origin.name || null, lat: state.origin.lat, lon: state.origin.lon, label: state.origin.label, selectedAt: state.origin.selectedAt || null })); }catch(e){} }
function loadSavedOrigin(){ try{ const v=JSON.parse(localStorage.getItem('yasumiru.origin')||'null'); if (!v || !['gps','preset','area','map_tap','facility'].includes(v.kind) || !Number.isFinite(v.lat) || !Number.isFinite(v.lon) || typeof v.label!=='string') return null; return { kind: v.kind, name: v.name || null, lat: v.lat, lon: v.lon, label: v.kind==='gps' ? '前回の現在地' : v.label, restored: true, selectedAt: typeof v.selectedAt==='string' ? v.selectedAt : null }; }catch(e){ return null; } }
/* 最近使ったエリア（UIチェックリスト 6-3、決定48パッケージ1）: エリア選択の
   履歴を端末内にだけ残し、エリア一覧の上部に出す（最大5件・新しい順）。 */
function loadRecentAreas(){ try{ const v=JSON.parse(localStorage.getItem('yasumiru.recentAreas')||'[]'); return Array.isArray(v)?v.filter(a=>typeof a==='string'):[]; }catch(e){ return []; } }
function recordRecentArea(area){ try{ const list=[area,...loadRecentAreas().filter(a=>a!==area)].slice(0,5); localStorage.setItem('yasumiru.recentAreas', JSON.stringify(list)); }catch(e){} }
state.hiddenIntents = loadHiddenIntents();
function renderSettings(){
  const visibleCount = Object.keys(INTENTS).filter(id=>!state.hiddenIntents.has(id)).length;
  return `${renderHeader('表示する用途')}<section><p class="muted">ホームに表示する用途を選べます。設定はこの端末の中に保存されます。</p>${Object.entries(INTENTS).map(([id,i])=>{ const on=!state.hiddenIntents.has(id); const lastOne=on&&visibleCount===1; return `<div class="setting-row"><span>${i.icon} ${esc(i.label)}</span><button class="secondary" data-action="toggleIntent" data-id="${id}"${lastOne?' disabled':''}>${on?'表示中':'非表示'}</button></div>`; }).join('')}</section>`;
}
function renderHome() {
  return `${renderHeader('今、何したい？', false, true)}<section class="tagline"><p class="catch">"したい"時に"使える"場所が"すぐ"見つかる。</p><p class="sub">行政データと公式サイトで確認した情報だけなので、『行ってみたら使えなかった』を減らせます。</p><p class="scale">${new Set(SPOTS.map(s => s.area)).size}エリア・全${SPOTS.length}件のスポットを掲載しています。</p></section>${originMessageHtml('pad')}<section class="intent-grid">${homeIntentEntries().map(([id, i]) => `<button class="intent" data-action="intent" data-id="${id}"><span class="ic ic-${id}" aria-hidden="true">${i.icon}</span><strong>${i.label}</strong><small>${i.sub}</small></button>`).join('')}</section><p class="footnote">用途を選ぶと、初回だけ場所を選ぶ画面が出ます。次回からは、前回の場所でそのまま探せます。</p><figure class="home-sample"><img src="results-sample.webp" alt="検索結果の画面の例：みなとみらいで「授乳したい」を探し、条件に一致した場所がカードで並んでいる" width="880" height="1500" loading="lazy"><figcaption>実際の検索結果の画面です（みなとみらいで授乳室を探した例）</figcaption></figure>${facilitySearchHtml()}<div class="home-tools"><button class="secondary" data-action="member">マイページ・会員</button><button class="secondary" data-action="settings">表示する用途を設定</button><a class="secondary" href="./intro.html">スグミルの紹介</a><a class="secondary" href="https://forms.gle/Zu81eGnTPPFAHziM7" target="_blank" rel="noopener">要望・誤情報の報告</a></div><details class="privacy"><summary>このサイトについて</summary><h3 class="about-h-l">スグミルについて</h3><p>スグミルは、公式情報で確認した『今、使える場所』を外出先で探せる、誤情報に惑わされにくいサイトです。</p><h4 class="about-h-m">公式情報で確認したものだけ掲載</h4><p>掲載している情報は、行政の公開データと施設の公式サイトで確認したものだけです。確認できていない情報は載せていません。そのぶん載っていない場所もありますが、『行ってみたら使えなかった』を減らすための方針です。</p><p>公式情報をもとに作成しています。最新の営業状況は現地でご確認ください。</p><h4 class="about-h-m">AIアシスタント向けの公開</h4><p>スグミルの掲載情報は、AIアシスタントにも読みやすい形で整備して公開しています。</p><h3 class="about-h-l">データの送信と端末への保存</h3><h4 class="about-h-m">位置情報と地図の表示</h4><p>位置情報は、お使いの端末の中だけで距離の計算に使い、外部へ送ることはありません。</p><p>地図の表示にはOpenStreetMapを使っていて、地図画像の取得先には、表示している範囲が伝わります。</p><h4 class="about-h-m">「この場所は使えましたか？」への回答</h4><p>「この場所は使えましたか？」への回答は、運営に送信されます。送られるのは場所と回答の内容だけで、個人を特定する情報は含まれません。</p><h4 class="about-h-m">用途設定の保存</h4><p>表示する用途の設定は、この端末の中に保存されます。</p><h3 class="about-h-l">要望フォームについて</h3><p>誤りにお気づきの点や、掲載のリクエストは、要望フォームから送れます。送られた内容は公開されず、運営だけが確認します。</p><p>連絡先のメールアドレスを書いた場合は、内容の確認や連絡にだけ使い、対応が終わってから1年を目安に削除します。内容によっては、回答や情報の修正をお約束できない場合があります。</p><h3 class="about-h-l">会員登録について</h3><p>会員登録（無料・任意）をすると、お気に入りの保存が使えます。</p><h4 class="about-h-m">登録時に集める情報</h4><p>登録のときに集めるのは、ユーザーID・メールアドレス・パスワードと、任意でニックネーム・お住まいの地域（市区町村）・性別・年代・よく使う用途です。ニックネーム・地域・性別・年代は任意で、空欄でも登録できます。</p><h4 class="about-h-m">登録情報の使い道</h4><p>ユーザーID・パスワードはログインの本人確認に、ユーザーIDはお気に入りの保存と表示に、メールアドレスはパスワード再発行などの連絡に使います（サービスの運営に必要な利用）。</p><p>ニックネーム・地域（市区町村）・性別・年代・よく使う用途の情報は、施設や自治体への情報提供に使う集計（統計）づくり、利用状況の集計、サービス内でのおすすめ表示に使います（同意いただく利用）。会員登録のときに同意をお願いするのは、この「同意いただく利用」についてです。パスワードを集計やおすすめ表示に使うことはありません。</p><h4 class="about-h-m">集計と施設・自治体への提供</h4><p>利用状況の集計では、どのエリアや用途で探したか、どのスポットが見られたかを、個人が特定できない形で数えます。施設や自治体へは、誰のものか分からない形に集計した統計だけを渡し、個人単位のデータは渡しません。</p><h4 class="about-h-m">閲覧履歴の保存と会員情報の取り扱い</h4><p>最近見たスポットの履歴は、この端末の中だけに保存され、外部へ送ることはありません。</p><p>会員情報の取り扱いについては、「安全性とデータの取り扱いについて」をご覧ください。</p><h3 class="about-h-l">利用状況の集計について</h3><p>会員かどうかに関わらず、利用状況は個人が特定できない形で数えています。数えている内容と決まりは、「安全性とデータの取り扱いについて」をご覧ください。</p><p><a href="./safety.html">安全性とデータの取り扱いについて</a></p><p><a href="./terms.html">利用規約</a></p><h4 class="about-h-m">運営費と広告について</h4><p>スグミルの運営費の一部は、アフィリエイト（成果報酬型の広告）でまかなっています。行き先の画面に「PR」と表示したリンクがあり、リンク先で購入・予約が成立すると紹介料が入ります。掲載するスポットや行き先の選定と情報の内容は、広告の有無で変えていません。</p><h4 class="about-h-m">公式SNS</h4><p>最新情報は公式Instagramでお知らせしています。<a href="https://www.instagram.com/sugumiru_official/" target="_blank" rel="noopener">Instagram（@sugumiru_official）</a></p></details>`;
}

function areaOriginLabel(area) { const st = (typeof AREA_ANCHOR_STATIONS !== 'undefined' && AREA_ANCHOR_STATIONS[area]) || ''; return st ? `${area}エリア（中心：${st}）` : `${area}エリア`; }
/* エリア一覧の区分（UIチェックリスト 5-3 の前倒し）: エリア数が多く、五十音の
   1枚の長いスクロールでは目的のエリアに届きにくい（本人の「画面が長すぎ」指摘）。
   地方→都道府県の見出しで区切り、都道府県の見出しはスクロールに追随させ、
   地方へのジャンプも置く。都道府県の対応は、エリア基点の座標から都道府県の
   境界データで判定したもの（2026-12-01 生成、全エリア分）。
   2026-12-07 本人指示で、初期表示は都道府県だけとし、都道府県をタップすると
   その中のエリアが開く形へ変更（UI改善パッケージ「エリア一覧の都道府県
   タップ展開」）。 */
const AREA_REGIONS = [['北海道', ['北海道']], ['東北', ['青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県']], ['関東', ['茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県']], ['中部', ['新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県']], ['近畿', ['滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県']], ['中国', ['鳥取県', '島根県', '岡山県', '広島県', '山口県']], ['四国', ['徳島県', '香川県', '愛媛県', '高知県']], ['九州・沖縄', ['福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県']]];
const AREA_PREFECTURE = {
  "旭川":"北海道","芦別":"北海道","釧路":"北海道","恵庭":"北海道","江別":"北海道","札幌":"北海道","室蘭":"北海道","帯広":"北海道","当別":"北海道","苫小牧":"北海道","函館":"北海道","北見":"北海道",
  "弘前":"青森県","青森":"青森県","八戸":"青森県",
  "盛岡":"岩手県",
  "古川":"宮城県","仙台":"宮城県","多賀城":"宮城県","富谷":"宮城県","名取":"宮城県",
  "秋田":"秋田県",
  "山形":"山形県","米沢":"山形県",
  "いわき":"福島県","郡山":"福島県","福島":"福島県",
  "つくば":"茨城県","ひたちなか":"茨城県","水戸":"茨城県","土浦":"茨城県","那珂":"茨城県","日立":"茨城県","龍ヶ崎":"茨城県",
  "宇都宮":"栃木県","小山":"栃木県","真岡":"栃木県","足利":"栃木県","栃木":"栃木県",
  "伊勢崎":"群馬県","高崎":"群馬県","前橋":"群馬県","太田":"群馬県",
  "羽生":"埼玉県","浦和":"埼玉県","越谷":"埼玉県","宮沢湖":"埼玉県","熊谷":"埼玉県","志木":"埼玉県","春日部":"埼玉県","所沢":"埼玉県","上尾":"埼玉県","神川":"埼玉県","川越":"埼玉県","川口":"埼玉県","草加":"埼玉県","大宮":"埼玉県","谷塚":"埼玉県","秩父":"埼玉県","朝霞":"埼玉県","南浦和":"埼玉県","南鳩ヶ谷":"埼玉県","北本":"埼玉県","和光":"埼玉県","蕨":"埼玉県",
  "稲毛":"千葉県","浦安市":"千葉県","我孫子":"千葉県","君津":"千葉県","香取":"千葉県","市原":"千葉県","市川":"千葉県","酒々井":"千葉県","習志野市":"千葉県","松戸":"千葉県","千葉":"千葉県","船橋":"千葉県","津田沼":"千葉県","柏":"千葉県","本八幡":"千葉県","幕張":"千葉県","流山おおたかの森":"千葉県","佐倉":"千葉県","成田":"千葉県",
  "綾瀬":"東京都","王子":"東京都","荻窪":"東京都","葛飾区":"東京都","蒲田":"東京都","吉祥寺":"東京都","錦糸町・押上":"東京都","駒込":"東京都","江戸川区":"東京都","江東区":"東京都","荒川区":"東京都","高田馬場":"東京都","高尾":"東京都","国分寺市":"東京都","国立市":"東京都","狛江市":"東京都","雑色":"東京都","三鷹市":"東京都","志村坂上":"東京都","自由が丘":"東京都","秋葉原":"東京都","渋谷":"東京都","小金井市":"東京都","小平市":"東京都","昭島":"東京都","上野":"東京都","新橋":"東京都","新橋・汐留":"東京都","新宿":"東京都","新小岩":"東京都","神田":"東京都","杉並区":"東京都","世田谷区":"東京都","西葛西":"東京都","西新橋":"東京都","西東京市":"東京都","赤羽":"東京都","赤坂":"東京都","仙川":"東京都","千歳烏山":"東京都","浅草":"東京都","巣鴨":"東京都","多摩センター":"東京都","代々木":"東京都","大森":"東京都","大田区":"東京都","池袋":"東京都","中野区":"東京都","町田":"東京都","調布市":"東京都","東久留米市":"東京都","東京":"東京都","東村山市":"東京都","八王子":"東京都","八王子みなみ野":"東京都","八重洲":"東京都","板橋区":"東京都","品川":"東京都","品川区":"東京都","府中市":"東京都","文京区":"東京都","北千住":"東京都","目黒区":"東京都","門前仲町":"東京都","有楽町・銀座":"東京都","立川":"東京都","両国":"東京都","練馬区":"東京都","六本木":"東京都",
  "あざみ野":"神奈川県","すすき野":"神奈川県","みなとみらい":"神奈川県","井土ヶ谷":"神奈川県","横須賀":"神奈川県","横浜駅":"神奈川県","横浜青葉":"神奈川県","海老名":"神奈川県","茅ヶ崎":"神奈川県","宮前平":"神奈川県","戸塚":"神奈川県","厚木":"神奈川県","港南区":"神奈川県","港南台":"神奈川県","溝の口":"神奈川県","綱島":"神奈川県","小田原":"神奈川県","新横浜":"神奈川県","秦野":"神奈川県","瀬谷":"神奈川県","川崎":"神奈川県","相模原":"神奈川県","相模大野":"神奈川県","大和市":"神奈川県","鶴ヶ峰":"神奈川県","鶴見":"神奈川県","湯河原":"神奈川県","藤沢":"神奈川県","平塚":"神奈川県",
  "佐渡":"新潟県","三条":"新潟県","上越":"新潟県","新潟":"新潟県","新発田":"新潟県","長岡":"新潟県","槇尾":"新潟県",
  "魚津":"富山県","高岡":"富山県","富山":"富山県",
  "かほく":"石川県","金沢":"石川県","小松":"石川県","松任":"石川県","白山":"石川県","野々市":"石川県",
  "福井":"福井県",
  "甲府":"山梨県","石和":"山梨県","竜王":"山梨県",
  "塩尻":"長野県","飯田":"長野県","佐久":"長野県","松本":"長野県","諏訪":"長野県","長野":"長野県","上田":"長野県",
  "各務原":"岐阜県","岐阜":"岐阜県","多治見":"岐阜県","大垣":"岐阜県",
  "伊東":"静岡県","興津":"静岡県","御殿場":"静岡県","三島":"静岡県","沼津":"静岡県","焼津":"静岡県","清水町":"静岡県","静岡":"静岡県","東静岡":"静岡県","藤枝":"静岡県","磐田":"静岡県","浜松":"静岡県","掛川":"静岡県","袋井":"静岡県","下田":"静岡県","裾野":"静岡県","湖西":"静岡県","伊豆":"静岡県","御前崎":"静岡県","菊川":"静岡県","伊豆の国":"静岡県","牧之原":"静岡県","蒲郡":"愛知県","新城":"愛知県","知多":"愛知県","高浜":"愛知県","岩倉":"愛知県","愛西":"愛知県","清須":"愛知県","弥富":"愛知県","みよし":"愛知県","名張":"三重県","尾鷲":"三重県","鳥羽":"三重県","熊野":"三重県","志摩":"三重県","富士":"静岡県","富士宮":"静岡県",
  "安城":"愛知県","一宮":"愛知県","稲沢":"愛知県","浦里":"愛知県","栄":"愛知県","岡崎":"愛知県","刈谷":"愛知県","金山":"愛知県","高針":"愛知県","今池":"愛知県","四軒家":"愛知県","守山":"愛知県","春日井":"愛知県","小牧":"愛知県","浄水":"愛知県","甚目寺":"愛知県","瀬戸":"愛知県","西尾":"愛知県","千種":"愛知県","大須":"愛知県","大府":"愛知県","中川":"愛知県","田原":"愛知県","内田橋":"愛知県","半田":"愛知県","尾張旭":"愛知県","平和が丘":"愛知県","豊橋":"愛知県","豊川":"愛知県","豊田":"愛知県","北名古屋":"愛知県","堀田":"愛知県","名古屋駅":"愛知県","常滑":"愛知県","江南":"愛知県","犬山":"愛知県","東海":"愛知県","知立":"愛知県","日進":"愛知県","長久手":"愛知県","豊明":"愛知県",
  "いなべ":"三重県","四日市":"三重県","松阪":"三重県","津":"三重県","鈴鹿":"三重県","亀山":"三重県","伊賀":"三重県","桑名":"三重県",
  "草津":"滋賀県","大津":"滋賀県","彦根":"滋賀県",
  "宇治":"京都府","京都":"京都府","向日市":"京都府","四条河原町":"京都府","長岡京":"京都府","八幡":"京都府",
  "茨木":"大阪府","京橋":"大阪府","江坂":"大阪府","高槻":"大阪府","堺":"大阪府","堺東":"大阪府","守口市":"大阪府","十三":"大阪府","松原":"大阪府","寝屋川":"大阪府","心斎橋":"大阪府","吹田":"大阪府","泉ヶ丘":"大阪府","大東":"大阪府","天王寺":"大阪府","東大阪":"大阪府","道頓堀":"大阪府","難波":"大阪府","梅田":"大阪府","八尾":"大阪府","豊中":"大阪府","枚方":"大阪府","箕面":"大阪府","門真":"大阪府",
  "芦屋":"兵庫県","伊丹":"兵庫県","加古川":"兵庫県","三宮":"兵庫県","三田":"兵庫県","神戸":"兵庫県","西宮":"兵庫県","尼崎":"兵庫県","姫路":"兵庫県","宝塚":"兵庫県","明石":"兵庫県",
  "奈良":"奈良県",
  "和歌山":"和歌山県",
  "鳥取":"鳥取県","米子":"鳥取県",
  "出雲":"島根県","松江":"島根県",
  "岡山":"岡山県","倉敷":"岡山県","津山":"岡山県",
  "呉":"広島県","広島":"広島県","東広島":"広島県","廿日市":"広島県","福山":"広島県",
  "下関":"山口県","岩国":"山口県","山口":"山口県",
  "徳島":"徳島県",
  "丸亀":"香川県","高松":"香川県",
  "今治":"愛媛県","松山":"愛媛県",
  "高知":"高知県",
  "久留米":"福岡県","古賀":"福岡県","宗像":"福岡県","春日":"福岡県","小倉":"福岡県","太宰府":"福岡県","大牟田":"福岡県","大野城":"福岡県","中洲":"福岡県","天神":"福岡県","博多":"福岡県","飯塚":"福岡県","福重":"福岡県","北九州":"福岡県",
  "佐賀":"佐賀県",
  "佐世保":"長崎県","時津":"長崎県","長崎":"長崎県",
  "熊本":"熊本県","合志":"熊本県",
  "大分":"大分県","中津":"大分県","別府":"大分県",
  "宮崎":"宮崎県","都城":"宮崎県",
  "姶良":"鹿児島県","薩摩川内":"鹿児島県","鹿屋":"鹿児島県","鹿児島":"鹿児島県","霧島":"鹿児島県",
  "浦添":"沖縄県","宜野湾":"沖縄県","那覇":"沖縄県","沖縄市":"沖縄県"
};
function renderOrigin() {
  const areas = (typeof AREA_ANCHORS !== 'undefined') ? Object.keys(AREA_ANCHORS).sort((x, y) => x.localeCompare(y, 'ja')) : [];
  const areaButton = a => { const st = (typeof AREA_ANCHOR_STATIONS !== 'undefined' && AREA_ANCHOR_STATIONS[a]) || ''; return `<button class="area-item" data-action="areaPick" data-key="${esc(a)}" data-search="${esc(a)} ${esc(st)}"><strong>${esc(a)}エリア</strong><small>${st ? `中心：${esc(st)}` : '中心の地点から'}</small></button>`; };
  /* 地方→都道府県にグループ化する（エリアの並び自体は従来どおり五十音順を
     都道府県の中で維持）。対応表に無いエリアは「その他」に寄せる。
     都道府県の中身は初期状態では閉じていて、見出しのボタン（aria-expanded
     つき）をタップすると開く（2026-12-07 本人指示）。 */
  const byPref = new Map();
  for (const a of areas) { const p = AREA_PREFECTURE[a] || 'その他'; if (!byPref.has(p)) byPref.set(p, []); byPref.get(p).push(a); }
  const jumpLinks = [];
  const regionHtml = [];
  let rIdx = 0;
  let pIdx = 0;
  const regionBlock = (region, prefs) => {
    const prefHtml = prefs.filter(p => byPref.has(p)).map(p => { const bodyId = `area-pref-body-${pIdx++}`; const list = byPref.get(p); return `<div class="area-pref"><h4 class="area-pref-head"><button type="button" class="area-pref-toggle" data-action="prefToggle" aria-expanded="false" aria-controls="${bodyId}"><span class="area-pref-name">${esc(p)}</span><span class="area-pref-meta">${list.length}エリア<span class="area-pref-caret" aria-hidden="true">▸</span></span></button></h4><div class="area-pref-body" id="${bodyId}" hidden>${list.map(areaButton).join('')}</div></div>`; }).join('');
    if (!prefHtml) return;
    const id = `area-region-${rIdx++}`;
    jumpLinks.push(`<button class="region-chip" data-action="regionJump" data-target="${id}">${esc(region)}</button>`);
    regionHtml.push(`<div class="area-region" id="${id}"><h3 class="area-region-head">${esc(region)}</h3>${prefHtml}</div>`);
  };
  for (const [region, prefs] of AREA_REGIONS) regionBlock(region, prefs);
  if (byPref.has('その他')) regionBlock('その他', ['その他']);
  const jumpHtml = jumpLinks.length ? `<nav class="region-jump" id="regionJump" aria-label="地方から探す">${jumpLinks.join('')}</nav>` : '';
  const areaList = regionHtml.join('');
  const recentAreas = loadRecentAreas().filter(a => areas.includes(a));
  const recentHtml = recentAreas.length ? `<div class="recent-areas"><h3>最近使ったエリア</h3><div class="area-list">${recentAreas.map(areaButton).join('')}</div></div>` : '';
  return `${renderHeader('場所から探す')}${originMessageHtml('pad')}<section class="home-routes"><div class="route-actions"><button class="secondary main" data-action="geolocate">📍 現在地で探す</button></div><p class="muted">位置情報はこの端末の中だけで使います。</p></section><section class="area-pick"><h2>エリアから選ぶ</h2><p class="muted">エリアを選ぶと、そのエリアの中心の駅の周辺から探します。</p><div class="voice-row area-filter-row"><input type="search" id="areaFilter" class="area-filter" placeholder="エリア名・駅名で絞り込み" aria-label="エリアを絞り込む">${voiceButtonHtml('areaFilter', '音声でエリア名を絞り込む')}</div><p class="voice-status" data-voice-status="areaFilter" role="status" hidden></p>${recentHtml}${jumpHtml}<div class="area-list area-list-grouped">${areaList}</div><div id="areaNoMatch" class="zero uncovered" role="status" hidden><h2>一致する収録エリアが見つかりませんでした</h2><p>まだ収録していないエリアか、表記が異なる可能性があります。エリア名の一部で探し直すか、施設名・現在地から探せます。</p><div class="options"><button class="option" data-action="focusFacility">施設名で探す →</button><button class="option" data-action="geolocate">現在地で探す →</button></div></div></section>${facilitySearchHtml()}`;
}

function card(spot, result) {
  const key = state.intent;
  const important = key === 'rest' ? ['price','indoor','purchaseNo','seating'] : key === 'eat' ? ['seating','eating','outsideFood','price','indoor'] : key === 'diaper' ? ['diaper','male'] : key === 'kids' ? ['kids','price','indoor','age'] : key === 'nursing' ? ['nursing'] : key === 'work' ? ['wifi','power','calls','price'] : key === 'charge' ? ['power','price'] : key === 'storage' ? ['suitcase','icpay'] : key === 'destination' ? ['category','price','indoorType','nursing'] : ['toilet'];
  const badge = result.kind === 'A' ? '条件に一致' : result.kind === 'B' ? '一部条件を確認できません' : '条件を広げると候補';
  /* チップは「用途ごとの固定組＋必須に設定した条件」の和集合にする（2026-11-29 シナリオ
     第6弾所見2：必須にした条件が一致カードに出ないと、その場で確認済みと分からない）。
     徒歩は事実ではなく範囲の条件なので除く。 */
  const mustKeys = Object.entries(state.filters || {}).filter(([k, v]) => v === 'must' && k !== 'walk' && CONDS[k] && !important.includes(k)).map(([k]) => k);
  const chipKeys = [...important, ...mustKeys];
  /* 要約行（アラート）は、チップ列に出ていない不足分だけを出す（第5弾S71・第6弾所見1：
     チップで「未確認」と出ている条件を要約行でも繰り返さない）。 */
  const missingShown = (result.missing || []).filter(m => !chipKeys.includes(m.key));
  const unresolved = missingShown.length ? condText(missingShown[0].key, missingShown[0].v) + (missingShown.length > 1 ? ' ほか' : '') : '';
  return `<article id="card-${esc(spot.id)}" data-spot-id="${esc(spot.id)}" class="card state-${result.kind}"><div class="card-row"><div class="card-text"><div class="badge">${badge}</div>${openNow(spot) === true ? '<span class="open-now">● いま使える</span>' : ''}<h3>${esc(spot.name)}</h3>${spot.name!==spot.facility?`<p class="facility">${esc(spot.facility)}</p>`:''}${unresolved ? `<p class="alert">${esc(unresolved)}</p>` : ''}<div class="facts">${chipKeys.map(k => k==='category' ? `<span class="fact ${DEST_CATEGORY_LABELS[spot.facts.destination_category]?'yes':'unknown'}">${esc(DEST_CATEGORY_LABELS[spot.facts.destination_category]||'種類：未確認')}</span>` : `<span class="fact ${condValue(spot,k)}">${esc(condText(k,condValue(spot,k)))}</span>`).join('')}</div><p class="meta"><span class="dist">${esc(state.intent === 'destination' ? dayTripLabel(spot) : distanceLabel(spot))}</span>${!walkPoint(spot) && spot.area ? `<span class="area-name">${esc(spot.area)}エリア</span>` : ''}${spot.floor ? `<span class="floor">${esc(String(spot.floor))}</span>` : ''}</p></div>${cardPhotoHtml(spot)}</div><div class="card-actions"><button class="primary" data-action="detail" data-id="${esc(spot.id)}">詳しく見る</button>${(entrance(spot) || (typeof FACILITY_POINTS !== 'undefined' && FACILITY_POINTS[spot.facility])) ? `<button class="secondary" data-action="focusMap" data-id="${esc(spot.id)}">地図で見る</button>` : ''}</div></article>`;
}
function quickStrip() {
  /* 行き先では徒歩の項目を出さない（徒歩条件の対象外。決定111） */
  const keys = (QUICK_CONDS[state.intent] || []).filter(k => !(state.intent === 'destination' && k === 'walk'));
  return keys.map(k => { const mode = state.filters[k] || 'off'; const relaxed = mode === 'must' && state.relaxed.has(k); if (k === 'price') { const cur = PRICE_MODE_WORDS[state.priceMode] + (relaxed ? '（未確認も含む）' : ''); const tap = mode === 'must' ? (relaxed ? 'タップで無料優先に変えます' : 'タップで、無料のみのまま、確認できていない場所も含めます') : mode === 'prefer' ? 'タップで有料も含むに変えます' : 'タップで無料のみに変えます'; return `<button class="quick-button mode-${mode}${relaxed ? ' relaxed' : ''}" data-action="quickCondition" data-key="price" aria-label="利用料金：${esc(cur)}。${esc(tap)}"><strong>利用料金</strong><span>${esc(cur)}</span></button>`; } const cur = relaxed ? '未確認も含む' : mode === 'must' ? '必須' : mode === 'prefer' ? 'できれば' : '指定しない'; const next = k === 'walk' ? (mode === 'must' ? 'できれば' : mode === 'prefer' ? '指定しない' : '必須') : relaxed ? 'できれば' : mode === 'must' ? '未確認も含む' : mode === 'prefer' ? '指定しない' : '必須'; const label = CONDS[k].label + (k === 'walk' ? ` ${state.walkMinutes}分` : ''); return `<button class="quick-button mode-${mode}${relaxed ? ' relaxed' : ''}" data-action="quickCondition" data-key="${k}" aria-label="${esc(label)}：${cur}。タップで${next}に変更"><strong>${esc(label)}</strong><span>${cur}</span></button>`; }).join('');
}
const SECTION_CAP = 100;
/* 初期表示は各セクション上位8件（2026-11-27 本人採用）。残りは「もっと見る」で
   SECTION_CAP 件ずつ広げる。 */
const INITIAL_CAP = 8;
function sectionCaps() {
  const sig = JSON.stringify([state.intent, state.filters, state.walkMinutes, [...state.relaxed].sort(), state.origin ? [state.origin.lat.toFixed(5), state.origin.lon.toFixed(5)] : null, state.sortMode]);
  if (state._capSig !== sig) { state._capSig = sig; state._caps = { a: INITIAL_CAP, b: INITIAL_CAP, c: INITIAL_CAP }; }
  return state._caps;
}
function sectionHtml(list, capKey, heading) {
  if (!list.length) return '';
  const caps = sectionCaps(), cap = caps[capKey];
  let h = `<section><h2>${heading}</h2>${list.slice(0, cap).map(x => card(x.s, x.e)).join('')}`;
  if (list.length > cap) h += `<div class="options"><button class="option" data-action="showMore" data-section="${capKey}">もっと見る（あと${list.length - cap}件）→</button></div>`;
  return h + '</section>';
}
/* 徒歩分数を広げたときに「条件に一致」が何件増えるか（2026-11-27 UI改善セット）。
   判定は state.walkMinutes を一時的に差し替えて数え直し、すぐ元に戻す。 */
function widenInfo(aCount) {
  if (state.filters.walk === 'off' || state.walkMinutes >= 15) return null;
  const next = state.walkMinutes === 5 ? 10 : 15;
  const cur = state.walkMinutes;
  state.walkMinutes = next;
  let n = 0;
  try { n = candidateView().filter(x => x.e.kind === 'A').length; } finally { state.walkMinutes = cur; }
  return n > aCount ? { next, add: n - aCount } : null;
}
function candidateInRange(x) {
  // 徒歩が必須のとき、候補（未確認）でも「並び替え用距離（入口→施設代表点→エリア中心の順で代替）」が
  // 徒歩分数×300mを超える場所は、その徒歩範囲に入り得ないので候補に出さない（2026-11-28
  // シナリオテスト第1弾の指摘：渋谷で八潮・王子、宇都宮で太田・水戸など、数km〜数十km先の候補が
  // 距離の表示もなく並び、近くの候補と見分けがつかなかった）。距離が取れない場所は遠いと
  // 断定できないため残す。徒歩には「未確認も含む」の状態を持たせない（2026-12-22 本人決定：
  // 徒歩は必須／できれば／指定しないの3状態のみ。遠くの候補も見たい場合は「できれば」にする）。
  if (state.intent === 'destination') return true;
  if (!state.origin || state.filters.walk !== 'must') return true;
  const d = sortDistance(x.s);
  return d === null || d <= state.walkMinutes * 300;
}
/* ピン凡例（UIチェックリスト 8-2、決定48パッケージ1＋決定76・項目8b）: 結果画面の
   地図上に、ピンの意味を常設する。判定（A/B/C）は形（丸／三角／四角）と色の
   二重符号化で示し、入口／代表点は大きさと不透明度（入口＝大きく不透明／代表点
   ＝小さく半透明）で示す。文言はポップアップ内の説明（pin-note）と揃えた。 */
function pinLegendHtml() {
  const shape = (kind, label) => `<span class="pin-legend-item"><span class="pin-legend-shape" aria-hidden="true"><span class="pin-shape pin-shape-${PIN_SHAPES[kind]}" style="--pin-color:${PIN_COLORS[kind]}"></span></span>${label}</span>`;
  return `<div class="pin-legend" aria-label="地図のピンの凡例">${shape('A', '丸：条件に一致')}${shape('B', '三角：一部未確認')}${shape('C', '四角：条件を広げると候補')}</div>`;
}
/* 都道府県ページのスラッグ（生成元 work/build-seo-pages.js の PREF_DEFS と一致させる） */
const DEST_PREF_SLUGS = { '北海道': 'hokkaido', '青森県': 'aomori', '岩手県': 'iwate', '宮城県': 'miyagi', '秋田県': 'akita', '山形県': 'yamagata', '福島県': 'fukushima', '茨城県': 'ibaraki', '栃木県': 'tochigi', '群馬県': 'gunma', '埼玉県': 'saitama', '千葉県': 'chiba', '東京都': 'tokyo', '神奈川県': 'kanagawa', '新潟県': 'niigata', '富山県': 'toyama', '石川県': 'ishikawa', '福井県': 'fukui', '山梨県': 'yamanashi', '長野県': 'nagano', '岐阜県': 'gifu', '静岡県': 'shizuoka', '愛知県': 'aichi', '三重県': 'mie', '滋賀県': 'shiga', '京都府': 'kyoto', '大阪府': 'osaka', '兵庫県': 'hyogo', '奈良県': 'nara', '和歌山県': 'wakayama', '鳥取県': 'tottori', '島根県': 'shimane', '岡山県': 'okayama', '広島県': 'hiroshima', '山口県': 'yamaguchi', '徳島県': 'tokushima', '香川県': 'kagawa', '愛媛県': 'ehime', '高知県': 'kochi', '福岡県': 'fukuoka', '佐賀県': 'saga', '長崎県': 'nagasaki', '熊本県': 'kumamoto', '大分県': 'oita', '宮崎県': 'miyazaki', '鹿児島県': 'kagoshima', '沖縄県': 'okinawa' };
/* 現在地の都道府県: 出発地点がエリアならそのエリアの都道府県、そうでなければ
   最寄りエリアの都道府県で推定する（対応表 AREA_PREFECTURE はエリア単位で
   集約済み＝県境またぎはエリアの代表都道府県。決定111） */
function currentPrefecture() {
  if (!state.origin) return null;
  if (state.origin.kind === 'area' && AREA_PREFECTURE[state.origin.name]) return AREA_PREFECTURE[state.origin.name];
  let best = null, bd = Infinity;
  for (const [area, a] of Object.entries(AREA_ANCHORS)) { const d = haversine(state.origin, a); if (d < bd) { bd = d; best = area; } }
  return best ? (AREA_PREFECTURE[best] || null) : null;
}
/* 都道府県から探す（おでかけ探索 第1段の導線）: 静的ページ
   site/prefs/<県スラッグ>.html へつなぐ。件数は行き先スポットの実数。 */
function destPrefNavHtml() {
  const counts = new Map();
  for (const s of SPOTS) { if (!isDestinationSpot(s)) continue; const p = AREA_PREFECTURE[s.area]; if (p) counts.set(p, (counts.get(p) || 0) + 1); }
  const cur = currentPrefecture();
  const prefOrder = AREA_REGIONS.flatMap(([, ps]) => ps);
  const links = prefOrder.filter(p => counts.has(p)).map(p => `<a class="option" href="./prefs/${DEST_PREF_SLUGS[p]}.html">${esc(p)}の行き先（${counts.get(p)}件）→</a>`).join('');
  const curLink = cur && counts.has(cur) ? `<div class="options"><a class="option" href="./prefs/${DEST_PREF_SLUGS[cur]}.html">現在地の都道府県：${esc(cur)}の行き先（${counts.get(cur)}件）→</a></div>` : '';
  return `<section class="dest-pref-nav"><h2>都道府県から探す</h2><p class="muted">都道府県を選ぶと、その都道府県の行き先を種類ごとに全件見られます（距離では絞りません）。</p>${curLink}<details><summary>都道府県の一覧から選ぶ</summary><div class="options">${links}</div></details></section>`;
}
/* 興味マッチング第1段（決定104・登録簿 項目26）: 会員がプロフィール編集で
   選んだ行き先分類に合う行き先を、「おでかけしたい」の結果画面の1枠に
   出す。第1段は会員のみ（非会員には枠も案内も出さない）。母集団は現在の
   結果集合（candidateView の評価済み一覧）で、並びは行き先の既存の並び
   （分類の定義順→名前順）のまま上限10件。新規の順位付けは作らない。
   文言は確定版 work/interest-matching-wording-final-20261231.md の3〜5。 */
const INTEREST_FRAME_LIMIT = 10;
function interestRowHtml(spot) {
  const cat = DEST_CATEGORY_LABELS[spot.facts.destination_category] || '';
  return `<div class="interest-row"><div class="interest-row-text"><strong>${esc(spot.name)}</strong>${spot.name !== spot.facility ? `<span class="facility">${esc(spot.facility)}</span>` : ''}<span class="interest-meta">${esc(cat)}${spot.area ? `／${esc(spot.area)}エリア` : ''}／${esc(dayTripLabel(spot))}</span></div><button class="secondary" data-action="detail" data-id="${esc(spot.id)}">詳しく見る</button></div>`;
}
function interestFrameHtml(evaluated) {
  if (!state.memberUser || !state.memberProfile) return '';
  const chosen = (Array.isArray(state.memberProfile.interest_categories) ? state.memberProfile.interest_categories : []).filter(isDestCategory);
  if (!chosen.length) {
    return `<section class="interest-frame"><h2>選んだ興味に合う行き先</h2><p class="muted">興味のあるおでかけを選ぶと、合う行き先がここに表示されます。</p><div class="options"><button class="option" data-action="member">興味を選ぶ →</button></div></section>`;
  }
  const matched = (evaluated || []).filter(x => chosen.indexOf(x.s.facts && x.s.facts.destination_category) >= 0).sort(destCompare).slice(0, INTEREST_FRAME_LIMIT);
  if (!matched.length) {
    return `<section class="interest-frame"><h2>選んだ興味に合う行き先</h2><p class="muted">いまの条件では、選んだ興味に合う行き先が候補にありません。</p></section>`;
  }
  return `<section class="interest-frame"><h2>選んだ興味に合う行き先</h2><div class="interest-list">${matched.map(x => interestRowHtml(x.s)).join('')}</div></section>`;
}
function renderResults() {
  const i = INTENTS[state.intent], evaluated = candidateView();
  const a = sortCandidates(evaluated.filter(x => x.e.kind === 'A')), b = sortCandidates(evaluated.filter(x => x.e.kind === 'B').filter(candidateInRange), true), c = sortCandidates(evaluated.filter(x => x.e.kind === 'C').filter(candidateInRange), true), noTrusted = !a.length;
  cardIndex = new Map();
  a.forEach((x, idx) => cardIndex.set(x.s.id, { sec: 'a', idx }));
  b.forEach((x, idx) => cardIndex.set(x.s.id, { sec: 'b', idx }));
  c.forEach((x, idx) => cardIndex.set(x.s.id, { sec: 'c', idx }));
  const total = a.length + b.length + c.length;
  const scopeLabel = state.filters.walk === 'off' ? '全エリア' : state.filters.walk === 'prefer' ? `全エリア（徒歩${state.walkMinutes}分を目安）` : `徒歩${state.walkMinutes}分圏内`;
  const intentItems = Object.entries(INTENTS).filter(([id]) => !state.hiddenIntents.has(id)).map(([id, it]) => `<button class="intent-chip${id === state.intent ? ' active' : ''}" data-action="intent" data-id="${id}" aria-pressed="${id === state.intent}">${it.icon} ${esc(it.label)}</button>`).join('');
  let html = `<div class="results-stage"><div id="map" class="map results-map" aria-label="周辺スポットの地図"></div><button class="icon-btn back-float" data-action="back" aria-label="戻る"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 4-8 8 8 8"/></svg></button><div class="offscreen-guides" id="offscreenGuides"></div>${pinLegendHtml()}${state.origin ? `<button class="locate-btn" data-action="recenter" aria-label="${esc(centerName())}に戻る" title="${esc(centerName())}に戻る">◎</button>` : ''}<div class="bottom-ops"><button class="origin-line" data-action="manualOrigin" aria-label="中心を変える（現在：${esc(centerName())}）">📍 ${esc(centerName())}</button><div class="ops-row"><button class="intent-select" data-action="intentMenu" aria-expanded="${intentMenuOpen}" aria-haspopup="true" aria-label="目的を切り替える（現在：${esc(i.label)}）">${i.icon} ${esc(i.label)}<span class="caret" aria-hidden="true">▾</span></button><button class="top-btn" data-action="filter">条件</button></div><div class="intent-menu" id="intentMenu"${intentMenuOpen ? '' : ' hidden'} role="group" aria-label="目的を選ぶ">${intentItems}</div><div class="options-bar"><div class="chips-strip">${quickStrip()}${stripChips()}</div></div></div>`;
  const isDest = state.intent === 'destination';
  const wi = !isDest && a.length <= 3 ? widenInfo(a.length) : null;
  const walkStepper = isDest ? '' : `<div class="walk-stepper" role="group" aria-label="徒歩の分数を変える"><span class="walk-stepper-label">徒歩</span>${[5, 10, 15].map(n => `<button class="walk-step${n === state.walkMinutes ? ' active' : ''}" data-action="walkSet" data-minutes="${n}" aria-pressed="${n === state.walkMinutes}">${n}分</button>`).join('')}</div>`;
  const sortSwitch = isDest ? '' : `<div class="sort-switch" role="group" aria-label="並び替え"><span class="walk-stepper-label">並び替え</span>${[['recommended', 'おすすめ順'], ['distance', '近い順']].map(([m, label]) => `<button class="walk-step${state.sortMode === m ? ' active' : ''}" data-action="sortSet" data-mode="${m}" aria-pressed="${state.sortMode === m}">${label}</button>`).join('')}</div>`;
  html += `<div class="sheet${sheetOpen ? ' open' : ''}" id="resultSheet"><button class="sheet-handle" data-action="toggleSheet" aria-expanded="${sheetOpen}"><span class="grip" aria-hidden="true"></span><span class="sheet-count">${i.icon} ${esc(i.label)}：条件に一致 ${a.length}件／未確認の候補 ${b.length + c.length}件</span><span class="sheet-toggle">${sheetOpen ? '閉じる' : '一覧を広げる'}</span></button><div class="sheet-body" id="sheetBody"><div class="result-head"><div><small>📍 ${esc(centerName())}</small><small class="count-note">公式情報で『必須』の条件を確認できた場所は『条件に一致』、確認できていない場所は下の候補に分けて表示します。</small>${state._looseHidden ? `<small class="count-note">${isDest ? `条件が未指定のため、種類ごと・名前順に${LOOSE_CAP}件まで表示しています（ほかに${state._looseHidden}件）。都道府県ごとの全件は下の「都道府県から探す」から見られます。` : `条件が未指定のため、近い順に${LOOSE_CAP}件まで表示しています（ほかに${state._looseHidden}件）。`}</small>` : ''}<small class="sort-note">${isDest ? '並び順：行き先は種類ごと・名前順に並べています（距離では並べ替えません）' : state.sortMode === 'distance' ? '並び順：「条件に一致」と候補、それぞれの中で中心から近い順に並べています' : '並び順：「条件に一致」は必須の多い順、候補は近い順（必須も換算、同点は必須の多い順）。「できれば」は両区分とも近さに換算'}</small></div>${walkStepper}${sortSwitch}</div>${wi ? `<div class="options widen-hint"><button class="option" data-action="walkSet" data-minutes="${wi.next}">徒歩${wi.next}分に広げると、条件に一致があと${wi.add}件あります →</button></div>` : ''}`;
  if (isDest) html += interestFrameHtml(evaluated);
  if (isDest) html += destPrefNavHtml();
  if (!total) { const uncovered = uncoveredZeroHtml(); html += uncovered || `<section class="zero"><h2>条件に一致する場所は見つかりませんでした。</h2><p>条件を緩めるか、リセットして探し直してください。</p>${relaxOptions()}<div class="options"><button class="option" data-action="manualOrigin">中心地点・エリアを変える →</button><button class="option" data-action="resetFilters">条件をリセットする →</button></div></section>`; }
  else {
    if (noTrusted) html += `<section class="zero"><h2>条件に一致する場所は見つかりませんでした。</h2><p>未確認の候補は別に表示します。条件を広げる場合は、変更内容を選んでください。</p>${relaxOptions()}</section>`;
    html += sectionHtml(a, 'a', '条件に一致');
    html += sectionHtml(b, 'b', '未確認の候補');
    html += sectionHtml(c, 'c', '条件を広げると候補');
    if (!noTrusted) html += `<section class="relax-block"><h2>条件を広げる</h2>${relaxOptions()}</section>`;
  }
  return html + '</div></div></div>';
}
function relaxOptions() {
  const options = [];
  for (const [key, mode] of Object.entries(state.filters)) {
    if (mode !== 'must' || state.relaxed.has(key) || key === 'walk') continue;
    if (SPOTS.filter(supportsIntent).some(s => ['unknown','conditional'].includes(condValue(s,key)))) options.push(`<button class="option" data-action="relax" data-key="${key}">「${esc(CONDS[key].label)}：未確認」も含める →</button>`);
  }
  if (state.filters.indoor === 'must') options.push('<button class="option" data-action="downgrade" data-key="indoor">屋外も含める（屋内を「できれば」に変更） →</button>');
  if (state.walkMinutes < 15 && state.filters.walk !== 'off') options.push('<button class="option" data-action="walk15">表示条件を徒歩15分へ変更 →</button>');
  if (state.priceMode === 'freeOnly' && state.filters.price === 'must') options.push('<button class="option" data-action="pricePref">無料を「できれば」に変更する →</button>');
  return options.length ? `<div class="options">${options.join('')}</div>` : '<p class="muted">追加で広げられる条件はありません。</p>';
}
renderFilter = function () {
  const html = wp8Filter();
  if (state.intent !== 'destination') return html;
  /* 行き先では徒歩の行（徒歩圏内の扱い・徒歩の分数）を出さない
     （徒歩条件の対象外。決定111）。readFilterDraftFromDom は walkRange が
     無くても動く作り（値が無い場合は下書きの値を保持）ため、行を消しても
     読み取りは壊れない。 */
  return html
    .replace(/<label class="filter-row"><span>徒歩圏内の扱い<\/span>.*?<\/label>/, '')
    .replace(/<label class="filter-row"><span>徒歩の分数<\/span>.*?<\/label>/, '');
};
renderDetail = function () {
  const spot = SPOTS.find(s => s.id === state.spotId);
  if (!spot) return renderResults();
  let html = wp8Detail();
  html = html.replace(`<p>${esc(spot.walk.label)}（施設入口まで。館内移動は含みません）</p>`, `<p>${esc(isDestinationSpot(spot) ? dayTripLabel(spot) : distanceLabel(spot))}</p>`);
  const titleEnd = `<p>${esc(spot.facility)}</p></div>`;
  /* 行き先スポットは name＝施設名のため、詳細タイトルで施設名が2行出る。
     app.js 側で同値の場合は施設名の行自体を出さなくなった（Codex関門
     レビュー 2026-12-11）ため、同値の場合は見出しの直後へ、異なる場合は
     施設名の行の直後へ、概要・写真を差し込む。旧形式（同値でも施設名の
     行がある出力）が来た場合は従来どおり畳んでから差し込む。 */
  if (spot.name === spot.facility && html.includes(`<h2>${esc(spot.name)}</h2>${titleEnd}`)) html = html.replace(`<h2>${esc(spot.name)}</h2>${titleEnd}`, `<h2>${esc(spot.name)}</h2></div>` + detailSummaryHtml(spot) + detailPhotoHtml(spot));
  else if (spot.name === spot.facility && html.includes(`<h2>${esc(spot.name)}</h2></div>`)) html = html.replace(`<h2>${esc(spot.name)}</h2></div>`, `<h2>${esc(spot.name)}</h2></div>` + detailSummaryHtml(spot) + detailPhotoHtml(spot));
  else if (html.includes(titleEnd)) html = html.replace(titleEnd, titleEnd + detailSummaryHtml(spot) + detailPhotoHtml(spot));
  /* 「この施設では他にも」は、そのスポット自体の主要情報（場所・利用時間・特徴・
     アクセス・作業環境ほか）を全て出した後、誤り報告リンクの直前に出す
     （2026-12-03 本人指示 FIX-20261203＋利用時間の繰り上げ：主要な情報が上。
     並びは優先度の高い順）。 */
  const others = facilityOthersHtml(spot);
  const frame = affiliateFrameHtml(spot);
  const reportRow = '<section><p class="report-row">';
  if ((others || frame) && html.includes(reportRow)) html = html.replace(reportRow, others + frame + reportRow);
  return html;
};
/* 同じ施設の別スポット案内（2026-11-30 v69）：詳細を開いた施設に、別の用途で
   使えるスポットがあれば「この施設では他にも」として出す。出すのは公式確認済みの
   事実（true のもの）だけ。 */
/* 行き先詳細の末尾の PR 枠（決定96）。リンク表（affiliate-links.js）に
   そのスポットのリンクがある場合だけ出す。出し分けは行き先の分類ではなく
   施設単位のリンクの有無で行う（設計: work/affiliate-design-20261216.md）。 */
function affiliateFrameHtml(spot) {
  if (typeof AFFILIATE_LINKS === 'undefined') return '';
  const link = AFFILIATE_LINKS[spot.id];
  if (!link || !link.url || !/^https:\/\//.test(link.url)) return ''; // https のリンクだけ出す（スキーム検証、関門指摘 2026-12-18）
  return `<section class="affiliate-frame"><h2>PR｜チケット・予約のご案内</h2><p class="affiliate-note">チケットのリンクは広告です。リンク先で購入されると、運営に紹介料が入ります。</p><p class="affiliate-link"><a href="${esc(link.url)}" target="_blank" rel="noopener sponsored">${esc(link.label || 'チケット・予約を見る')}</a></p></section>`;
}
const FACILITY_FEATURE_LABELS = { nursing_room: '授乳室', diaper_table: 'おむつ交換台', toilet: 'トイレ', accessible_toilet: '多目的トイレ', kids_space: 'キッズスペース', workspace: '作業スペース', power_available: '電源', wifi_available: 'Wi-Fi', seating: '座席', luggage_storage: '荷物預かり', eating_allowed: '飲食可能' };
function facilityOthersHtml(spot) {
  const others = SPOTS.filter(s => s.facility === spot.facility && s.id !== spot.id).map(s => {
    const feats = Object.entries(FACILITY_FEATURE_LABELS).filter(([k]) => s.facts && s.facts[k] === true).map(([, v]) => v);
    return feats.length ? { s, feats } : null;
  }).filter(Boolean);
  if (!others.length) return '';
  return `<section class="facility-others"><h2>この施設では他にも</h2>${others.map(({ s, feats }) => `<div class="facility-other-row"><div><strong>${esc(s.name)}</strong><span>${esc(feats.join('・'))}</span></div><button class="secondary" data-action="detail" data-id="${esc(s.id)}">詳しく見る</button></div>`).join('')}</section>`;
}
/* ピンの選択状態（2026-11-27 UI改善セット）: 選択中は輪郭だけでなく
   大きさと不透明度も変える（reading-notes の作法）。色分けは維持する。 */
function selectFacilityMarker(facility) {
  for (const [f, m] of facilityMarkers) {
    const base = markerBaseStyles.get(f);
    if (!base) continue;
    const selected = f === facility;
    /* divIconピン（項目8b）: アイコン自体を「選択時（拡大＋強調）」版へ差し替える。
       circleMarker のフォールバック時は従来どおり setStyle で拡大する。 */
    if (base.kind && typeof m.setIcon === 'function') {
      const icon = makePinIcon(base.kind, base.ent, selected);
      if (icon) { m.setIcon(icon); if (selected && m.bringToFront) m.bringToFront(); else if (typeof m.setZIndexOffset === 'function') m.setZIndexOffset(selected ? 1000 : 0); continue; }
    }
    if (!m.setStyle) continue;
    if (selected) { m.setStyle({ radius: base.radius + 6, weight: base.weight + 2, fillOpacity: 1 }); if (m.bringToFront) m.bringToFront(); }
    else m.setStyle({ radius: base.radius, weight: base.weight, fillOpacity: base.fillOpacity });
  }
}
function highlightCard(id, scroll) {
  state.selectedSpotId = id;
  const cardEl = document.getElementById(`card-${id}`);
  if (!cardEl) return;
  document.querySelectorAll('.selected-card').forEach(el => el.classList.remove('selected-card'));
  cardEl.classList.add('selected-card');
  cardEl.classList.remove('pulse'); void cardEl.offsetWidth; cardEl.classList.add('pulse');
  if (scroll) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
/* 画面外ガイド（2026-11-27 本人提案・仕様確定）: 初期表示の上位8件（条件に一致）のうち
   地図の表示範囲の外にある施設について、画面端に矢印＋「あと○m」を出す。
   タップでそのスポットへ地図が移動する。対象は8件の施設だけ（全部のピンには出さない）。 */
function guideDistanceLabel(d) { return d < 1000 ? `あと約${Math.max(10, Math.round(d / 10) * 10)}m` : `あと約${(d / 1000).toFixed(1)}km`; }
function updateOffscreenGuides() {
  if (!mapInstance || typeof mapInstance.latLngToContainerPoint !== 'function' || typeof mapInstance.getSize !== 'function') return;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function' || typeof document.getElementById !== 'function') return;
  const box = document.getElementById('offscreenGuides');
  const mapNode = document.getElementById('map');
  if (!box || !mapNode || !mapNode.getBoundingClientRect) return;
  box.innerHTML = '';
  if (!guideTargets.length) return;
  const size = mapInstance.getSize();
  const center = mapInstance.getCenter();
  const mr = mapNode.getBoundingClientRect(), br = box.getBoundingClientRect();
  const offX = (mr.left || 0) - (br.left || 0), offY = (mr.top || 0) - (br.top || 0);
  let yMax = size.y - 42;
  const sheet = document.getElementById('resultSheet');
  if (sheet && sheet.getBoundingClientRect) { const stop = (sheet.getBoundingClientRect().top || 0) - (mr.top || 0); if (stop > 80 && stop < yMax) yMax = stop - 34; }
  const ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
  // Pills are wide (~150px), so clamp the center far enough in that the whole
  // pill stays inside the map, keep clear of the chips row at the top, and
  // de-collide pills that would land on top of each other (same direction,
  // similar distance happens with neighbouring facilities).
  const MX = 80, MY = 76, placed = [];
  for (const g of guideTargets) {
    const pt = mapInstance.latLngToContainerPoint([g.at.lat, g.at.lon]);
    if (pt.x >= 0 && pt.x <= size.x && pt.y >= 0 && pt.y <= size.y) continue;
    let cx = size.x > 2 * MX ? Math.max(MX, Math.min(size.x - MX, pt.x)) : size.x / 2;
    let cy = Math.max(MY, Math.min(yMax, pt.y));
    for (let tries = 0; tries < 8; tries++) {
      if (!placed.some(p => Math.abs(p.x - cx) < 140 && Math.abs(p.y - cy) < 40)) break;
      cy += 42;
      if (cy > yMax) { cy = Math.max(MY, Math.min(yMax, pt.y)); cx = Math.min(size.x - MX, cx + 148); }
    }
    placed.push({ x: cx, y: cy });
    const ang = Math.atan2(pt.y - size.y / 2, pt.x - size.x / 2);
    const arrow = ARROWS[Math.round(ang / (Math.PI / 4)) & 7];
    const dist = guideDistanceLabel(haversine({ lat: center.lat, lon: center.lng }, g.at));
    const btn = document.createElement('button');
    btn.className = 'offscreen-guide';
    btn.style.left = (offX + cx) + 'px';
    btn.style.top = (offY + cy) + 'px';
    btn.setAttribute('aria-label', `${g.facility}は画面の外、${dist}の方向にあります`);
    btn.innerHTML = `<span class="guide-arrow" aria-hidden="true">${arrow}</span><span class="guide-dist">${dist}</span>`;
    btn.addEventListener('click', () => { if (mapInstance) { mapInstance.panTo([g.at.lat, g.at.lon]); selectFacilityMarker(g.facility); const mk = facilityMarkers.get(g.facility); if (mk && mk.openPopup) mk.openPopup(); } });
    box.appendChild(btn);
  }
}
function renderRoute() {
  const spot = SPOTS.find(s => s.id === state.spotId), at = entrance(spot);
  const url = at ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(at.lat + ',' + at.lon)}&travelmode=walking` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(spot.facility + ' ' + spot.location)}&travelmode=walking`;
  return `${renderHeader('ここへ行く')}<section><h2>${esc(spot.name)}</h2><p>${esc(spot.facility)}／${esc(spot.location)}</p><p>${esc(distanceLabel(spot))}</p><p class="muted">目的地は施設の入口です。</p><a class="primary route-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">外部地図で道順を見る ↗</a><button class="secondary route-confirm" data-action="usageConfirm">利用確認へ</button></section>`;
}
function initMap() {
  const node = document.getElementById('map');
  if (!node) return;
  if (!window.L) { node.textContent = '地図を読み込めません。スポット一覧は利用できます。'; return; }
  const TOKYO_CENTER=[35.6812,139.7671];
  const L = window.L;
  let center = state.origin ? [state.origin.lat,state.origin.lon] : TOKYO_CENTER, zoom = state.origin?15:10;
  if (state.screen === 'origin' && !state.origin) {
    const firstPreset = (typeof MANUAL_PRESETS !== 'undefined' && MANUAL_PRESETS[0]) ? FACILITY_ENTRANCES[MANUAL_PRESETS[0].facility] : null;
    if (firstPreset) { center = [firstPreset.lat, firstPreset.lon]; zoom = 14; }
  }
  mapInstance = L.map(node,{zoomControl:true,scrollWheelZoom:false}).setView(center,zoom);
  if (state.screen === 'results') {
    const saved = state.resultsView;
    if (saved && saved.intent === state.intent && saved.center && saved.okey === originKey()) mapInstance.setView([saved.center.lat, saved.center.lng], saved.zoom);
    mapInstance.on('moveend', () => { if (state.screen === 'results' && mapInstance) state.resultsView = Object.assign(state.resultsView || {}, { intent: state.intent, center: mapInstance.getCenter(), zoom: mapInstance.getZoom(), okey: originKey() }); });
  }
  L.tileLayer(MAP_CONFIG.tileUrl,{maxZoom:18,attribution:MAP_CONFIG.attribution,updateWhenIdle:true}).addTo(mapInstance);
  drawMapOverlays();
  if (state.screen === 'results') mapInstance.on('move', updateOffscreenGuides);
}
let originMarker = null;
/* 地図の重ね物（出発地点の印・施設の印・画面外ガイド）だけを描く。地図本体の作り直しと分けてあるのは、
   GPS追随の更新で本体を保ったまま重ね物だけを描き直せるようにするため（2026-11-29）。 */
function drawMapOverlays() {
  if (!mapInstance) return;
  const L = window.L;
  if (state.origin) originMarker = L.circleMarker([state.origin.lat,state.origin.lon],{radius:7,color:'#1a4a90',fillColor:'#4c85d0',fillOpacity:1}).addTo(mapInstance).bindPopup(esc(centerName()));
  if (state.screen === 'origin') {
    mapInstance.on('click', ev => { const c=ev.latlng; stopGpsWatch(); invalidatePendingGpsRequest(); state.origin={kind:'map_tap',lat:c.lat,lon:c.lng,label:'地図で選んだ地点',selectedAt:new Date().toISOString()}; saveOrigin(); state.originMessage='地図上の地点を出発地点に設定しました。'; const proceededTap = proceedPendingIntent(); if (!proceededTap) { back(); trackSearchAfterOriginChange(); } });
    return;
  }
  const grouped = new Map();
  for (const x of candidateView()) { if (!grouped.has(x.s.facility)) grouped.set(x.s.facility,[]); grouped.get(x.s.facility).push(x); }
  for (const [facility,items] of grouped) {
    const ent=FACILITY_ENTRANCES[facility], at=ent||FACILITY_POINTS[facility];
    if (!at) continue;
    const pinKind = pinKindForItems(items);
    const color = PIN_COLORS[pinKind];
    const spotsHtml=items.map(x=>`<button class="map-spot" data-action="detail" data-id="${esc(x.s.id)}">${esc(x.s.name)} · ${x.e.kind==='A'?'条件に一致':x.e.kind==='B'?'一部未確認':'条件を広げると候補'}（タップで詳細）</button>`).join('');
    /* タップ当たり範囲（UIチェックリスト A1-3、決定48パッケージ1）: 見た目のピンの
       下に透明な大きい円を当たり判定専用に敷き、入口ピンで直径60px・代表点で
       52pxまで広げる。見た目（ピンの大きさ・色・不透明度）は変えない。 */
    const hitMarker = L.circleMarker([at.lat,at.lon],{radius:ent?30:26,stroke:false,fillColor:color,fillOpacity:0}).addTo(mapInstance);
    facilityHitMarkers.set(facility,hitMarker);
    /* 見た目のピン（項目8b）: divIcon が使える環境では形つきピン（A=丸／B=三角／
       C=四角）にし、使えない環境（テストスタブ等）では従来の circleMarker に落とす。
       入口／代表点の区別（大きさ・不透明度）は両経路で維持する。 */
    const pinIcon = typeof L.marker === 'function' ? makePinIcon(pinKind, !!ent, false) : null;
    const marker = pinIcon
      ? L.marker([at.lat,at.lon],{icon:pinIcon}).addTo(mapInstance)
      : ent
        ? L.circleMarker([at.lat,at.lon],{radius:16,color,fillColor:color,fillOpacity:.88,weight:3}).addTo(mapInstance)
        : L.circleMarker([at.lat,at.lon],{radius:12,color,fillColor:color,fillOpacity:.55,weight:2.5}).addTo(mapInstance);
    marker.bindPopup(ent
      ? `<strong>${esc(facility)} 入口</strong><br>${spotsHtml}`
      : `<strong>${esc(facility)}</strong><br>${spotsHtml}`);
    facilityMarkers.set(facility,marker);
    markerBaseStyles.set(facility, ent ? { radius: 16, weight: 3, fillOpacity: .88, kind: pinKind, ent: true } : { radius: 12, weight: 2.5, fillOpacity: .55, kind: pinKind, ent: false });
    const onPinClick = () => {
      selectFacilityMarker(facility);
      const first = items.map(x => x.s.id).find(id => document.getElementById(`card-${id}`));
      if (first) { highlightCard(first, true); return; }
      /* 対象カードが初期表示の外にある場合は、そのセクションを対象の位置まで
         広げて再描画してからハイライトする。再描画は Leaflet のイベント処理が
         終わってから行う（処理中の地図破棄を避ける）。 */
      const secRank = { a: 0, b: 1, c: 2 };
      const target = items.map(x => cardIndex.get(x.s.id)).filter(Boolean)
        .sort((p, q) => (secRank[p.sec] - secRank[q.sec]) || (p.idx - q.idx))[0];
      if (!target) return;
      setTimeout(() => {
        const caps = sectionCaps();
        if (caps[target.sec] <= target.idx) caps[target.sec] = target.idx + 1;
        render();
        selectFacilityMarker(facility);
        const shown = items.map(x => x.s.id).find(id => document.getElementById(`card-${id}`));
        if (shown) highlightCard(shown, true);
      }, 0);
    };
    if (marker.on) marker.on('click', onPinClick);
    /* 当たり判定の円をタップした場合も、見た目のピンをタップした場合と同じ
       動き（選択＋カードのハイライト）にし、あわせて見た目のピンのポップアップ
       を開く（当たり判定の円自体にはポップアップを持たせない）。 */
    if (hitMarker.on) hitMarker.on('click', () => { onPinClick(); if (marker.openPopup) marker.openPopup(); });
  }
  guideTargets = [];
  const seenFac = new Set();
  for (const x of sortCandidates(candidateView().filter(x => x.e.kind === 'A')).slice(0, INITIAL_CAP)) {
    if (seenFac.has(x.s.facility)) continue;
    seenFac.add(x.s.facility);
    const at = entrance(x.s) || (typeof FACILITY_POINTS !== 'undefined' ? FACILITY_POINTS[x.s.facility] : null);
    if (at) guideTargets.push({ facility: x.s.facility, at });
  }
  updateOffscreenGuides();
}
function refreshMapOverlays() {
  if (!mapInstance) return;
  if (originMarker) { try { mapInstance.removeLayer(originMarker); } catch (e) {} originMarker = null; }
  for (const m of facilityMarkers.values()) { try { mapInstance.removeLayer(m); } catch (e) {} }
  for (const m of facilityHitMarkers.values()) { try { mapInstance.removeLayer(m); } catch (e) {} }
  facilityMarkers.clear(); facilityHitMarkers.clear(); markerBaseStyles.clear(); guideTargets = [];
  drawMapOverlays();
}
function announceScreen() {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  const el = document.getElementById('sr-announcer');
  if (!el || typeof app.querySelector !== 'function') return;
  const sc = app.querySelector('.sheet-count'), h = app.querySelector('h1');
  const text = sc ? sc.textContent : h ? h.textContent : '';
  if (text) { el.textContent = ''; el.textContent = text; }
}
function focusOriginPrompt() {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
  const btn = document.querySelector('.origin-prompt [data-action="geolocate"]');
  if (btn && typeof btn.focus === 'function') btn.focus();
}
function showToast(message) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function' || !document.body) return;
  let t = document.getElementById('yasumiru-toast');
  if (!t) { t = document.createElement('div'); t.id = 'yasumiru-toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = message;
  if (t.classList) {
    t.classList.remove('toast-out');
    t.classList.remove('show');
    void t.offsetWidth; // 出現アニメーションを毎回はじめから再生するための再描画
    t.classList.add('show');
  }
  if (showToast._timer) clearTimeout(showToast._timer);
  if (showToast._outTimer) clearTimeout(showToast._outTimer);
  showToast._outTimer = setTimeout(() => { if (t.classList) t.classList.add('toast-out'); }, 1550);
  showToast._timer = setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 1800);
}
render = function () {
  // 起動できた印（決定5の受け皿の表示条件）: 検索画面が描画できたら印を立て、
  // 受け皿（#boot-fallback）が既に出ていた場合も隠し直す。受け皿は印が無い
  // ときだけ出るので、読み込みの遅さで誤って出続けることはない。
  if (typeof window !== 'undefined') window.__sugumiruBooted = true;
  if (typeof document !== 'undefined' && typeof document.getElementById === 'function') { const bf = document.getElementById('boot-fallback'); if (bf) bf.hidden = true; }
  // GPS追随の更新（gpsLightRefresh）では、地図本体とシートのスクロール位置を保ったまま描き直す。
  // 地図を毎回作り直すと、読み直しの瞬間に画面が崩れて見えるため（2026-11-29 実地所見への対応）。
  const light = gpsLightRefresh && state.screen === 'results' && !!mapInstance;
  gpsLightRefresh = false;
  const savedMapNode = light && typeof document !== 'undefined' && typeof document.getElementById === 'function' ? document.getElementById('map') : null;
  const sheetBefore = light && typeof document !== 'undefined' && typeof document.getElementById === 'function' ? document.getElementById('sheetBody') : null;
  const savedScroll = sheetBefore && typeof sheetBefore.scrollTop === 'number' ? sheetBefore.scrollTop : null;
  if (mapInstance && !light) { mapInstance.remove(); mapInstance=null; facilityMarkers.clear(); facilityHitMarkers.clear(); markerBaseStyles.clear(); guideTargets = []; }
  if (state.screen === 'settings') { app.innerHTML=renderSettings(); window.scrollTo(0,0); }
  else if (state.screen === 'origin' || state.screen === 'route') { app.innerHTML=state.screen==='origin'?renderOrigin():renderRoute(); window.scrollTo(0,0); }
  else wp8Render();
  let adopted = false;
  if (light && savedMapNode && typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    const placeholder = document.getElementById('map');
    if (placeholder && placeholder !== savedMapNode && typeof placeholder.replaceWith === 'function') { placeholder.replaceWith(savedMapNode); adopted = true; }
    else if (placeholder === savedMapNode) adopted = true;
  }
  if (adopted) {
    refreshMapOverlays();
    if (mapInstance && typeof mapInstance.invalidateSize === 'function') mapInstance.invalidateSize();
  } else if (state.screen === 'origin' || state.screen === 'results') {
    if (mapInstance) { try { mapInstance.remove(); } catch (e) {} mapInstance=null; facilityMarkers.clear(); facilityHitMarkers.clear(); markerBaseStyles.clear(); guideTargets = []; }
    initMap();
  }
  if (state.screen === 'results') { attachSheet(); pinResultsScroll(); }
  if (adopted && savedScroll !== null && typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    const b = document.getElementById('sheetBody');
    if (b) { b.scrollTop = savedScroll; if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { const b2 = document.getElementById('sheetBody'); if (b2 && state.screen === 'results') b2.scrollTop = savedScroll; }); }
  }
  // 結果画面が描かれるたびに、GPS追随の移動判定の基準を「いま描かれた出発地点」に合わせる
  if (state.screen === 'results' && state.origin && state.origin.kind === 'gps') gpsRenderedOrigin = { lat: state.origin.lat, lon: state.origin.lon };
  announceScreen();
  if (pendingIntent) focusOriginPrompt();
};
// 現在地の追随（2026-11-29 本人指示でリアルタイム反映に変更）:
// 現在地を出発地点にしたら、移動に合わせて watchPosition で自動更新する。
// 別の出発地点（プリセット・エリア）を選んだら追随は止まる。
let gpsWatchId = null;
let gpsLightRefresh = false;
let gpsLastRerenderAt = 0;
let gpsRenderedOrigin = null;
let gpsRequestSeq = 0;
function invalidatePendingGpsRequest() {
  gpsRequestSeq++; // 保留中の現在地取得（一回限り）が、後から選んだ出発地点を上書きしないようにする
}
function stopGpsWatch() {
  gpsRenderedOrigin = null;
  if (gpsWatchId === null) return;
  if (typeof navigator !== 'undefined' && navigator.geolocation && typeof navigator.geolocation.clearWatch === 'function') {
    try { navigator.geolocation.clearWatch(gpsWatchId); gpsWatchId = null; } catch (e) { /* 解除できない場合はIDを保持し、二重登録を防ぐ */ }
  } else {
    gpsWatchId = null;
  }
}
function startGpsWatch() {
  if (gpsWatchId !== null) return true;
  if (typeof navigator === 'undefined' || !navigator.geolocation || typeof navigator.geolocation.watchPosition !== 'function') return false;
  gpsWatchId = navigator.geolocation.watchPosition(pos => {
    if (!state.origin || state.origin.kind !== 'gps') { stopGpsWatch(); return; }
    const { latitude, longitude, accuracy } = pos.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(accuracy) || accuracy > 200) return;
    // 移動量は「いまの結果が描かれた出発地点」から測る（少しずつずれても累積で判定できるように）
    const base = gpsRenderedOrigin || state.origin;
    const moved = haversine(base, { lat: latitude, lon: longitude });
    state.origin = { kind: 'gps', lat: latitude, lon: longitude, accuracyM: accuracy, label: `現在地（精度約${Math.round(accuracy)}m）`, selectedAt: new Date().toISOString() };
    // 結果画面では、10m以上動いたら再検索する（連続再描画を避けるため3秒に1回まで。
    // 間引きで見送った場合は gpsRenderedOrigin を更新しないので、次の更新で再判定される）
    if (moved >= 10 && state.screen === 'results') {
      const now = Date.now();
      if (now - gpsLastRerenderAt >= 3000) { gpsLastRerenderAt = now; gpsRenderedOrigin = { lat: latitude, lon: longitude }; saveOrigin(); gpsLightRefresh = true; render(); }
    } else if (state.screen !== 'results') {
      // 結果画面でない間は基準を最新に追随させる（結果画面では再描画した時だけ基準を進める）
      gpsRenderedOrigin = { lat: latitude, lon: longitude };
    }
  }, () => { stopGpsWatch(); }, { enableHighAccuracy: true, maximumAge: 1000 });
  return true;
}
function useGeolocation() {
  state.originMessage='現在地を取得しています…'; render();
  if (!navigator.geolocation) { state.originMessage='このブラウザでは現在地を取得できませんでした。エリアを選ぶと、その周辺から探せます。'; enter('origin'); return; }
  const mySeq = ++gpsRequestSeq;
  navigator.geolocation.getCurrentPosition(pos => {
    if (mySeq !== gpsRequestSeq) return; // 取得中に別の出発地点が選ばれたら、この結果は使わない
    const {latitude,longitude,accuracy}=pos.coords;
    if (!Number.isFinite(latitude)||!Number.isFinite(longitude)||!Number.isFinite(accuracy)||accuracy>200) { state.originMessage='現在地の精度が低く、中心にできませんでした。エリアを選ぶと、その周辺から探せます。'; enter('origin'); return; }
    state.origin={kind:'gps',lat:latitude,lon:longitude,accuracyM:accuracy,label:`現在地（精度約${Math.round(accuracy)}m）`,selectedAt:new Date().toISOString()}; saveOrigin();
    gpsRenderedOrigin = { lat: latitude, lon: longitude };
    const following = startGpsWatch();
    state.originMessage=following?'現在地を中心に設定しました。移動すると自動で更新されます。':'現在地を中心に設定しました。'; const proceededGeo = proceedPendingIntent(); if (!proceededGeo) { if (state.screen === 'origin') back(); else render(); trackSearchAfterOriginChange(); }
  }, (err) => { if (mySeq !== gpsRequestSeq) return; if (err && err.code === 1) { /* PERMISSION_DENIED: 拒否済みの人には専用案内を出す */ state.originMessage=GEO_DENIED_MESSAGE; } else { state.originMessage='現在地を取得できませんでした（位置情報が許可されていないか、電波の届きにくい場所の可能性があります）。エリアを選ぶと、その周辺から探せます。'; } enter('origin'); }, {enableHighAccuracy:false,timeout:8000,maximumAge:0});
}
/* 再訪時のGPS自動更新（2027-01-02）: 復元した中心がGPS（前回の現在地）のとき
   だけ、開いた直後に新しい位置を取り直す。許可の状態は Permissions API で
   先に見て、拒否済みなら取得試行自体をしない（開いた直後に案内文で画面を
   邪魔しないため。案内は現在地ボタンを押したときの専用文が出す）。
   未決定の場合は取得試行がそのままブラウザの許可カードになる。
   Permissions API が無い環境では取得試行に直接入り、拒否・失敗は無言で
   終わる（前回の現在地のまま）。取得中に利用者が別の出発地点を選んだら、
   その選択を上書きしない。 */
function refreshRestoredGpsOrigin() {
  const o = state.origin;
  if (!o || o.kind !== 'gps' || !o.restored) return;
  if (typeof navigator === 'undefined' || !navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function') return;
  /* 順序番号は入口で同期的に採番する。権限確認（Permissions API）の完了を
     待つ間に利用者が別の出発地点を選ぶ（invalidatePendingGpsRequest）と
     番号が進むため、確認完了後に attempt が動いても番号照合で弾け、
     確認待ちの間の無効化が効く。現在地ボタン（useGeolocation）も採番する
     ため、待ちの間に押された場合もそちらが優先される。 */
  const mySeq = ++gpsRequestSeq;
  const attempt = () => {
    if (mySeq !== gpsRequestSeq) return; // 確認待ちの間に別の操作があったら取得自体を始めない
    navigator.geolocation.getCurrentPosition(pos => {
      if (mySeq !== gpsRequestSeq) return; // 取得中に現在地ボタン等の新しい取得が始まったら、そちらを優先する
      if (!state.origin || state.origin.kind !== 'gps') return; // 取得中に別の出発地点が選ばれたら上書きしない
      const { latitude, longitude, accuracy } = pos.coords;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(accuracy) || accuracy > 200) return; // 精度が低い場合は前回の現在地のまま
      state.origin = { kind: 'gps', lat: latitude, lon: longitude, accuracyM: accuracy, label: `現在地（精度約${Math.round(accuracy)}m）`, selectedAt: new Date().toISOString() };
      saveOrigin();
      gpsRenderedOrigin = { lat: latitude, lon: longitude };
      startGpsWatch();
      render();
    }, () => { /* 拒否・失敗時は前回の現在地のままにする */ }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 0 });
  };
  if (typeof navigator !== 'undefined' && navigator.permissions && typeof navigator.permissions.query === 'function') {
    let queryPromise = null;
    try { queryPromise = navigator.permissions.query({ name: 'geolocation' }); } catch (e) { /* 同期例外時は取得試行へフォールバックする（Promise 拒否の扱いに合わせる） */ attempt(); return; }
    queryPromise.then(st => { if (st && st.state === 'denied') return; attempt(); }).catch(() => attempt());
  } else {
    attempt();
  }
}
app.addEventListener('click', ev => {
  const sbtn = ev.target.closest('[data-action="settings"],[data-action="toggleIntent"]');
  if (sbtn) { const sa=sbtn.dataset.action; if (sa==='settings') return enter('settings'); if (sa==='toggleIntent') { const id=sbtn.dataset.id; if (state.hiddenIntents.has(id)) state.hiddenIntents.delete(id); else { if (Object.keys(INTENTS).filter(x=>!state.hiddenIntents.has(x)).length<=1) return; state.hiddenIntents.add(id); } saveHiddenIntents(); return render(); } }
  const btn=ev.target.closest('[data-action]'); if (!btn) return;
  const {action:a,id,key}=btn.dataset;
  if (a==='intent' && state.screen==='home' && !state.origin) { ev.stopImmediatePropagation(); pendingIntent = id; state.originMessage=`「${INTENTS[id].label}」で探します。中心にする場所を選んでください（選ぶのは最初だけです）。`; enter('origin'); return; }
  if (a==='originPromptCancel') { ev.stopImmediatePropagation(); const backTo = pendingIntent; pendingIntent = null; render(); if (backTo && typeof document !== 'undefined' && typeof document.querySelector === 'function') { const b = document.querySelector(`button.intent[data-id="${backTo}"]`); if (b && typeof b.focus === 'function') b.focus(); } return; }
  if (a==='detail' && state.screen==='results') { const b=document.getElementById('sheetBody'); if (b && typeof b.scrollTop==='number') { state.resultsView = Object.assign(state.resultsView || {}, { intent: state.intent, scroll: b.scrollTop, sig: resultsScrollSig() }); } return; }
  if (!['geolocate','manualOrigin','preset','areaPick','selectCard','focusMap','goUse','usageConfirm','toggleSheet','resetFilters','intentMenu','recenter','showMore','walkSet','facilityPick','sortSet','focusFacility','focusArea'].includes(a)) return;
  ev.stopImmediatePropagation();
  if (a==='walkSet') { const n = Number(btn.dataset.minutes); if ([5, 10, 15].includes(n)) { state.walkMinutes = n; const r = render(); /* 決定83: 徒歩分数の変更も結果集合が変わる操作として数える */ analyticsCall('trackSearch'); return r; } return render(); }
  if (a==='sortSet') { const m = btn.dataset.mode; if (m==='recommended'||m==='distance') { state.sortMode = m; saveSortMode(); } return render(); }
  if (a==='showMore') { const caps = sectionCaps(); const sec = btn.dataset.section; if (caps[sec]) caps[sec] += SECTION_CAP; return render(); }
  if (a==='intentMenu') { intentMenuOpen = !intentMenuOpen; const menu = document.getElementById('intentMenu'); if (menu) { menu.hidden = !intentMenuOpen; btn.setAttribute('aria-expanded', String(intentMenuOpen)); } return; }
  if (a==='toggleSheet') { if (suppressSheetClick) return; sheetOpen=!sheetOpen; const sheet=document.getElementById('resultSheet'); if (sheet) { sheet.classList.toggle('open',sheetOpen); btn.setAttribute('aria-expanded',String(sheetOpen)); const label=btn.querySelector('.sheet-toggle'); if (label) label.textContent=sheetOpen?'閉じる':'一覧を広げる'; } return; }
  if (a==='resetFilters') { state.filters=Object.fromEntries(Object.keys(CONDS).map(k=>[k,'off'])); state.priceMode='includePaid'; state.relaxed=new Set(); const r=render(); /* 決定83: 条件のリセットも結果集合が変わる操作として数える */ analyticsCall('trackSearch'); return r; }
  if (a==='recenter') { if (mapInstance && state.origin) { mapInstance.setView([state.origin.lat, state.origin.lon], Math.max(mapInstance.getZoom(), 15)); showToast(state.origin.kind === 'gps' ? '現在地に戻りました' : `${centerName()}に戻りました`); } else { showToast('中心に戻れませんでした'); } return; }
  if (a==='facilityPick') { const at=(typeof FACILITY_ENTRANCES!=='undefined'&&FACILITY_ENTRANCES[key])||(typeof FACILITY_POINTS!=='undefined'&&FACILITY_POINTS[key]); if (!at) return; stopGpsWatch(); invalidatePendingGpsRequest(); state.origin={kind:'facility',name:key,lat:at.lat,lon:at.lon,label:key,selectedAt:new Date().toISOString()}; saveOrigin(); state.originMessage=''; if (proceedPendingIntent()) return; if (state.screen==='results') { const rr=render(); analyticsCall('trackSearch'); return rr; } if (state.screen==='home') { state.originMessage=`${key}を中心に設定しました。用途を選ぶと、その周辺のスポットが出ます。`; return render(); } back(); trackSearchAfterOriginChange(); return; }
  if (a==='focusFacility') { const inp=document.getElementById('facilitySearch'); if (inp) { inp.scrollIntoView({behavior:'smooth',block:'center'}); if (inp.focus) inp.focus({preventScroll:true}); } else return enter('origin'); return; }
  if (a==='focusArea') { const inp=document.getElementById('areaFilter'); if (inp) { inp.scrollIntoView({behavior:'smooth',block:'center'}); if (inp.focus) inp.focus({preventScroll:true}); } else return enter('origin'); return; }
  if (a==='geolocate') return useGeolocation();
  if (a==='manualOrigin') return enter('origin');
  if (a==='preset') { const at=FACILITY_ENTRANCES[key]; if (!at) return; stopGpsWatch(); invalidatePendingGpsRequest(); state.origin={kind:'preset',lat:at.lat,lon:at.lon,label:MANUAL_PRESETS.find(p=>p.facility===key)?.label||key,selectedAt:new Date().toISOString()}; saveOrigin(); state.originMessage='中心を設定しました。'; const proceededOrigin = proceedPendingIntent(); if (!proceededOrigin) { back(); trackSearchAfterOriginChange(); } return; }
  if (a==='areaPick') { const at=(typeof AREA_ANCHORS!=='undefined')?AREA_ANCHORS[key]:null; if (!at) return; stopGpsWatch(); invalidatePendingGpsRequest(); state.origin={kind:'area',name:key,lat:at.lat,lon:at.lon,label:areaOriginLabel(key),selectedAt:new Date().toISOString()}; saveOrigin(); recordRecentArea(key); state.originMessage='中心を設定しました。'; const proceededOrigin = proceedPendingIntent(); if (!proceededOrigin) { back(); trackSearchAfterOriginChange(); } return; }
  if (a==='selectCard') { highlightCard(id, true); const spot=SPOTS.find(s=>s.id===id); if (spot) selectFacilityMarker(spot.facility); return; }
  if (a==='focusMap') { const spot=SPOTS.find(s=>s.id===id), marker=spot&&facilityMarkers.get(spot.facility); highlightCard(id, false); if (spot) selectFacilityMarker(spot.facility); if (marker&&mapInstance) { marker.openPopup(); mapInstance.panTo(marker.getLatLng()); document.getElementById('map').scrollIntoView({behavior:'smooth',block:'center'}); } return; }
  if (a==='goUse') return enter('route');
  if (a==='usageConfirm') { state.confirmation=null; return enter('confirm'); }
}, true);
/* 再訪時は前回の中心を復元する（6-2）。保存が無い・壊れている場合は従来どおり
   未設定から始める。復元した中心がGPSの場合は、開いた直後に最新の現在地への
   更新を試みる（refreshRestoredGpsOrigin）。 */
if (!state.origin) { const savedOrigin = loadSavedOrigin(); if (savedOrigin) state.origin = savedOrigin; }
render();
refreshRestoredGpsOrigin();

/* ===== 入り口まわり（決定55・56・57＋決定58・59・60、UIパッケージ1.5）ここから =====
   中心は裏側の仕組みとし、表には「出発地点」という言葉も設定手順も出さない。
   入り口は用途グリッド（主役）と施設名検索（補助）だけに一本化し（決定60）、
   「現在地で探す／エリアで探す」の単独ボタンは置かない。場所の選択は、用途を
   押した後の段（決定59）に集約される。施設名検索で施設を選んだ場合は、その
   施設が中心になるだけで、用途はグリッドで選ぶ。既定用途の仮置き（前回の
   用途、無ければ「休みたい」）は置かない（前回の用途の記録だけは残す）。 */
function saveLastIntent(id) { try { localStorage.setItem('yasumiru.lastIntent', id); } catch (e) {} }
/* 中心名の表示ルール: 引ける場合だけ出す。エリアはエリア名、現在地は
   「現在地周辺」（復元した前回の現在地はその旨を出す）、施設は施設名。 */
function centerName() {
  const o = state.origin; if (!o) return '中心は未設定';
  if (o.kind === 'gps') return o.restored ? '前回の現在地' : '現在地周辺';
  if (o.kind === 'area') { let n = o.name || o.label || ''; n = n.replace(/（中心：.*）$/, '').replace(/エリア$/, ''); return n || 'エリア'; }
  if (o.kind === 'facility' || o.kind === 'preset') return o.name || o.label || '施設';
  return o.label || '中心';
}
function facilitySearchHtml() {
  return `<section class="facility-search"><h2>施設名で探す</h2><p class="muted">行きたい施設が決まっている人向けです。施設名を入れると、その施設を中心に周辺を探せます。</p><div class="voice-row"><input type="search" id="facilitySearch" class="facility-search-input" placeholder="施設名を入力（例：イオンモール）" aria-label="施設名で探す">${voiceButtonHtml('facilitySearch', '音声で施設名を入力')}</div><p class="voice-status" data-voice-status="facilitySearch" role="status" hidden></p><div class="facility-candidates" id="facilityCandidates"></div></section>`;
}
/* 施設名検索: 実データ（SPOTS）から施設の一覧を作り、名前の一部で候補を出す。
   候補には施設名＋エリア名を併記する。中心にできるのは、入口か代表点の
   座標がある施設だけ（座標が無い施設は候補に出さない）。 */
let facilityIndexCache = null;
function facilityIndex() {
  if (facilityIndexCache) return facilityIndexCache;
  const m = new Map();
  for (const s of SPOTS) {
    if (!s.facility) continue;
    let e = m.get(s.facility);
    if (!e) { e = { facility: s.facility, areas: new Set(), names: new Set() }; m.set(s.facility, e); }
    if (s.area) e.areas.add(s.area);
    if (s.name) e.names.add(s.name);
  }
  facilityIndexCache = [...m.values()].filter(e => (typeof FACILITY_ENTRANCES !== 'undefined' && FACILITY_ENTRANCES[e.facility]) || (typeof FACILITY_POINTS !== 'undefined' && FACILITY_POINTS[e.facility]));
  return facilityIndexCache;
}
function facilityCandidates(q) {
  q = String(q || '').trim(); if (!q) return [];
  const out = [];
  for (const e of facilityIndex()) {
    if (e.facility.includes(q) || [...e.names].some(n => n.includes(q))) { out.push(e); if (out.length >= 8) break; }
  }
  return out;
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('input', ev => {
    if (ev.target && ev.target.id === 'facilitySearch') {
      const box = document.getElementById('facilityCandidates'); if (!box) return;
      const list = facilityCandidates(ev.target.value);
      /* 決定83: 施設名検索のワードを数える（仕様書 第2.5項） */
      try { const a = window.SugumiruAnalytics; if (a && a.noteWord) a.noteWord('facility', ev.target.value, list.length); } catch (e) {}
      box.innerHTML = list.length
        ? list.map(e => `<button class="facility-candidate" data-action="facilityPick" data-key="${esc(e.facility)}"><strong>${esc(e.facility)}</strong><small>${esc([...e.areas].map(a => a + 'エリア').join('、'))}</small></button>`).join('')
        : (ev.target.value.trim() ? '<div class="zero uncovered facility-none-block" role="status"><h2>その名前の施設は見つかりませんでした</h2><p>公式情報で確認できた施設だけを掲載しているため、まだ収録していない場合があります。名称の一部で探し直すか、エリアや現在地から探せます。</p><div class="options"><button class="option" data-action="focusArea">エリアから選ぶ →</button><button class="option" data-action="geolocate">現在地で探す →</button></div></div>' : '');
    }
  });
}
/* 音声入力（2026-12-19 本人指示）: 検索欄の横のマイクボタン。ブラウザ内蔵の
   音声認識（SpeechRecognition）を使い、対応ブラウザでのみボタンを出す
   （非対応では voiceButtonHtml が空文字を返し、ボタン自体が出ない）。
   授乳・おむつ替えなど手が離せない場面でも施設名・エリア名を声で入れる
   ためのもの。認識結果は通常の入力と同じ input イベントで流すので、
   既存の検索（施設の候補表示・エリアの絞り込み）がそのまま動く。
   許可拒否・聞き取り失敗のときは検索を壊さず、対象欄の下に短い案内を出す。 */
function voiceCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}
function voiceButtonHtml(targetId, label) {
  if (!voiceCtor()) return '';
  return `<button type="button" class="voice-btn" data-action="voiceInput" data-target="${targetId}" aria-label="${label}" aria-pressed="false">🎤</button>`;
}
let voiceRec = null;
let voiceTargetId = null;
let voiceError = '';
let voiceStopping = false;
function voiceStatusEl(targetId) {
  return (typeof document !== 'undefined' && document.querySelector) ? document.querySelector(`.voice-status[data-voice-status="${targetId}"]`) : null;
}
function voiceResetUi(message) {
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  document.querySelectorAll('.voice-btn').forEach(b => { b.classList.remove('listening'); b.setAttribute('aria-pressed', 'false'); });
  if (voiceTargetId) { const p = voiceStatusEl(voiceTargetId); if (p) { p.textContent = message || ''; p.hidden = !message; } }
}
function voiceStart(targetId) {
  const Ctor = voiceCtor(); if (!Ctor) return;
  const input = document.getElementById(targetId); if (!input) return;
  voiceTargetId = targetId; voiceError = ''; voiceStopping = false;
  let rec;
  try { rec = new Ctor(); } catch (e) { voiceResetUi('音声入力を利用できませんでした。'); voiceTargetId = null; return; }
  voiceRec = rec;
  rec.lang = 'ja-JP'; rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 1;
  rec.onresult = ev => {
    let text = '';
    for (let i = 0; i < ev.results.length; i++) { const r = ev.results[i]; if (r && r[0]) text += r[0].transcript; }
    const el = document.getElementById(voiceTargetId);
    if (el && text) { el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); }
  };
  rec.onerror = ev => {
    const code = ev && ev.error;
    if (code === 'not-allowed' || code === 'service-not-allowed') voiceError = 'マイクの使用が許可されませんでした。ブラウザの設定でマイクを許可してから、もう一度お試しください。';
    else if (code === 'no-speech') voiceError = '声が聞き取れませんでした。もう一度お試しください。';
    else if (code === 'aborted') voiceError = '';
    else voiceError = '音声入力を利用できませんでした。';
    /* 案内は onend を待たずその場で出す（onend が発火しない実装でも案内が表示されるように） */
    const p = voiceStatusEl(voiceTargetId); if (p && voiceError) { p.textContent = voiceError; p.hidden = false; }
  };
  rec.onend = () => { if (voiceRec !== rec) return; const msg = voiceError; voiceRec = null; voiceError = ''; voiceStopping = false; voiceResetUi(msg); voiceTargetId = null; };
  /* 聞き取り中はボタンの見た目（listening）と aria-pressed で状態を示し、
     対象欄の下にも文で出す（読み上げでも role="status" で伝わる） */
  document.querySelectorAll('.voice-btn').forEach(b => { const on = b.dataset.target === targetId; b.classList.toggle('listening', on); b.setAttribute('aria-pressed', String(on)); });
  const p = voiceStatusEl(targetId); if (p) { p.textContent = '聞き取り中です。話してください。'; p.hidden = false; }
  try { rec.start(); } catch (e) { if (voiceRec === rec) { voiceRec = null; voiceResetUi('音声入力を利用できませんでした。'); voiceTargetId = null; } }
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-action="voiceInput"]');
    if (!b) return;
    /* 聞き取り中にもう一度押したら止める（トグル）。停止処理中の連打は無視する */
    if (voiceRec) { if (!voiceStopping) { voiceStopping = true; try { voiceRec.stop(); } catch (e) { /* stop 自体が失敗したら認識は終わったものとして状態を初期化する（以後ボタンが効かなくなるのを防ぐ。遅れて来た onend はガードで無効化される） */ voiceRec = null; voiceError = ''; voiceStopping = false; voiceResetUi(''); voiceTargetId = null; } } return; }
    voiceStart(b.dataset.target);
  });
}
/* 地方ジャンプ: エリア選択の地方チップを押すと、その地方の見出しまで
   スクロールする（長い一覧をスクロールし切らなくても届くように）。 */
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-action="regionJump"]');
    if (!b) return;
    const el = document.getElementById(b.dataset.target);
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  });
}
/* 都道府県の開閉（2026-12-07 本人指示）: エリア一覧は初期表示では都道府県
   だけを出し、見出しのボタンを押すとその都道府県のエリアが開く。開閉状態は
   aria-expanded で読み上げにも伝える。 */
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-action="prefToggle"]');
    if (!b) return;
    const body = document.getElementById(b.getAttribute('aria-controls'));
    if (!body) return;
    const open = body.hidden;
    body.hidden = !open;
    b.setAttribute('aria-expanded', String(open));
  });
}
/* ===== 入り口まわり ここまで ===== */
/* 起動時の描き直し: app.js の初回描画は app.js 自前の画面で描かれるため、
   wp9.js の読み込み後に、包み直した render で最終版の画面に描き直す */
render();
