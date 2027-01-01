/* W10 会員機能モジュール（設計書: work/w10-membership-design-20261203/design.md）
 *
 * 段5で index.html / app.js へ接続済み。
 *
 * 構成:
 *  - 履歴（設計書 第9節）: 端末内 localStorage のみ。サーバーへ送らない。
 *    会員・非会員を問わず使える。会員設定が無くても単独で動く。
 *  - 会員（認証・プロフィール・お気に入り）: Supabase を使う。
 *    member-config.js が未設定の間は無効（enabled: false）で、何もしない。
 *    Supabase の JS ライブラリは、設定がある場合にだけ CDN から遅延読み込みする。
 */
(function () {
  "use strict";

  var HISTORY_KEY = "sugumiru.history";
  var HISTORY_LIMIT = 50;
  /* Supabase JS は版を固定し、完全性検証（SRI）付きで読み込む
     （段5再レビュー指摘・中5）。ハッシュは jsDelivr 公式データAPIで取得した
     @supabase/supabase-js@2.120.0 の dist/umd/supabase.js の SHA-256
     （2026-12-07 実測）。 */
  var SUPABASE_CDN =
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";
  var SUPABASE_CDN_INTEGRITY =
    "sha256-Qdi7c0qBLEG4dqVb60EP6Be185EO/6LAyuUZnv3R5HQ=";

  /* ---------------- 履歴（端末内のみ・設計書 第9節） ---------------- */

  function readHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      var list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];
      /* 保存データの形を検証する。壊れた・細工されたデータでも落ちないよう、
         形の合う項目だけを残し、上限件数に切り詰める（段5再レビュー指摘・軽微12） */
      return list
        .filter(function (item) {
          return (
            item &&
            typeof item.spot_id === "string" &&
            typeof item.viewed_at === "string"
          );
        })
        .map(function (item) {
          return { spot_id: item.spot_id, viewed_at: item.viewed_at };
        })
        .slice(0, HISTORY_LIMIT);
    } catch (e) {
      return [];
    }
  }

  function writeHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, HISTORY_LIMIT)));
    } catch (e) {
      /* 保存できない環境では履歴を持たない（サイトの動作は妨げない） */
    }
  }

  var history = {
    /* スポットを見たことを記録する。同じスポットは最新の1件に寄せる。 */
    record: function (spotId) {
      if (!spotId) return;
      var list = readHistory().filter(function (item) {
        return item && item.spot_id !== spotId;
      });
      list.unshift({ spot_id: spotId, viewed_at: new Date().toISOString() });
      writeHistory(list);
    },
    list: function () {
      return readHistory();
    },
    clear: function () {
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch (e) {}
    }
  };

  /* ---------------- 表示時のエスケープ（設計書 第8節） ---------------- */

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------------- 会員（Supabase） ---------------- */

  var config = window.SUGUMIRU_MEMBER_CONFIG || {};
  var enabled = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  var clientPromise = null;

  function loadClient() {
    if (!enabled) return Promise.reject(new Error("member_not_configured"));
    if (clientPromise) return clientPromise;
    /* 失敗した Promise を保持しないための受け皿。失敗した時点で
       clientPromise をリセットし、次の呼び出しで読み込み直せるようにする */
    var holder = {};
    var p = new Promise(function (resolve, reject) {
      function fail(err) {
        if (clientPromise === holder.ref) clientPromise = null;
        reject(err);
      }
      function create() {
        if (!window.supabase || !window.supabase.createClient) {
          fail(new Error("supabase_library_unavailable"));
          return;
        }
        var client = window.supabase.createClient(
          config.supabaseUrl,
          config.supabaseAnonKey
        );
        watchAuthEvents(client);
        resolve(client);
      }
      if (window.supabase) {
        create();
        return;
      }
      var script = document.createElement("script");
      script.src = SUPABASE_CDN;
      script.integrity = SUPABASE_CDN_INTEGRITY;
      script.crossOrigin = "anonymous";
      script.onload = create;
      script.onerror = function () {
        fail(new Error("supabase_library_load_failed"));
      };
      document.head.appendChild(script);
    });
    holder.ref = p.catch(function (err) {
      if (clientPromise === holder.ref) clientPromise = null;
      throw err;
    });
    clientPromise = holder.ref;
    return holder.ref;
  }

  /* 「よく使う用途」（登録簿 項目14・案A）の取りうる値。用途キー
     （app.js の INTENTS の定義順）と同じ列挙。データベース側にも
     同じ列挙のチェック制約がある（favorite-purpose-apply.sql）。
     想定外の値は保存せず未選択（null）として扱う。 */
  var FAVORITE_PURPOSES = [
    "toilet", "rest", "eat", "nursing", "diaper",
    "kids", "destination", "work", "charge", "storage"
  ];
  function normalizeFavoritePurpose(value) {
    return FAVORITE_PURPOSES.indexOf(value) >= 0 ? value : null;
  }

  /* 「興味のあるおでかけ」（登録簿 項目26・決定104）の取りうる値。行き先
     12分類のキー（app.js の DEST_CATEGORY_LABELS の定義順）と同じ列挙。
     データベース側にも同じ列挙のチェック制約がある
     （interest-categories-apply.sql）。保存の形は分類キーの配列で、
     想定外の値と重複は取り除き、定義順にそろえる。1つも無い場合は
     未設定（null）として扱う（favorite_purpose と同じ扱い）。 */
  var INTEREST_CATEGORIES = [
    "PARK", "MUSEUM", "INDOOR_PLAY", "NATURE", "GARDEN", "HISTORY",
    "ZOO", "EXPERIENCE", "THEME_PARK", "AQUARIUM", "ROADSIDE_MARKET", "ONSEN"
  ];
  function normalizeInterestCategories(value) {
    if (!Array.isArray(value)) return null;
    var chosen = INTEREST_CATEGORIES.filter(function (key) {
      return value.indexOf(key) >= 0;
    });
    return chosen.length ? chosen : null;
  }

  /* interest_categories 列が無いことを示すエラーかどうか（PostgREST の
     PGRST204／PG の 42703／列名を含む文面）。読み（getProfile）と書き
     （updateProfile）の列なしフォールバックで発動条件をそろえるための
     共通判定（Codex関門 2026-12-31 evening 第1回の中指摘の基準） */
  function isInterestColumnMissingError(err) {
    if (!err) return false;
    var msg = err.message || "";
    return (
      err.code === "PGRST204" ||
      err.code === "42703" ||
      msg.indexOf("interest_categories") >= 0
    );
  }

  function requireUser(client) {
    return client.auth.getUser().then(function (res) {
      if (!res.data || !res.data.user) throw new Error("not_signed_in");
      return res.data.user;
    });
  }

  /* ---------------- 登録の引き継ぎデータ（ユーザーメタデータ） ----------------
     登録フォームの入力内容を、メール確認をまたいで引き継ぐための置き場所。
     端末内（localStorage）の控えは登録したブラウザでしか見えないため、
     認証基盤のユーザーメタデータにも同じ内容を載せ、確認リンクを別の
     ブラウザやアプリで開いても引き継げるようにする（U-1 実地テストの
     指摘2への構造改善、2026-12-31）。
     メタデータは輸送専用で、同意の記録の正本は従来どおり consents 表の
     行とする（completeRegistration が、現在の版との一致・本人照合・
     利用目的を設定からの取得、という関門を通して書く）。メタデータは
     利用者自身が updateUser で書き換えられる場所にあるため、それ単独を
     同意の証跡とはしない。端末内の控えも利用者が書き換え可能であり、
     証跡の強さは従来と同等。同意の成立時点も従来どおり、完了処理が
     consents へ記録した時点とする（輸送側の consentedAt はフォームを
     送信した時刻の参考情報で、consents へは書かない）。
     パスワード等の機微情報は絶対に含めない。 */
  var PENDING_METADATA_KEY = "sugumiru_pending_registration";
  /* 輸送する項目は端末内の控え（app.js の savePendingRegistration）と
     同じ範囲に、同意を送信した時刻を加えたもの。利用目的のコードは
     載せない（完了処理が設定から取るのが正で、輸送側に持つとどちらが
     正か曖昧になるため） */
  var PENDING_CARRY_FIELDS = [
    "loginId", "nickname", "cityCode", "gender", "ageBand",
    "favoritePurpose", "policyVersion", "consentedAt"
  ];

  function buildPendingRegistrationPayload(params) {
    var keep = {};
    PENDING_CARRY_FIELDS.forEach(function (key) {
      if (key !== "consentedAt" && params[key] !== undefined) {
        keep[key] = params[key];
      }
    });
    keep.consentAgreed = true;
    keep.consentedAt = new Date().toISOString();
    return keep;
  }

  /* ユーザーメタデータから引き継ぎデータを取り出す。形が合わない・
     同意フラグが無いものは引き継ぎとして扱わない。引き継ぎ先の本人は、
     メタデータが載っている認証ユーザー自身（user.id）とする */
  function extractPendingRegistration(user) {
    if (!user || !user.user_metadata) return null;
    var raw = user.user_metadata[PENDING_METADATA_KEY];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (raw.consentAgreed !== true) return null;
    var keep = {};
    PENDING_CARRY_FIELDS.forEach(function (key) {
      if (raw[key] !== undefined) keep[key] = raw[key];
    });
    keep.consentAgreed = true;
    keep.userId = user.id;
    return keep;
  }

  /* メタデータ側の引き継ぎデータを消す（値を null にして中身を残さない）。
     消去の失敗で本処理を止めないため、失敗は握って false を返す */
  function clearPendingMetadata(client) {
    var data = {};
    data[PENDING_METADATA_KEY] = null;
    return client.auth.updateUser({ data: data }).then(
      function (res) {
        return !(res && res.error);
      },
      function () {
        return false;
      }
    );
  }

  /* ---------------- パスワード再設定の検知（登録簿 項目16） ----------------
     再設定メールのリンクを開くと、supabase-js が URL からセッションを復元し、
     通常の SIGNED_IN ではなく PASSWORD_RECOVERY イベントを発する
     （Supabase 公式ドキュメントの作法。そのイベントを受けて新しい
     パスワードの設定画面を出す）。検知したら印を立て、画面側の登録済み
     ハンドラへ知らせる。画面側が後から登録した場合も、印が立っていれば
     登録した時点で知らせる（イベントと登録の前後関係に依存しないため）。 */
  var passwordRecoveryPending = false;
  var passwordRecoveryHandlers = [];
  /* 通知済みのハンドラ。到達（再設定リンクからの到着）ごとに、各ハンドラへ
     一度だけ知らせるための消費管理。同じ到着でイベントが複数回発しても、
     通知済みのハンドラは呼び直さない */
  var passwordRecoveryNotified = [];

  function deliverPasswordRecovery(fn) {
    if (passwordRecoveryNotified.indexOf(fn) >= 0) return;
    passwordRecoveryNotified.push(fn);
    try {
      fn();
    } catch (e) {}
  }

  function notePasswordRecovery() {
    passwordRecoveryPending = true;
    passwordRecoveryHandlers.slice().forEach(deliverPasswordRecovery);
  }

  function watchAuthEvents(client) {
    try {
      client.auth.onAuthStateChange(function (event) {
        if (event === "PASSWORD_RECOVERY") notePasswordRecovery();
      });
    } catch (e) {
      /* 監視を張れなくても通常の認証処理は妨げない */
    }
  }

  /* ---------------- Turnstile（Bot 対策・段6） ----------------
     登録・ログイン・パスワード再設定の前に、Cloudflare Turnstile の
     確認トークンを取る。Supabase 側で CAPTCHA 保護が有効なため、
     トークンの無い認証リクエストは Supabase に拒否される（captcha_failed）。
     トークンは1回限り・短時間で失効するため、認証を試すたびに
     画面側で取り直し、使い終わったらリセットする。 */
  var TURNSTILE_SRC =
    "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  var turnstilePromise = null;
  var captchaWidgetId = null;
  var captchaTokenValue = "";

  function loadTurnstile() {
    if (!config.turnstileSiteKey) return Promise.resolve(false);
    if (window.turnstile) return Promise.resolve(true);
    if (turnstilePromise) return turnstilePromise;
    turnstilePromise = new Promise(function (resolve) {
      var script = document.createElement("script");
      script.src = TURNSTILE_SRC;
      script.async = true;
      script.defer = true;
      script.onload = function () {
        resolve(Boolean(window.turnstile));
      };
      script.onerror = function () {
        /* 読み込みに失敗した Promise は保持しない（次回に読み直せるように） */
        turnstilePromise = null;
        resolve(false);
      };
      document.head.appendChild(script);
    });
    return turnstilePromise;
  }

  /* 指定要素へウィジェットを描く。画面の再描画で要素が作り直されるため、
     描画のたびに画面側から呼ばれる前提。同じ要素への二重描画はしない。 */
  function mountCaptcha(el) {
    if (!el || !config.turnstileSiteKey) return Promise.resolve(false);
    return loadTurnstile().then(function (ok) {
      if (!ok || !window.turnstile) return false;
      if (el.getAttribute("data-captcha-mounted") === "1") return true;
      /* 前の画面のウィジェットが残っていたら片付けてから描く */
      if (captchaWidgetId !== null && captchaWidgetId !== undefined) {
        try {
          window.turnstile.remove(captchaWidgetId);
        } catch (e) {}
        captchaWidgetId = null;
        captchaTokenValue = "";
      }
      el.setAttribute("data-captcha-mounted", "1");
      try {
        captchaWidgetId = window.turnstile.render(el, {
          sitekey: config.turnstileSiteKey,
          callback: function (token) {
            captchaTokenValue = token || "";
          },
          "expired-callback": function () {
            captchaTokenValue = "";
          },
          "error-callback": function () {
            captchaTokenValue = "";
          }
        });
        return true;
      } catch (e) {
        el.removeAttribute("data-captcha-mounted");
        return false;
      }
    });
  }

  function captchaToken() {
    if (
      window.turnstile &&
      captchaWidgetId !== null &&
      captchaWidgetId !== undefined
    ) {
      try {
        var t = window.turnstile.getResponse(captchaWidgetId);
        if (t) return t;
      } catch (e) {}
    }
    return captchaTokenValue || "";
  }

  function resetCaptcha() {
    captchaTokenValue = "";
    if (
      window.turnstile &&
      captchaWidgetId !== null &&
      captchaWidgetId !== undefined
    ) {
      try {
        window.turnstile.reset(captchaWidgetId);
      } catch (e) {}
    }
  }

  /* トークンは1回きりのため、認証をもう一度試す場合は新しいトークンが
     要る。ウィジェットをリセットし、新しいトークンが来るまで待つ
     （ログインでメール認証→ユーザーID認証へ切り替える経路で使う）。 */
  function waitForFreshCaptchaToken(oldToken) {
    resetCaptcha();
    return new Promise(function (resolve) {
      var tries = 0;
      (function poll() {
        var t = captchaToken();
        if (t && t !== oldToken) return resolve(t);
        if (++tries > 40) return resolve("");
        setTimeout(poll, 300);
      })();
    });
  }

  var member = {
    enabled: enabled,
    history: history,
    escapeHtml: escapeHtml,
    /* Turnstile（段6）。サイトキーが設定されている場合だけ有効 */
    captchaEnabled: Boolean(config.turnstileSiteKey),
    mountCaptcha: mountCaptcha,
    captchaToken: captchaToken,
    resetCaptcha: resetCaptcha,

    /* 現在のログイン状態（未ログインなら null） */
    currentUser: function () {
      if (!enabled) return Promise.resolve(null);
      return loadClient().then(function (client) {
        return client.auth.getUser().then(function (res) {
          /* セッション自体が無い場合は「未ログイン」であって取得の失敗では
             ない（supabase-js は未ログイン時に AuthSessionMissingError を返す。
             段8の実ブラウザ確認で、未ログインの来訪者に読み込み失敗の案内が
             出てしまう不具合として判明したため、ここで区別する） */
          if (res.error && res.error.name === "AuthSessionMissingError") {
            return null;
          }
          /* それ以外の取得自体の失敗を「未ログイン」と区別する（呼び出し側で
             読み込みエラーとして扱うため、エラーはそのまま投げる） */
          if (res.error) throw res.error;
          return res.data ? res.data.user : null;
        });
      });
    },

    /* 会員登録。メール確認が済むまで本登録にならない（設計書 第3.3節）。
       同意（利用規約・プライバシー方針へのチェック）が無ければ呼び出し側で止める前提で、
       ここでも consentAgreed が true でなければエラーにする（設計書 第5節）。
       入力内容の引き継ぎデータは、ユーザーメタデータにも載せる
       （確認リンクを別のブラウザで開いても引き継げるようにするため）。 */
    signUp: function (params) {
      if (!params || params.consentAgreed !== true) {
        return Promise.reject(new Error("consent_required"));
      }
      return loadClient().then(function (client) {
        var options = {};
        if (params.captchaToken) options.captchaToken = params.captchaToken;
        /* 引き継ぎデータをユーザーメタデータへ載せる（確認リンクを
           別のブラウザで開いても、入力内容を引き継げるようにするため） */
        var pendingData = {};
        pendingData[PENDING_METADATA_KEY] =
          buildPendingRegistrationPayload(params);
        options.data = pendingData;
        return client.auth
          .signUp({
            email: params.email,
            password: params.password,
            options: options
          })
          .then(function (res) {
            if (res.error) throw res.error;
            var user = res.data.user;
            /* 登録済みのメールアドレスで再登録した場合、Supabase は利用者の
               存在を外部から分からなくするため、実在のユーザーと見分けが
               つかない秘匿応答を返す（確認メールは送られず、返ってくる
               ユーザーは identities が空の偽のユーザーで、本物の userId
               ではない。Supabase 公式ドキュメント上の目印は identities が
               空であること）。この場合は保留データの結びつけに使わず、
               画面側へ「登録済みの可能性がある」ことだけを伝える
               （登録簿 項目17） */
            if (
              user &&
              Array.isArray(user.identities) &&
              user.identities.length === 0
            ) {
              return {
                pendingEmailConfirmation: true,
                possiblyExisting: true,
                userId: null
              };
            }
            /* メール確認前はセッションが無い場合がある。その場合はプロフィール・同意の
               記録は初回ログイン後に行う（completeRegistration を呼ぶ）。
               呼び出し側が保留データを本人へ結びつけられるよう、userId も返す。 */
            if (!user || !res.data.session)
              return {
                pendingEmailConfirmation: true,
                userId: user ? user.id : null
              };
            return completeRegistration(client, user, params).then(
              function () {
                /* その場で登録が完了した場合は、メタデータの引き継ぎ
                   データは不要なため消す（残置しない） */
                return clearPendingMetadata(client).then(function () {
                  return { pendingEmailConfirmation: false, userId: user.id };
                });
              },
              function (err) {
                /* アカウントは作成済みで、プロフィール・同意の保存だけが
                   失敗したことを呼び出し側へ伝える（保留の復旧保存を
                   本人へだけ結びつけるため） */
                if (err && typeof err === "object") err.createdUserId = user.id;
                throw err;
              }
            );
          });
      });
    },

    /* メール確認後の初回ログイン時に、プロフィールと同意を記録する。
       同意の記録は、登録フォームで同意チェックを経た場合だけ作る
       （段5再レビュー指摘・重大1）。保留データ経由でも consentAgreed が
       true でなければ記録しない。 */
    completeRegistration: function (params) {
      if (!params || params.consentAgreed !== true) {
        return Promise.reject(new Error("consent_required"));
      }
      /* 保留データ経由・登録の続き経由の場合は、同意した時点の方針版が
         現在の版と一致することを必須にする。版が無い・一致しない場合は
         現在の版の同意として記録しない（fail-closed） */
      if (
        !params.policyVersion ||
        !config.policyVersion ||
        params.policyVersion !== config.policyVersion
      ) {
        return Promise.reject(new Error("consent_version_mismatch"));
      }
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          /* 呼び出し側が確認した本人と、書き込み時点の認証ユーザーが
             一致する場合だけ書き込む（処理中のユーザー切り替わり対策）。
             expectedUserId は必須とし、無い場合も書き込まない */
          if (!params.expectedUserId || user.id !== params.expectedUserId) {
            return Promise.reject(new Error("user_mismatch"));
          }
          return completeRegistration(client, user, params || {});
        });
      });
    },

    /* ユーザーメタデータの引き継ぎデータを取り出す（画面側が確認後の
       初回読み込みで使う）。メタデータは輸送専用で、記録の正本は
       consents 表（completeRegistration の関門を通して書く） */
    extractPendingRegistration: extractPendingRegistration,

    /* メタデータ側の引き継ぎデータを消す。載っていない場合は何もしない。
       消去はベストエフォートとし、失敗しても呼び出し側の処理は止めない */
    clearPendingRegistrationMetadata: function () {
      if (!enabled) return Promise.resolve(false);
      return loadClient()
        .then(function (client) {
          return client.auth.getUser().then(function (res) {
            var user = res.data ? res.data.user : null;
            if (!user || !extractPendingRegistration(user)) return false;
            return clearPendingMetadata(client);
          });
        })
        .catch(function () {
          return false;
        });
    },

    /* ログイン。ユーザーID（login_id）、メールアドレスのどちらでも可。
       ユーザーIDの場合は Edge Function 経由で認証し、メールアドレスは画面側へ返らない
       （設計書 第3.3節・第8節）。
       ユーザーIDには「@」を含みうる（登録で許可している文字に @ がある）ため、
       「@」を含む入力はまずメールアドレスとして試し、認証エラー
       （invalid_credentials）のときだけユーザーIDとしても試す。メール未確認など
       認証エラー以外の失敗はそのまま呼び出し側へ返す（段5再レビュー指摘・中4）。 */
    signIn: function (params) {
      params = params || {};
      var idOrEmail = params.idOrEmail || params.email || params.loginId || "";
      var password = params.password;
      return loadClient().then(function (client) {
        function viaEmail() {
          return client.auth
            .signInWithPassword({
              email: idOrEmail,
              password: password,
              options: params.captchaToken
                ? { captchaToken: params.captchaToken }
                : undefined
            })
            .then(function (res) {
              if (res.error) throw res.error;
              return res.data.user;
            });
        }
        function viaLoginId(token) {
          return fetch(config.supabaseUrl + "/functions/v1/resolve-login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: config.supabaseAnonKey,
              Authorization: "Bearer " + config.supabaseAnonKey
            },
            body: JSON.stringify({
              login_id: idOrEmail,
              password: password,
              /* CAPTCHA 保護が有効なため、サーバー側の認証にもトークンが要る。
                 Edge Function 側で認証リクエストへ引き継ぐ（段6） */
              captcha_token: token || ""
            })
          })
            .then(function (res) {
              if (!res.ok) throw new Error("invalid_credentials");
              return res.json();
            })
            .then(function (session) {
              return client.auth.setSession({
                access_token: session.access_token,
                refresh_token: session.refresh_token
              });
            })
            .then(function (res) {
              if (res.error) throw res.error;
              return res.data.user;
            });
        }
        if (idOrEmail.indexOf("@") >= 0) {
          return viaEmail().catch(function (err) {
            var code = String((err && (err.code || err.message)) || "");
            if (
              code.indexOf("invalid_credentials") >= 0 ||
              code.indexOf("Invalid login credentials") >= 0
            ) {
              /* メール認証でトークンは消費済みのため、ユーザーID認証には
                 新しいトークンを取り直して渡す（トークンは1回きり） */
              if (params.captchaToken) {
                return waitForFreshCaptchaToken(params.captchaToken).then(
                  function (fresh) {
                    return viaLoginId(fresh);
                  }
                );
              }
              return viaLoginId("");
            }
            throw err;
          });
        }
        return viaLoginId(params.captchaToken || "");
      });
    },

    /* ソーシャルログイン（Google／LINE／X。実装バックログ項目1）。
       Supabase Auth の OAuth 認可画面へリダイレクトする。戻ってきた後は
       supabase-js が URL 内のセッションを自動で復元するため、画面側は
       通常のログイン後と同じ読み込み（loadMemberState）で扱える。
       初回ログインの利用者はプロフィール・同意の記録が無いため、画面側の
       「登録の続き」（completeRegistration）フローへつながる。
       X のプロバイダキーは現行の "x"（段8記録で有効化を確認済み）。
       LINE は Supabase に専用プロバイダーが無く、2026-12-13夜に本人が
       カスタム OIDC プロバイダーとして登録した（識別子 "line"、発行元
       https://access.line.me、スコープ openid・profile、メール無し許可オン）。
       そのため SDK へ渡すキーは "custom:line" であり、画面側のキー "line"
       からここで変換する。
       Facebook は公開に要る Meta のビジネス認証が完了できず、2026-12-13の
       本人決定で見送りとなったため、許可リストから外してある。 */
    signInWithProvider: function (provider) {
      var providerKeys = { google: "google", line: "custom:line", x: "x" };
      if (!providerKeys[provider]) {
        return Promise.reject(new Error("unknown_provider"));
      }
      return loadClient().then(function (client) {
        return client.auth
          .signInWithOAuth({
            provider: providerKeys[provider],
            options: {
              redirectTo:
                window.location.origin + window.location.pathname
            }
          })
          .then(function (res) {
            if (res.error) throw res.error;
            return res.data;
          });
      });
    },

    /* メールアドレスの登録（Supabase Auth 側の属性。プロフィール表には持たない）。
       ソーシャルログインで連携先からメールアドレスが返らなかった利用者が、
       「登録の続き」で入力したアドレスをアカウントへ登録するために使う。
       入力したアドレスへ確認メールが送られ、リンクを開くと反映される
       （決定91の申し送りへの対応として流れの設計側で決定、2026-12-11）。 */
    updateEmail: function (email) {
      if (!email) return Promise.reject(new Error("email_required"));
      return loadClient().then(function (client) {
        return client.auth
          .updateUser({ email: email })
          .then(function (res) {
            if (res.error) throw res.error;
            return res.data;
          });
      });
    },

    signOut: function () {
      if (!enabled) return Promise.resolve();
      return loadClient().then(function (client) {
        return client.auth.signOut().then(function (res) {
          /* Supabase は失敗を戻り値の error で返すことがある。例外として
             呼び出し側へ伝え、成功表示と区別できるようにする */
          if (res && res.error) throw res.error;
        });
      });
    },

    /* パスワード再設定リンクから来たことの通知を受け取る（項目16）。
       すでに検知済みの場合は、登録した時点でそのハンドラへ知らせる。
       通知は到達ごとに各ハンドラへ一度だけ（消費管理あり） */
    onPasswordRecovery: function (fn) {
      if (typeof fn !== "function") return;
      passwordRecoveryHandlers.push(fn);
      if (passwordRecoveryPending) deliverPasswordRecovery(fn);
    },

    /* 新しいパスワードを設定する（項目16）。再設定リンクで復元された
       セッション（または通常のログイン状態）に対して、Supabase の作法
       どおり updateUser でパスワードを更新する。設定できたら再設定の
       印は下ろす（同じ到達で設定画面を出し直さないため）。
       expectedUserId は必須とし、更新の直前に認証基盤上の現在のユーザーと
       照合する。一致しない場合は更新しない（処理中に別タブ等でセッションが
       別ユーザーへ切り替わっていた場合に、そのユーザーのパスワードを
       変えてしまうことを防ぐ。updateProfile と同じ作法） */
    updatePassword: function (newPassword, expectedUserId) {
      if (!newPassword) {
        return Promise.reject(new Error("password_required"));
      }
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          if (!expectedUserId || user.id !== expectedUserId) {
            return Promise.reject(new Error("user_mismatch"));
          }
          return client.auth
            .updateUser({ password: newPassword })
            .then(function (res) {
              if (res.error) throw res.error;
              /* 設定が済んだら、この到達についての印と通知済みの記録を
                 下ろす（次の到達は新しい到達として扱えるようにする） */
              passwordRecoveryPending = false;
              passwordRecoveryNotified = [];
              return res.data;
            });
        });
      });
    },

    /* パスワード再発行（メール宛リンク方式。認証基盤の標準機能） */
    requestPasswordReset: function (email, captchaTokenValue2) {
      return loadClient().then(function (client) {
        return client.auth
          .resetPasswordForEmail(
            email,
            captchaTokenValue2
              ? { captchaToken: captchaTokenValue2 }
              : undefined
          )
          .then(function (res) {
            if (res.error) throw res.error;
          });
      });
    },

    /* 自分のプロフィールを読む（RLS で本人の行だけが返る）。
       interest_categories 列は適用 SQL（interest-categories-apply.sql）を
       本人が実行して初めて存在するため、未適用の間は列なしで読み直し、
       興味は未設定として扱う（適用前に失敗するのは保存だけ、という
       項目26の設計。列がある状態での読み直しはしない） */
    getProfile: function () {
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          function read(columns) {
            return client
              .from("profiles")
              .select(columns)
              .eq("user_id", user.id)
              .maybeSingle();
          }
          return read("user_id, login_id, nickname, city_code, gender, age_band, favorite_purpose, interest_categories, created_at, updated_at").then(function (res) {
            if (!res.error) return res.data;
            /* 列なしで読み直すのは、エラーが「列が無い」ことを示す場合だけ
               （PostgREST の PGRST204／PG の 42703／列名を含む文面）。
               通信エラーなど他の失敗では読み直さず、そのまま失敗として扱う
               （列がある環境で興味だけ欠けた読みを成功扱いにしないため。
               Codex関門 2026-12-31 evening 第1回の中指摘） */
            if (!isInterestColumnMissingError(res.error)) throw res.error;
            return read("user_id, login_id, nickname, city_code, gender, age_band, favorite_purpose, created_at, updated_at").then(function (res2) {
              if (res2.error) throw res2.error;
              return res2.data;
            });
          });
        });
      });
    },

    /* 自分の同意記録を読む（登録完了の判定に使う。現在の方針版の行だけを見る。
       RLS で本人の行だけが返る） */
    getConsent: function () {
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          return client
            .from("consents")
            .select("user_id, policy_version, purposes, consented_at")
            .eq("user_id", user.id)
            .eq("policy_version", config.policyVersion)
            .maybeSingle()
            .then(function (res) {
              if (res.error) throw res.error;
              return res.data;
            });
        });
      });
    },

    /* 自分のプロフィールを書く。属性4項目と「よく使う用途」「興味のあるおでかけ」は任意（未設定は null）。
       login_id は登録時に決める識別子のため、ここでは変更しない
       （許可リストに入れない。段5再レビュー指摘・中3）。
       書き込みは既存行への update とする。upsert だと、login_id を含まない
       候補行が競合解決の前に NOT NULL 制約（login_id）で弾かれ、行が存在
       しても保存に失敗するため（登録簿 項目15）。update なら login_id は
       書き込み対象に一切含まれず、変更しない判断とも両立する。行の作成は
       登録時の completeRegistration が担う前提で、更新された行が無ければ
       保存できたことにせずエラーにする。
       expectedUserId が渡された場合は、書き込み時点の認証ユーザーと
       一致しなければ書き込まない（処理中のユーザー切り替わり対策）。
       interest_categories 列が無い（適用 SQL 未実施）ために保存が失敗した
       場合は、興味以外の項目だけで保存し直す（読み側の getProfile と対の
       書き側フォールバック。U-1 実地テストの指摘3、2026-12-31）。戻り値は
       { interestCategoriesSkipped } で、興味が保存できなかった場合は
       true になる。列が無い以外の失敗は従来どおり失敗として投げる */
    updateProfile: function (fields, expectedUserId) {
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          if (!expectedUserId || user.id !== expectedUserId) {
            return Promise.reject(new Error("user_mismatch"));
          }
          var row = {};
          ["nickname", "city_code", "gender", "age_band", "favorite_purpose", "interest_categories"].forEach(
            function (key) {
              if (key in fields) {
                row[key] =
                  key === "favorite_purpose"
                    ? normalizeFavoritePurpose(fields[key])
                    : key === "interest_categories"
                      ? normalizeInterestCategories(fields[key])
                      : fields[key];
              }
            }
          );
          function attempt(r) {
            return client
              .from("profiles")
              .update(r)
              .eq("user_id", user.id)
              .select("user_id")
              .then(function (res) {
                if (res.error) throw res.error;
                if (!res.data || res.data.length === 0) {
                  throw new Error("profile_missing");
                }
              });
          }
          return attempt(row).then(
            function () {
              return { interestCategoriesSkipped: false };
            },
            function (err) {
              if (
                !("interest_categories" in row) ||
                !isInterestColumnMissingError(err)
              ) {
                throw err;
              }
              var reduced = {};
              Object.keys(row).forEach(function (key) {
                if (key !== "interest_categories") reduced[key] = row[key];
              });
              if (!Object.keys(reduced).length) {
                return { interestCategoriesSkipped: true };
              }
              return attempt(reduced).then(function () {
                return { interestCategoriesSkipped: true };
              });
            }
          );
        });
      });
    },

    /* お気に入り（会員専用。設計書 第4節・決定71-4） */
    listFavorites: function () {
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          return client
            .from("favorites")
            .select("spot_id, created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .then(function (res) {
              if (res.error) throw res.error;
              return res.data || [];
            });
        });
      });
    },

    addFavorite: function (spotId) {
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          return client
            .from("favorites")
            .upsert({ user_id: user.id, spot_id: spotId })
            .then(function (res) {
              if (res.error) throw res.error;
            });
        });
      });
    },

    removeFavorite: function (spotId) {
      return loadClient().then(function (client) {
        return requireUser(client).then(function (user) {
          return client
            .from("favorites")
            .delete()
            .eq("user_id", user.id)
            .eq("spot_id", spotId)
            .then(function (res) {
              if (res.error) throw res.error;
            });
        });
      });
    },

    /* 退会。認証アカウントの削除（Edge Function delete-account、実装計画 段4で用意）
       を先に行う。プロフィール・同意・お気に入りの行は、auth.users への外部キー
       （on delete cascade。schema.sql）のためアカウント削除に連動して消える。
       アカウント削除が失敗した場合は行データも残ったままになるので、退会は
       未完了として扱え、やり直しができる（段5再レビュー指摘・重大2）。
       すでに作られた集計（統計）は個人に戻せない形のため削除対象外（設計書 第5節）。 */
    withdraw: function () {
      return loadClient().then(function (client) {
        return requireUser(client).then(function () {
          return client.functions
            .invoke("delete-account", { body: {} })
            .then(function (res) {
              if (res && res.error) throw res.error;
              /* アカウント削除の時点でセッションはサーバー側で無効化されている。
                 signOut の失敗は退会の成否に影響しないため、ここだけ握ってよい。 */
              return client.auth.signOut().catch(function () {});
            });
        });
      });
    }
  };

  function completeRegistration(client, user, params) {
    /* 同意の記録直前でも版を照合する（全経路で同じ条件を強制する）。
       版の指定は必須とし、現在の版と一致しなければ記録しない。
       signUp 経路も、登録フォームで同意を得た時点の版を渡す前提 */
    if (
      !params.policyVersion ||
      !config.policyVersion ||
      params.policyVersion !== config.policyVersion
    ) {
      return Promise.reject(new Error("consent_version_mismatch"));
    }
    var profileRow = { user_id: user.id, login_id: params.loginId || user.email };
    ["nickname", "city_code", "gender", "age_band", "favorite_purpose"].forEach(function (key) {
      var map = {
        nickname: "nickname",
        city_code: "cityCode",
        gender: "gender",
        age_band: "ageBand",
        favorite_purpose: "favoritePurpose"
      };
      var value = params[map[key]];
      if (value !== undefined) {
        profileRow[key] =
          key === "favorite_purpose"
            ? normalizeFavoritePurpose(value)
            : value;
      }
    });
    return client
      .from("profiles")
      .upsert(profileRow)
      .then(function (res) {
        if (res.error) throw res.error;
        return client.from("consents").upsert({
          user_id: user.id,
          policy_version: config.policyVersion,
          purposes: config.consentPurposes || []
        });
      })
      .then(function (res) {
        if (res.error) throw res.error;
      });
  }

  window.SugumiruMember = member;
})();
