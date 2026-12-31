/* 決定83 利用状況計測モジュール（仕様書: work/decision83-analytics-spec.md）
 *
 * 数えるのは4種類だけ：検索の集計・スポット詳細の閲覧数・サイト内
 * 検索ワード・流入元ドメイン。個人を識別する識別子は作らない。
 * 検索と詳細閲覧には、到達率（初回検索→詳細閲覧、登録簿 項目24）を
 * 数えるための印（first／reach）を付けることがある。印の状態は
 * ページを開いている間のメモリだけに持ち、識別子は送らない。
 * Cookie・localStorage・sessionStorage は計測のために読み書きしない。
 * IP アドレスや端末・ブラウザの情報は送らない。位置情報（座標）は
 * 送らず、GPS・地図タップ起点の検索ではエリアも送らない（決定85 Q1）。
 *
 * 本体の機能を妨げないことが最優先（仕様書 第5節）：このモジュール
 * の中で起きた例外は全てここで握りつぶす。送信は非同期の一括で、
 * 失敗したら再送せず黙って捨てる。設定が無い／無効の間は全体が
 * 何もしない（停止スイッチは analytics-config.js）。
 */
(function () {
  'use strict';

  var api = { trackSearch: function () {}, trackSpotView: function () {}, noteWord: function () {} };
  try {
    var cfg = (typeof window !== 'undefined' && window.SUGUMIRU_ANALYTICS_CONFIG) || null;
    if (!cfg || cfg.enabled !== true || !cfg.endpoint || !cfg.anonKey) {
      window.SugumiruAnalytics = null;
      return;
    }

    var MAX_QUEUE = 100;   /* メモリに貯める上限。超えたら古い分から捨てる */
    var BATCH = 20;        /* 1リクエスト最大20件（仕様書 第3.2項） */
    var FLUSH_MS = 4000;   /* まとめて送る間隔 */
    var WORD_DEBOUNCE_MS = 1200; /* 検索ワードは入力が止まってから送る */

    var queue = [];
    var flushTimer = null;

    function scheduleFlush() {
      if (flushTimer !== null) return;
      flushTimer = setTimeout(function () { flushTimer = null; flush(false); }, FLUSH_MS);
    }

    function enqueue(ev) {
      try {
        if (!ev) return;
        queue.push(ev);
        if (queue.length > MAX_QUEUE) queue.splice(0, queue.length - MAX_QUEUE);
        scheduleFlush();
      } catch (e) { /* 計測の例外は本体へ漏らさない */ }
    }

    function sendBatch(events, keepalive) {
      try {
        var opts = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': cfg.anonKey,
            'Authorization': 'Bearer ' + cfg.anonKey
          },
          body: JSON.stringify({ events: events })
        };
        if (keepalive) opts.keepalive = true;
        /* 応答内容は使わない。失敗したら、このバッチは捨てる（再送しない） */
        fetch(cfg.endpoint, opts).catch(function () {});
      } catch (e) { /* 捨てる */ }
    }

    function flush(keepalive) {
      try {
        if (flushTimer !== null) { clearTimeout(flushTimer); flushTimer = null; }
        while (queue.length > 0) {
          sendBatch(queue.splice(0, BATCH), keepalive);
        }
      } catch (e) { queue = []; }
    }

    /* ページを離れるとき・裏へ回ったときは、残りを投げっぱなしで送る */
    try {
      window.addEventListener('pagehide', function () { flush(true); });
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') flush(true);
      });
    } catch (e) {}

    /* ===== search（仕様書 第2.2項） ===== */

    function conditionsString() {
      var parts = [];
      try {
        var keys = Object.keys(state.filters || {})
          .filter(function (k) { return state.filters[k] && state.filters[k] !== 'off'; })
          .sort();
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i], mode = state.filters[k];
          var t = k + ':' + mode;
          if (mode === 'must' && state.relaxed && state.relaxed.has(k)) t += '+relaxed';
          if (k === 'walk') t += '@' + state.walkMinutes;
          parts.push(t);
        }
        /* 料金モードと行き先の種類も条件の一部として含める */
        parts.push('pricemode:' + state.priceMode);
        if (state.destCategory) parts.push('dest:' + state.destCategory);
      } catch (e) {}
      return parts.join(',');
    }

    function facilityAreaByPoint(o) {
      /* preset は施設名を origin に持たないため、入口・代表点の座標から
         施設名を引く（端末内のデータだけで行い、座標自体は送らない） */
      try {
        var maps = [];
        if (typeof FACILITY_ENTRANCES !== 'undefined') maps.push(FACILITY_ENTRANCES);
        if (typeof FACILITY_POINTS !== 'undefined') maps.push(FACILITY_POINTS);
        for (var m = 0; m < maps.length; m++) {
          for (var name in maps[m]) {
            var p = maps[m][name];
            if (p && p.lat === o.lat && p.lon === o.lon) return name;
          }
        }
      } catch (e) {}
      return null;
    }

    function searchArea() {
      var o = null;
      try { o = state.origin; } catch (e) {}
      if (!o || !o.kind) return { area: null, originKind: null };
      if (o.kind === 'gps' || o.kind === 'map_tap') {
        /* 座標も、座標から逆引きした地域名も送らない（決定85 Q1） */
        return { area: null, originKind: o.kind };
      }
      if (o.kind === 'area') return { area: o.name || null, originKind: 'area' };
      if (o.kind === 'facility' || o.kind === 'preset') {
        var name = o.name || facilityAreaByPoint(o);
        var area = null;
        if (name && typeof SPOTS !== 'undefined') {
          for (var i = 0; i < SPOTS.length; i++) {
            if (SPOTS[i].facility === name) { area = SPOTS[i].area || null; break; }
          }
        }
        return { area: area, originKind: o.kind };
      }
      return { area: null, originKind: null };
    }

    api.trackSearch = function () {
      try {
        if (typeof SPOTS === 'undefined' || typeof supportsIntent !== 'function' ||
            typeof evaluate !== 'function' || typeof state === 'undefined' || !state.intent) return;
        /* 件数は結果画面と同じ手順で数え直し、画面の数字と一致させる */
        var matched = 0, total = 0;
        var list = SPOTS.filter(supportsIntent);
        for (var i = 0; i < list.length; i++) {
          var kind = evaluate(list[i]).kind;
          if (kind === 'A') { matched++; total++; }
          else if (kind === 'B') { total++; }
        }
        var a = searchArea();
        var ev = {
          type: 'search',
          area: a.area,
          origin_kind: a.originKind,
          intent: state.intent,
          conditions: conditionsString(),
          result_total: total,
          result_matched: matched,
          zero: total === 0
        };
        /* 到達率の分母（項目24）：このページセッションで最初の検索にだけ
           first の印を付ける。印はメモリ内だけの状態で付け、保存しない */
        if (!sessFirstMarked) { ev.first = true; sessFirstMarked = true; }
        sessSearched = true;
        enqueue(ev);
      } catch (e) {}
    };

    /* ===== spot_view（仕様書 第2.3項） ===== */

    api.trackSpotView = function (spotId) {
      try {
        if (typeof spotId !== 'string' || !/^[a-z0-9-]{1,128}$/.test(spotId)) return;
        var ev = { type: 'spot_view', spot_id: spotId };
        /* 到達率の分子（項目24）：検索をした後に初めて詳細を開いたとき
           だけ reach の印を付ける（1セッション最大1回） */
        if (sessSearched && !sessReachMarked) { ev.reach = true; sessReachMarked = true; }
        enqueue(ev);
      } catch (e) {}
    };

    /* ===== 到達率（登録簿 項目24）のセッション内メモリ =====
       「初回検索→詳細閲覧の到達率」を、個人を識別する値を一切作らずに
       数えるための印。状態はページを開いている間のメモリだけに持ち、
       Cookie・localStorage・sessionStorage には書かない（決定83の原則
       どおり）。first／reach はどちらも1ページセッションに最大1回しか
       付かないため、到達率 = reach の件数 / first の件数 で出せる。 */
    var sessSearched = false;
    var sessFirstMarked = false;
    var sessReachMarked = false;

    /* ===== word_search（仕様書 第2.5項） ===== */

    var wordPending = {};  /* source -> {word, hitCount, timer} */
    var wordLastSent = {}; /* source -> 最後に送った正規化ワード */

    function normalizeWord(raw) {
      try {
        return String(raw == null ? '' : raw)
          .replace(/[\u0000-\u001f\u007f]/g, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 50);
      } catch (e) { return ''; }
    }

    api.noteWord = function (source, rawWord, hitCount) {
      try {
        if (source !== 'facility' && source !== 'area') return;
        var word = normalizeWord(rawWord);
        var prev = wordPending[source];
        if (prev && prev.timer !== null) { clearTimeout(prev.timer); prev.timer = null; }
        if (!word) { delete wordPending[source]; return; }
        var hits = (typeof hitCount === 'number' && isFinite(hitCount)) ? Math.max(0, Math.min(9, Math.floor(hitCount))) : 0;
        var entry = { word: word, hitCount: hits, timer: null };
        entry.timer = setTimeout(function () {
          try {
            if (wordLastSent[source] === entry.word) return; /* 同じ値の再送はしない */
            wordLastSent[source] = entry.word;
            enqueue({ type: 'word_search', source: source, word: entry.word, hit_count: entry.hitCount });
          } catch (e) {}
        }, WORD_DEBOUNCE_MS);
        wordPending[source] = entry;
      } catch (e) {}
    };

    /* ===== arrive（仕様書 第2.4項）。起動時に1回だけ ===== */

    try {
      var domain = '(direct)';
      var ref = '';
      try { ref = document.referrer || ''; } catch (e) {}
      if (ref) {
        try {
          var u = new URL(ref);
          var host = (u.hostname || '').toLowerCase().replace(/^www\./, '');
          if (host && host !== (location.hostname || '').toLowerCase()) {
            domain = host;
          } else {
            domain = ''; /* 自サイトからの移動は流入として数えない */
          }
        } catch (e) { domain = ''; }
      }
      if (domain) enqueue({ type: 'arrive', referrer_domain: domain });
    } catch (e) {}
  } catch (e) {
    /* モジュール全体の失敗でも本体は通常どおり動く */
    try { window.SugumiruAnalytics = null; } catch (e2) {}
    return;
  }
  window.SugumiruAnalytics = api;
})();
