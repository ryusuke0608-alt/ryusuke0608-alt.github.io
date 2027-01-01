const INTENTS = {
  toilet:{icon:'🚻',label:'トイレに行きたい',sub:'トイレのある場所',conditions:{toilet:'must',diaper:'off',walk:'must'}},
  rest:{icon:'🪑',label:'休みたい',sub:'座って休める場所',conditions:{price:'must',indoor:'must',purchaseNo:'prefer',seating:'must',walk:'must'}},
  eat:{icon:'🍙',label:'食べたい',sub:'飲食スペース・フードコート',conditions:{seating:'must',eating:'must',outsideFood:'prefer',price:'prefer',indoor:'prefer',walk:'must'}},
  nursing:{icon:'🍼',label:'授乳したい',sub:'授乳室・ベビー休憩室',conditions:{nursing:'must',diaper:'off',male:'off',walk:'must'}},
  diaper:{icon:'🚼',label:'おむつを替えたい',sub:'おむつ交換スペースのある場所',conditions:{diaper:'must',male:'must',walk:'must'}},
  kids:{icon:'🧸',label:'子どもを遊ばせたい',sub:'キッズスペース',conditions:{kids:'must',price:'must',indoor:'must',age:'prefer',walk:'must'}},
  destination:{icon:'🧭',label:'おでかけしたい',sub:'子連れで遊べる行き先',conditions:{nursing:'prefer',strollerRental:'off',indoorType:'off',price:'prefer',walk:'must'}},
  work:{icon:'💻',label:'作業したい',sub:'Wi-Fi・電源のある場所',conditions:{wifi:'prefer',power:'prefer',calls:'off',walk:'must'}},
  charge:{icon:'🔌',label:'充電したい',sub:'電源のある場所',conditions:{power:'must',walk:'must'}},
  storage:{icon:'🧳',label:'荷物を預けたい',sub:'コインロッカー・荷物預かり',conditions:{suitcase:'off',icpay:'off',walk:'must'}}
};
const CONDS = {
  price:{label:'無料',attr:'price'}, indoor:{label:'屋内',attr:'indoor'}, purchaseNo:{label:'購入不要',attr:'purchase_required'},
  seating:{label:'座席あり',attr:'seating'}, current:{label:'現在利用可能',attr:'current_available'}, walk:{label:'徒歩圏内',attr:'walk'},
  eating:{label:'飲食可能',attr:'eating_allowed'}, outsideFood:{label:'持ち込み飲食可能',attr:'outside_food_allowed'},
  male:{label:'男性も利用可能',attr:'male_accessible'}, diaper:{label:'おむつ交換台',attr:'diaper_table'},
  nursing:{label:'授乳室',attr:'nursing_room'}, kids:{label:'キッズスペース',attr:'kids_space'}, age:{label:'対象年齢',attr:'age_eligibility'},
  toilet:{label:'トイレ',attr:'toilet'},
  stepFree:{label:'段差なしで到達',attr:'step_free'}, elevator:{label:'エレベーター',attr:'elevator_present'},
  accessibleToilet:{label:'多目的トイレ',attr:'accessible_toilet'},
  stroller:{label:'ベビーカーのまま入れる',attr:'stroller_ok'},
  strollerRental:{label:'ベビーカーレンタル',attr:'stroller_rental'},
  indoorType:{label:'屋内',attr:'indoor_type'},
  category:{label:'行き先の種類',attr:'destination_category'},
  wifi:{label:'Wi-Fi',attr:'wifi_available'}, power:{label:'電源',attr:'power_available'},
  calls:{label:'通話・Web会議可',attr:'calls_allowed'}, fee:{label:'無料',attr:'fee_type'},
  suitcase:{label:'スーツケース可',attr:'suitcase_ok'}, icpay:{label:'IC支払い可',attr:'ic_payment'}
};
const QUICK_CONDS = {rest:['price','indoor','purchaseNo','walk'],eat:['seating','outsideFood','price','indoor','walk'],diaper:['male','price','walk'],nursing:['nursing','price','walk'],kids:['price','indoor','age','walk'],toilet:['toilet','walk'],work:['wifi','power','calls','price','walk'],charge:['power','price','walk'],storage:['suitcase','icpay','walk'],destination:['nursing','strollerRental','indoorType','price','walk']};
const ATTRS = {seating:'座席',free_seating:'無料で座れる',indoor:'屋内',purchase_required:'購入が必要',eating_allowed:'飲食可能',outside_food_allowed:'持ち込み飲食可能',current_available:'現在の利用可否',price:'利用料金',kids_space:'キッズスペース',age_eligibility:'対象年齢',diaper_table:'おむつ交換台',male_accessible:'男性も利用可能',nursing_room:'授乳室',toilet:'トイレ',accessible_toilet:'多目的トイレ',elevator_present:'エレベーター',step_free:'段差なしで到達',stroller_ok:'ベビーカーのまま入れる',workspace:'作業スペース',wifi_available:'Wi-Fi',power_available:'電源',calls_allowed:'通話・Web会議',food_allowed:'飲食',fee_type:'料金',luggage_storage:'荷物預かり',storage_type:'預かりの種類',locker_sizes:'ロッカーのサイズ',suitcase_ok:'スーツケース',ic_payment:'IC支払い',fee_from:'料金目安',payment_methods:'支払い方法',time_limit_note:'時間制限',parking_available:'駐車場',parking_capacity:'駐車台数',parking_fee_note:'駐車料金',accessible_parking:'車椅子用駐車枠',hot_water_available:'お湯',microwave_available:'電子レンジ',private_room_available:'個室',destination_category:'行き先の種類',indoor_type:'屋内・屋外',target_age_note:'対象年齢',kids_toilet:'キッズトイレ',stroller_rental:'ベビーカーレンタル',rest_area:'休憩所',ostomate:'オストメイト',ostomate_toilet:'オストメイト対応トイレ',escalator_present:'エスカレーター',elevator:'エレベーター',baby_chair:'ベビーチェア',care_bed:'ケアベッド',child_toilet:'子ども用トイレ',childcare_available:'託児',coin_locker:'コインロッカー',coin_lockers:'コインロッカー',locker:'ロッカー',coworking:'コワーキング',drop_in:'ドロップイン',fee:'利用料金',fee_note:'料金',food_available:'食事',food_court:'フードコート',has_food_options:'食事メニュー',has_nursing_room:'授乳室',has_wifi:'Wi-Fi',hot_water:'お湯',hours:'利用時間',hours_note:'利用時間の補足',luggage_type:'預かりの種類',milk:'ミルク',nursing:'授乳',parking:'駐車場',parking_accessible:'車椅子用駐車枠',parking_note:'駐車台数',power_outlet:'電源',reading_seats:'閲覧席',rest:'休憩',seats:'座席数',shower_available:'シャワー',study_space:'学習スペース',wheelchair_rental:'車椅子レンタル',wifi:'Wi-Fi',wifi_free:'無料Wi-Fi',wifi_type:'Wi-Fiの種類'};
/* 意味が確定していないため表示しない事実キー（2026-12-13、スグミル戦略の文言判断）:
   has_food_options（4件）と food_available（2件）は、ラベルの漏れ修正で残った
   意味未確定のキー。当て推量のラベル（「食事メニュー：はい」「食事：いいえ」）で
   未確認の内容を事実のように見せないため、タイルも未確認表示も出さない。
   データ自体は残し、出典記録から意味が確定したら戦略側がラベルを確定する。 */
const HIDDEN_FACT_KEYS=['has_food_options','food_available'];
/* 行き先（おでかけしたい）の区分値ラベル（決定14の分類＋決定92の追加分と
   屋内外の3値）。カテゴリの絞り込み・詳細の基本情報・カードの種類チップで
   共通に使う。 */
/* 行き先分類は12分類（決定92＋同日追補、2026-12-11。文化ホール・劇場は
   行き先化から外れた）。並び順は件数の多い順を暫定の基本とし、最終の
   並びはUI側の工程で決める。 */
const DEST_CATEGORY_LABELS = {PARK:'大型公園',MUSEUM:'博物館・科学館',INDOOR_PLAY:'屋内遊び場',NATURE:'自然・景勝地',GARDEN:'庭園・植物園',HISTORY:'歴史・文化',ZOO:'動物園',EXPERIENCE:'体験・見学',THEME_PARK:'テーマパーク・遊園地',AQUARIUM:'水族館',ROADSIDE_MARKET:'道の駅・市場',ONSEN:'温泉・温浴'};
const INDOOR_TYPE_LABELS = {INDOOR:'屋内',OUTDOOR:'屋外',MIXED:'屋内・屋外の両方'};
/* 行き先の区分は12分類の値だけを有効とする（Codex関門レビュー 2026-12-11 の
   中指摘：'UNKNOWN' や想定外の文字列を真偽だけで行き先扱いすると、行き先
   用途へ混入し、設備系用途からも除外されてしまう）。行き先かどうかの判定
   は全てこの2関数を通す。 */
const DEST_CATEGORIES = Object.keys(DEST_CATEGORY_LABELS);
function isDestCategory(v){return typeof v==='string'&&DEST_CATEGORIES.includes(v);}
function isDestinationSpot(spot){return !!spot&&!!spot.facts&&isDestCategory(spot.facts.destination_category);}
const app = document.getElementById('app');
const state = {screen:'home',intent:null,filters:{},draft:null,priceMode:'freeOnly',walkMinutes:10,relaxed:new Set(),spotId:null,spotNotFound:false,detailFrom:'results',confirmation:null,confirmMain:null,confirmValue:null,confirmSent:null,history:[],origin:null,originMessage:'',selectedSpotId:null,destCategory:null,memberView:'login',memberUser:undefined,memberProfile:null,memberFavs:null,memberMsg:'',memberBusy:false};
const FORM_BASE = 'https://docs.google.com/forms/d/e/1FAIpQLSeyS4-4AXz06ZC3KSf0ncHFFWbNWhtCMAHCUwCWbYsIlstLEA/viewform';
const FORM_SHORT = 'https://forms.gle/Zu81eGnTPPFAHziM7';
function reportUrl(spot){return `${FORM_BASE}?entry.259277641=${encodeURIComponent('誤情報の報告')}&entry.1161295391=${encodeURIComponent(spot.name===spot.facility?spot.name:spot.name+'（'+spot.facility+'）')}`;}
const copy = x => JSON.parse(JSON.stringify(x));
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ===== W10 会員機能の画面接続（実装計画 段5） =====
   会員モジュール（member.js）が無い環境では何もしない。履歴は端末内のみ
   （設計書 第9節）で、詳細を開いた時点で記録する。お気に入りは会員専用
   （決定71-4）。ニックネームはマイページ内だけで表示し、esc で無害化する。 */
function memberApi(){try{return (typeof window!=='undefined'&&window.SugumiruMember)||null;}catch(e){return null;}}
/* 決定83 利用状況計測のフック（仕様書 第2節）。計測モジュール
   （analytics.js）が無い環境では何もしない。計測は結果集合が新しく
   決まる操作の完了時にだけ数え、描画関数にはフックを置かない
   （戻る・再描画での過大計数を防ぐため）。 */
function analyticsCall(method,arg){try{const a=(typeof window!=='undefined')?window.SugumiruAnalytics:null;if(a&&typeof a[method]==='function')a[method](arg);}catch(e){}}
function memberReady(){const m=memberApi();return !!(m&&m.enabled);}
/* Turnstile（段6）: 会員画面の描画後に、置き場があればウィジェットを描く。
   画面は状態が変わるたびに描き直されるため、描画のたびに呼ばれる前提。
   読み込みに失敗しても画面自体は妨げない（認証時にトークンが無い旨を出す）。 */
function mountCaptchaSlot(){try{const m=memberApi();if(!m||!m.mountCaptcha||!m.captchaEnabled)return;const el=document.querySelector('[data-captcha-slot]');if(el)m.mountCaptcha(el).catch(()=>{});}catch(e){}}
/* 認証前にトークンを読む。CAPTCHA が有効なのにトークンが無い場合は
   false を返し、呼び出し側で案内を出す（トークンの無い認証は Supabase に
   拒否されるため、先に止める）。CAPTCHA が無効な設定では '' を返す。 */
function readCaptchaToken(){const m=memberApi();if(!m||!m.captchaEnabled)return '';const t=m.captchaToken?m.captchaToken():'';return t||false;}
function pendingRegistration(){try{const v=JSON.parse(localStorage.getItem('sugumiru.pendingRegistration')||'null');return v&&typeof v==='object'?v:null;}catch(e){return null;}}
function memberPolicyVersion(){try{const c=(typeof window!=='undefined'&&window.SUGUMIRU_MEMBER_CONFIG)||{};return c.policyVersion||null;}catch(e){return null;}}
/* 同意記録の確認: 現在の版の行があり、必要な利用目的が全て含まれている場合だけ完了とみなす */
function consentComplete(c){if(!c)return false;try{const cfg=(typeof window!=='undefined'&&window.SUGUMIRU_MEMBER_CONFIG)||{};/* 行の方針版が現在の版と一致することも確認する */if(cfg.policyVersion&&c.policy_version!==cfg.policyVersion)return false;const req=cfg.consentPurposes||[];if(!req.length)return true;const have=Array.isArray(c.purposes)?c.purposes:[];return req.every(p=>have.includes(p));}catch(e){return false;}}
function savePendingRegistration(params){try{const keep={};['loginId','nickname','cityCode','gender','ageBand','favoritePurpose','userId','consentAgreed','policyVersion'].forEach(k=>{if(params[k]!==undefined)keep[k]=params[k];});localStorage.setItem('sugumiru.pendingRegistration',JSON.stringify(keep));}catch(e){}}
function clearPendingRegistration(){try{localStorage.removeItem('sugumiru.pendingRegistration');}catch(e){}}
/* メタデータ側の引き継ぎデータ（member.js が signUp 時にユーザーメタデータへ載せた分）。確認リンクを別のブラウザで開いた場合でも引き継げる経路で、端末内の控えより優先する（U-1指摘2の構造改善、2026-12-31） */
function pendingRegistrationFromMember(user){const m=memberApi();if(!m||!m.extractPendingRegistration||!user)return null;try{return m.extractPendingRegistration(user);}catch(e){return null;}}
/* 引き継ぎデータの消去は、端末内の控えとメタデータ側の両方へ行う（完了した引き継ぎを残置しない） */
function clearPendingRegistrationAll(){clearPendingRegistration();const m=memberApi();if(m&&m.clearPendingRegistrationMetadata){try{m.clearPendingRegistrationMetadata();}catch(e){}}}
/* メール確認を挟んだため登録時にプロフィールを作れなかった場合、初回ログイン後に
   登録画面で入力した内容（端末内に控えた分）でプロフィールと同意を記録する。 */
function completePendingRegistration(gen,pendOverride){const m=memberApi();if(!m)return Promise.resolve('done');const pend=pendOverride||pendingRegistration();/* 保留データは、登録した本人（userId が現在のユーザーと一致）で同意フラグがある場合だけ適用する（重大1）。別人の保留・同意の無い保留は適用しない。戻り値は 'done'（完了を確認）／'incomplete'（未完了）／'error'（再確認の取得に失敗）／'stale'（読み込みの世代が古くなったため結果を破棄）の4値で、取得失敗を未完了と混同しない */if(!pend||pend.consentAgreed!==true||!state.memberUser||pend.userId!==state.memberUser.id)return Promise.resolve('incomplete');const curVer=memberPolicyVersion();if(!pend.policyVersion||!curVer||pend.policyVersion!==curVer){/* 版が記録されていない保留・古い版への同意は、現在の版の同意として記録しない。使えない保留は消す（fail-closed） */clearPendingRegistrationAll();return Promise.resolve('incomplete');}return m.completeRegistration(Object.assign({},pend,{expectedUserId:pend.userId})).then(()=>Promise.all([m.getProfile().then(p=>({p}),err=>({perr:err})),(m.getConsent?m.getConsent():Promise.resolve(null)).then(c=>({c}),err=>({cerr:err})),m.currentUser().then(u=>({u}),err=>({uerr:err}))])).then(([pr,cr,ur])=>{/* 世代が古くなった処理は状態を書き込まない */if(gen!==undefined&&gen!==state.memberLoadGen)return 'stale';/* 再確認の認証ユーザーが、保留の本人と一致することも確認する（処理中のユーザー切り替わり対策） */if(ur.uerr||!ur.u||ur.u.id!==pend.userId){state.memberMsg='登録情報の確認に失敗しました。時間をおいて開き直してください。';return 'error';}/* プロフィールと、現在の版で必要な利用目的を含む同意記録の両方を確認できてから保留を消す。取得エラーは 'error' として呼び出し元へ伝え、未完了とは扱わない */if(pr.perr||cr.cerr){state.memberMsg='登録情報の確認に失敗しました。時間をおいて開き直してください。';return 'error';}const profile=pr.p||null;const consentOk=consentComplete(cr.c);if(!profile||!consentOk){state.memberMsg='登録情報の確認に失敗しました。時間をおいて開き直してください。';return 'error';}/* 取得した行自体が本人のものであることも確認する（取得の途中で認証ユーザーが切り替わった場合の取り違え防止） */if(profile.user_id!==pend.userId||!cr.c||cr.c.user_id!==pend.userId){state.memberMsg='登録情報の確認に失敗しました。時間をおいて開き直してください。';return 'error';}clearPendingRegistrationAll();state.memberProfile=profile;return 'done';}).catch(err=>{if(gen!==undefined&&gen!==state.memberLoadGen)return 'stale';/* 保存自体の失敗も、単なる未完了とは区別して 'error' として返す（呼び出し元で読み込みエラー表示にし、再試行で保存からやり直せるようにする）。保留は消さない */memberFail(err);return 'error';});}
function takeoverStaleBusy(gen){if(state.memberBusy&&state.memberBusyGen!==undefined&&state.memberBusyGen<gen){state.memberBusy=false;state.memberBusyGen=undefined;}}
function loadMemberState(isRetry){const m=memberApi();if(!m||!m.enabled)return Promise.resolve(true);/* 同時に走った読み込み同士の競合を防ぐ。世代が古い読み込みは状態を書き込まない */const gen=(state.memberLoadGen||0)+1;state.memberLoadGen=gen;return m.currentUser().then(user=>{if(gen!==state.memberLoadGen)return true;takeoverStaleBusy(gen);state.memberUser=user||null;state.memberProvider=user&&user.app_metadata?(user.app_metadata.provider||null):null;if(!user){state.memberProfile=null;state.memberFavs=null;state.memberIncomplete=false;state.memberLoadError=false;return true;}/* 完了の確認が取れるまでは未完了（未確認）として扱う。取得エラーで古い値が残り、確認できていないのに完了表示になることを防ぐ */state.memberIncomplete=true;state.memberLoadError=false;/* プロフィール取得の失敗を「未設定（null）」と区別する（中6）。失敗時は登録完了処理を動かさず、エラーを画面へ出す */return Promise.all([m.getProfile().then(p=>({profile:p}),err=>({profileError:err})),m.listFavorites().then(f=>({favs:f}),err=>({favsError:err})),(m.getConsent?m.getConsent():Promise.resolve(null)).then(c=>({consent:c}),err=>({consentError:err})),m.currentUser().then(u=>({u}),err=>({uerr:err}))]).then(([pr,fr,cr,ur])=>{if(gen!==state.memberLoadGen)return true;takeoverStaleBusy(gen);/* 取得の途中で認証ユーザーが切り替わっていないか再確認する。切り替わっていた場合は結果を破棄し、新しいユーザーで読み直す。行自体の user_id も照合する */if(ur.uerr){state.memberMsg='会員情報の読み込みに失敗しました。時間をおいて開き直してください。';state.memberIncomplete=true;state.memberLoadError=true;return false;}if(!ur.u){state.memberUser=null;state.memberProfile=null;state.memberFavs=null;state.memberIncomplete=false;state.memberLoadError=false;return true;}if(ur.u.id!==user.id||(pr.profile&&pr.profile.user_id!==user.id)||(cr.consent&&cr.consent.user_id!==user.id)){/* 行の user_id の照合は必須（取得列に含まれる前提）。再試行後も切り替わりが続く場合は、成功扱いにせずエラー状態にする */if(!isRetry)return loadMemberState(true);state.memberMsg='会員情報の確認ができませんでした。時間をおいて開き直してください。';state.memberIncomplete=true;state.memberLoadError=true;return false;}if(fr.favsError){state.memberMsg='お気に入りの読み込みに失敗しました。時間をおいて開き直してください。';/* 取得失敗を空の一覧と区別する（未取得は null のままにし、画面では読み込めなかった旨を出す） */state.memberFavs=null;}else{state.memberFavs=new Set((fr.favs||[]).map(f=>f.spot_id));}if(pr.profileError){state.memberMsg='プロフィールの読み込みに失敗しました。時間をおいて開き直してください。';state.memberProfile=null;state.memberIncomplete=true;state.memberLoadError=true;return false;}state.memberProfile=pr.profile;if(cr.consentError){state.memberMsg='同意記録の読み込みに失敗しました。時間をおいて開き直してください。';state.memberIncomplete=true;state.memberLoadError=true;return false;}/* 登録完了の判定はプロフィールと同意の両方で行う（再々レビュー指摘）。プロフィールだけあって同意の記録が無い場合も、本人の保留があれば完了処理を再試行する */const localPend=pendingRegistration();const metaPend=pendingRegistrationFromMember(user);const pend=metaPend||localPend;const curVer=memberPolicyVersion();if(localPend&&localPend.userId===user.id&&(!localPend.policyVersion||!curVer||localPend.policyVersion!==curVer)){/* 版が無い・現在の版が分からない・古い版の保留は適用せず、この時点で消す */clearPendingRegistration();}if(metaPend&&(!metaPend.policyVersion||!curVer||metaPend.policyVersion!==curVer)){/* メタデータ側も、版の合わない引き継ぎは適用せず、この時点で消す */const mm=memberApi();if(mm&&mm.clearPendingRegistrationMetadata){try{mm.clearPendingRegistrationMetadata();}catch(e){}}}const pendUsable=!!(pend&&pend.consentAgreed===true&&pend.userId===user.id&&pend.policyVersion&&curVer&&pend.policyVersion===curVer);const incomplete=!pr.profile||!consentComplete(cr.consent);if(incomplete&&pendUsable)return completePendingRegistration(gen,pend).then(r=>{if(gen!==state.memberLoadGen||r==='stale')return true;if(r==='error'){state.memberLoadError=true;state.memberIncomplete=true;return false;}state.memberIncomplete=r!=='done';return r==='done'&&!fr.favsError;});state.memberIncomplete=incomplete;if(incomplete){/* 保留を適用できない未完了は成功扱いにせず、登録の続きへ案内する */state.memberMsg='登録が完了していません。マイページの「登録の続き」から、プロフィールと同意を登録してください。';return false;}/* 登録が完了しているのに本人の保留が残っている場合は古い保留を消す（方針の版が上がったときに、古い保留の内容で同意を記録しないため） */if(pend&&pend.userId===user.id)clearPendingRegistrationAll();return !fr.favsError;});}).catch(()=>{if(gen!==state.memberLoadGen)return true;takeoverStaleBusy(gen);/* 読み込みの失敗で、確認できているログイン状態まで消さない。ユーザーが判明している場合は保持し、未確認として扱う */if(!state.memberUser)state.memberUser=null;state.memberIncomplete=true;state.memberLoadError=true;state.memberMsg='会員情報の読み込みに失敗しました。時間をおいて開き直してください。';return false;});}
function memberFail(err,gen){/* 世代が古い処理の失敗は、新しい処理の状態を上書きしない */if(gen!==undefined&&gen!==state.memberLoadGen)return;state.memberBusy=false;const code=err&&err.code?String(err.code):(err&&err.message?err.message:String(err||''));state.memberMsg=code.includes('captcha')?'ロボット確認がうまくいきませんでした。確認の表示をやり直してから、もう一度押してください。':code==='invalid_credentials'?'ユーザーID（メールアドレス）またはパスワードが違います。':code==='user_mismatch'?'ユーザー確認ができませんでした。ログインし直してください。':code==='consent_required'?'同意のチェックが必要です。':code==='consent_version_mismatch'?'同意の内容が更新されています。最新の内容を確認して、もう一度同意してください。':code==='email_not_confirmed'?'メール確認が済んでいません。確認メールのリンクを開いてからログインしてください。':code.includes('weak_password')?'パスワードの条件を満たしていません。もう少し長いパスワードで、もう一度お試しください。':code.includes('same_password')?'今のパスワードと同じです。違うパスワードを入れてください。':(code.includes('email_exists')||code.includes('already'))?'そのメールアドレスは、すでに別のアカウントで使われています。別のメールアドレスを入れてください。':'処理できませんでした。時間をおいてもう一度お試しください。';}
function fieldVal(id){const el=document.getElementById(id);return el?el.value.trim():'';}
function toggleFavorite(spotId){const m=memberApi();if(!m||!m.enabled)return;const gen=state.memberLoadGen;if(!state.memberUser){/* ログイン後に元のスポットへ戻れるよう、対象を控える */state.favAfterLogin=spotId;state.memberMsg='お気に入りは会員機能です。ログインすると使えます。';state.memberView='login';return enter('member');}const has=!!(state.memberFavs&&state.memberFavs.has(spotId));const op=has?m.removeFavorite(spotId):m.addFavorite(spotId);return op.then(()=>{if(gen!==state.memberLoadGen)return;if(!state.memberFavs)state.memberFavs=new Set();if(has){state.memberFavs.delete(spotId);state.favPulseId=null;}else{state.memberFavs.add(spotId);state.favPulseId=(state.screen==='detail'&&state.spotId===spotId)?spotId:null;}render();}).catch(err=>{memberFail(err,gen);if(gen===state.memberLoadGen)render();});}
function removeFavorite(spotId){const m=memberApi();if(!m||!state.memberUser)return;const gen=state.memberLoadGen;return m.removeFavorite(spotId).then(()=>{if(gen!==state.memberLoadGen)return;if(state.memberFavs)state.memberFavs.delete(spotId);state.memberMsg='お気に入りから外しました。';render();}).catch(err=>{memberFail(err,gen);if(gen===state.memberLoadGen)render();});}
function doMemberLogin(){const m=memberApi();if(!m)return;state.memberReloading=false;if(state.memberBusy)return;const idOrEmail=fieldVal('loginId'),pwEl=document.getElementById('loginPassword'),password=pwEl?pwEl.value:'';if(!idOrEmail||!password){state.memberMsg='ユーザーID（メールアドレス）とパスワードを入れてください。';return render();}const loginToken=readCaptchaToken();if(loginToken===false){state.memberMsg='ロボット確認がまだ終わっていません。確認の表示が終わってから、もう一度押してください。';return render();}state.memberBusy=true;state.memberBusyGen=state.memberLoadGen;state.memberMsg='ログインしています…';render();let opGen=state.memberLoadGen;return m.signIn({idOrEmail:idOrEmail,password:password,captchaToken:loginToken||undefined}).then(()=>{const p=loadMemberState();opGen=state.memberLoadGen;return p;}).then(ok=>{if(opGen!==state.memberLoadGen)return;state.memberBusy=false;/* 会員状態の読み込みで失敗があった場合は、そのエラー表示をログイン成功で消さない（再レビュー指摘6） */if(ok)state.memberMsg='';state.memberView='mypage';/* お気に入り操作からログインへ誘導された場合は、認証が成功してユーザーが判明していれば、付随データの読み込み成否にかかわらず元のスポットの詳細へ戻す */if(state.memberUser&&state.favAfterLogin){const target=state.favAfterLogin;state.favAfterLogin=null;state.spotId=target;state.detailFrom='member';render();return enter('detail');}render();}).catch(err=>{memberFail(err,opGen);if(opGen===state.memberLoadGen)render();});}
function doMemberSocialLogin(provider){const m=memberApi();if(!m||!m.signInWithProvider)return;if(state.memberBusy)return;state.memberBusy=true;state.memberBusyGen=state.memberLoadGen;state.memberMsg='外部サービスのログイン画面へ移動します…';render();/* 成功時はブラウザが外部サービスへ遷移するため、ここへは戻らない。失敗時だけエラー表示に戻す */return m.signInWithProvider(provider).catch(err=>{memberFail(err);render();});}
function recoverPendingRegistration(params,expectedUserId){const m=memberApi();if(!m||!m.currentUser||!expectedUserId)return;/* 同意を得た時点の版が記録されていない保留は作らない（現在の版を後から付け直さない） */if(!params||!params.policyVersion)return;return m.currentUser().then(u=>{/* 保留は、今回の登録で作られた本人（expectedUserId）だと保存時に確認できる場合だけ保存する。本人確認できない場合は保存しない */if(u&&u.id&&u.id===expectedUserId)savePendingRegistration(Object.assign({},params,{userId:u.id}));}).catch(()=>{});}
function doMemberRegister(){const m=memberApi();if(!m)return;state.memberReloading=false;if(state.memberBusy)return;const regGen=state.memberLoadGen;const consent=document.getElementById('regConsent');if(!consent||!consent.checked){state.memberMsg='同意のチェックが必要です。内容を確認してチェックしてください。';return render();}const pwEl=document.getElementById('regPassword');const params={consentAgreed:true,policyVersion:memberPolicyVersion(),loginId:fieldVal('regLoginId'),email:fieldVal('regEmail'),password:pwEl?pwEl.value:'',nickname:fieldVal('regNickname')||null,cityCode:fieldVal('regCityCode')||null,gender:fieldVal('regGender')||null,ageBand:fieldVal('regAgeBand')||null,favoritePurpose:fieldVal('regFavoritePurpose')||null};if(!params.loginId||!params.email||!params.password){state.memberMsg='ユーザーID・メールアドレス・パスワードは必須です。';return render();}const regToken=readCaptchaToken();if(regToken===false){state.memberMsg='ロボット確認がまだ終わっていません。確認の表示が終わってから、もう一度押してください。';return render();}params.captchaToken=regToken||undefined;state.memberBusy=true;state.memberBusyGen=state.memberLoadGen;state.memberMsg='登録しています…';render();return m.signUp(params).then(res=>{/* 世代が変わっていたら、古い登録処理の結果で画面状態を書き換えない。ただし自分が立てた busy が残っている場合は引き継ぎ手がいないため解除する */if(regGen!==state.memberLoadGen){if(state.memberBusyGen===regGen){state.memberBusy=false;state.memberBusyGen=undefined;}return null;}state.memberBusy=false;if(res&&res.pendingEmailConfirmation){/* 保留データは登録が成功した後にだけ、本人の userId と結びつけて保存する（重大1）。userId が返らない場合は本人と結びつけられないため保存しない（その場合は確認後の初回ログイン時に「登録の続き」で完了できる） */if(res.userId)savePendingRegistration(Object.assign({},params,{userId:res.userId}));state.memberView='login';/* 項目17: 登録済みのアドレスでの再登録は秘匿応答で確認メールが届かないため、その場合は「届く場合・届かない場合」の両方に触れる案内にする。文言は2026-12-31に、U-1実地テストの指摘1（確認メールの差出人の補足）への対処と合わせて確定した（Gemini Neonレビュー済み。正本 work/member-test-findings-20261231.md）。指摘2の「同じブラウザで開く」案内は、メタデータ引き継ぎの構造改善で別のブラウザでも引き継げるようになったため、同日中に削除のみの変更で外した */state.memberMsg=res.possiblyExisting?'登録を受け付けました。まだ登録されていないメールアドレスの場合は、差出人「Supabase Auth」・英語の件名で確認メールを送りました。メール内のリンクを開いて確認を済ませてから、ログインしてください。すでに登録済みの場合は確認メールが届きませんので、心当たりがあればそのままログインするか、パスワードの再設定をお試しください。':'確認メールを送りました。差出人は「Supabase Auth」、件名は英語の「Confirm your email address」ですが、スグミルからのメールです。確認が済んだら、ログインしてください。';render();return null;}const lp=loadMemberState();const loadGen=state.memberLoadGen;return lp.then(ok=>{if(loadGen!==state.memberLoadGen)return;/* 保留の消去は会員状態の読み込みが成功してからにする。失敗した場合は保留を残し、次回の読み込みで登録完了を再試行できるようにする（再々レビュー指摘） */if(ok){clearPendingRegistrationAll();state.memberMsg='登録しました。';}else{recoverPendingRegistration(params,res&&res.userId);if(!state.memberUser)state.memberMsg='登録しました。ログインし直すと、登録の続きが表示されます。';}state.memberView=state.memberUser?'mypage':'login';render();});}).catch(err=>{/* アカウント作成の後にプロフィール・同意の保存だけ失敗した場合は、保留を残して次回の読み込みで再試行できるようにする（再レビュー指摘1）。アカウント自体が作られていない失敗ではセッションが無いため保留は残らない */memberFail(err,regGen);if(regGen===state.memberLoadGen)render();if(err&&err.createdUserId)recoverPendingRegistration(params,err.createdUserId);});}
function doMemberReset(){const m=memberApi();if(!m)return;if(state.memberBusy)return;const gen=state.memberLoadGen;const v=fieldVal('loginId');if(!v.includes('@')){state.memberMsg='パスワードの再設定にはメールアドレスが必要です。上の欄にメールアドレスを入れてください。';return render();}const resetToken=readCaptchaToken();if(resetToken===false){state.memberMsg='ロボット確認がまだ終わっていません。確認の表示が終わってから、もう一度押してください。';return render();}state.memberBusy=true;state.memberBusyGen=state.memberLoadGen;state.memberMsg='再設定用のメールを送っています…';render();return m.requestPasswordReset(v,resetToken||undefined).then(()=>{if(gen!==state.memberLoadGen)return;state.memberBusy=false;state.memberMsg='再設定用のメールを送りました。メール内のリンクから進めてください。';render();}).catch(err=>{memberFail(err,gen);if(gen===state.memberLoadGen)render();});}
/* パスワード再設定リンクからの到達を受けて、設定画面へ誘導する
   （登録簿 項目16）。検知は member.js 側の認証イベントで行い、ここは
   受け取りだけを行う */
function enterPasswordReset(){state.memberView='reset';state.memberMsg='';if(state.screen==='member')render();else enter('member');}
function doMemberSetPassword(){const m=memberApi();if(!m||!state.memberUser)return;if(state.memberBusy)return;const gen=state.memberLoadGen;const uid=state.memberUser.id;const p1El=document.getElementById('resetPassword1');const p2El=document.getElementById('resetPassword2');const p1=p1El?p1El.value:'';const p2=p2El?p2El.value:'';/* パスワードは登録時と同じく前後の空白を削らず、そのまま使う */if(!p1){state.memberMsg='新しいパスワードを入れてください。';return render();}if(p1!==p2){state.memberMsg='確認用のパスワードが一致しません。もう一度入れてください。';return render();}state.memberBusy=true;state.memberBusyGen=gen;state.memberMsg='パスワードを設定しています…';render();return m.updatePassword(p1,uid).then(()=>m.currentUser().then(u=>({u}),err=>({uerr:err}))).then(({u,uerr})=>{if(gen!==state.memberLoadGen)return;state.memberBusy=false;/* 設定後の認証ユーザーが、設定した本人と一致する場合だけマイページへ。一致しない・確認できない場合はログイン画面へ戻し、新しいパスワードでのログインを促す */if(!uerr&&u&&u.id===uid){state.memberView='mypage';state.memberMsg='パスワードを設定しました。';}else{state.memberView='login';state.memberMsg='パスワードを設定しました。新しいパスワードでログインしてください。';}render();}).catch(err=>{memberFail(err,gen);if(gen===state.memberLoadGen)render();});}
function doMemberSaveProfile(){const m=memberApi();if(!m||!state.memberUser)return;if(state.memberBusy)return;const uid=state.memberUser.id;const gen=state.memberLoadGen;const fields={nickname:fieldVal('profNickname')||null,city_code:fieldVal('profCityCode')||null,gender:fieldVal('profGender')||null,age_band:fieldVal('profAgeBand')||null,favorite_purpose:fieldVal('profFavoritePurpose')||null,interest_categories:readInterestCategories()};state.memberBusy=true;state.memberBusyGen=gen;state.memberMsg='保存しています…';render();let interestSkipped=false;return m.updateProfile(fields,uid).then(saveRes=>{interestSkipped=!!(saveRes&&saveRes.interestCategoriesSkipped);return Promise.all([m.getProfile().then(p=>({p}),err=>({perr:err})),m.currentUser().then(u=>({u}),err=>({uerr:err}))]);}).then(([pr,ur])=>{/* 世代が変わっていたら状態を書き込まない（新しい処理が busy を引き継ぐ） */if(gen!==state.memberLoadGen)return;state.memberBusy=false;/* 再取得した行が保存時の本人と一致し、認証基盤上の現在のユーザーも本人の場合だけ画面へ反映する */const p=pr.p||null;if(!pr.perr&&!ur.uerr&&ur.u&&ur.u.id===uid&&p&&p.user_id===uid&&state.memberUser&&state.memberUser.id===uid){state.memberProfile=p;state.memberMsg=interestSkipped?'ほかの項目は保存しました。「興味のあるおでかけ」は現在準備中のため、保存できませんでした。':'保存しました。';}else{state.memberMsg='保存内容の確認ができませんでした。時間をおいて開き直してください。';}render();}).catch(err=>{if(gen!==state.memberLoadGen)return;memberFail(err,gen);render();});}
function doMemberComplete(){const m=memberApi();if(!m||!state.memberUser)return;state.memberReloading=false;if(state.memberBusy)return;const gen=state.memberLoadGen;const consent=document.getElementById('compConsent');if(!consent||!consent.checked){state.memberMsg='同意のチェックが必要です。内容を確認してチェックしてください。';return render();}const params={consentAgreed:true,policyVersion:memberPolicyVersion(),expectedUserId:state.memberUser.id,loginId:fieldVal('compLoginId'),nickname:fieldVal('compNickname')||null,cityCode:fieldVal('compCityCode')||null,gender:fieldVal('compGender')||null,ageBand:fieldVal('compAgeBand')||null,favoritePurpose:fieldVal('compFavoritePurpose')||null};if(!params.loginId){state.memberMsg='ユーザーIDを入れてください。';return render();}/* 連携先からメールアドレスが返らなかった場合だけ出る入力欄（compEmail）。あれば必須として扱い、先に Supabase Auth へ登録してから完了処理へ進む */const compEmailEl=document.getElementById('compEmail');const compNewEmail=compEmailEl?fieldVal('compEmail'):'';if(compEmailEl&&!compNewEmail){state.memberMsg='メールアドレスを入れてください。登録に必要な項目です。';return render();}state.memberBusy=true;state.memberBusyGen=gen;state.memberMsg='登録を完了しています…';render();let compEmailSent=false;const completeChain=compNewEmail?m.updateEmail(compNewEmail).then(()=>{compEmailSent=true;/* メール登録の完了後、完了処理を始める前にも世代とユーザーを再確認する（その間にログアウトやアカウント切り替えがあった場合、完了処理が新しい認証セッションで実行されるのを防ぐ。画面側の状態だけでなく、認証基盤上の現在のユーザーでも照合する） */if(gen!==state.memberLoadGen||!state.memberUser||state.memberUser.id!==params.expectedUserId)throw new Error('user_mismatch');return m.currentUser().then(u=>{if(gen!==state.memberLoadGen||!u||u.id!==params.expectedUserId)throw new Error('user_mismatch');return m.completeRegistration(params);});}):m.completeRegistration(params);return completeChain.then(()=>Promise.all([m.getProfile().then(p=>({p}),err=>({perr:err})),(m.getConsent?m.getConsent():Promise.resolve(null)).then(c=>({c}),err=>({cerr:err})),m.currentUser().then(u=>({u}),err=>({uerr:err}))])).then(([pr,cr,ur])=>{/* 処理中にログアウトや別の読み込みが始まっていたら、成功・失敗どちらの結果でも状態を書き込まない（新しい処理の状態を上書きしないため） */if(gen!==state.memberLoadGen)return;state.memberBusy=false;/* 完了の確認は、プロフィールと、現在の版で必要な利用目的を含む同意記録を直接再取得して行う。取得エラーと「記録が無い」は区別し、どちらも完了とは扱わない。再確認の認証ユーザーが本人と一致することも確認する */const consentOk=!cr.cerr&&consentComplete(cr.c);const doneNow=!!(pr.p&&pr.p.user_id===params.expectedUserId&&cr.c&&cr.c.user_id===params.expectedUserId&&consentOk&&!ur.uerr&&ur.u&&ur.u.id===params.expectedUserId);state.memberIncomplete=!doneNow;if(pr.perr||cr.cerr||ur.uerr)state.memberLoadError=true;/* プロフィールの反映は、再確認ユーザーとプロフィール行の両方が本人と一致する場合だけ */if(pr.p&&pr.p.user_id===params.expectedUserId&&!ur.uerr&&ur.u&&ur.u.id===params.expectedUserId)state.memberProfile=pr.p;if(doneNow){clearPendingRegistrationAll();state.memberMsg=compEmailSent?'登録を完了しました。メールアドレスの確認メールを送りました。メール内のリンクを開くと、メールアドレスが登録されます。':'登録を完了しました。';}else{state.memberMsg='登録の確認ができませんでした。時間をおいて開き直してください。';}render();}).catch(err=>{if(gen!==state.memberLoadGen)return;memberFail(err,gen);render();});}
function doMemberWithdraw(){const m=memberApi();if(!m||!state.memberUser)return;state.memberReloading=false;const gen=state.memberLoadGen;state.memberBusy=true;state.memberBusyGen=state.memberLoadGen;state.memberMsg='退会の処理をしています…';render();return m.withdraw().then(()=>{if(gen!==state.memberLoadGen)return;state.memberBusy=false;state.memberUser=null;state.memberProfile=null;state.memberFavs=null;state.memberView='login';state.memberMsg='退会しました。ありがとうございました。';clearPendingRegistration();render();}).catch(err=>{memberFail(err,gen);if(gen===state.memberLoadGen){state.memberView='mypage';render();}});}
function enter(screen){/* 結果画面から離れる前に、いまのスクロール位置をブラウザ履歴の現在の
  エントリへ書き込む。ブラウザの「戻る」で戻ってきたとき、履歴側に残した値から復元する
  （2026-11-29 シナリオ第4弾所見：ブラウザの戻るでは位置が先頭に戻っていた）。 */
  if(state.screen==='results'&&typeof history!=='undefined'&&history.replaceState){try{const b=document.getElementById('sheetBody');const sc=b&&typeof b.scrollTop==='number'?b.scrollTop:(state.resultsView&&typeof state.resultsView.scroll==='number'?state.resultsView.scroll:0);history.replaceState({screen:'results',scroll:sc},'','#results');}catch(e){}}
  state.history.push({screen:state.screen,spotId:state.spotId});state.screen=screen;if(screen!=='detail')state.spotNotFound=false;state._pushed=(state._pushed||0)+1;history.pushState({screen},'',hashForScreen(screen,state.spotId));render();}
/* A4-2第1段（パッケージ3、2026-12-25）：詳細画面のときだけ URL を
   #spot=<スポットID> とし、他の画面は従来どおり #<画面名> とする。
   検索状態のURL化（第2段）は実装しない（判断スワイプ id190）。 */
function hashForScreen(screen,spotId){return screen==='detail'&&spotId?`#spot=${encodeURIComponent(spotId)}`:`#${screen}`;}
/* 起動時のハッシュ解釈：#spot=<id> で該当スポットがあれば詳細を初期表示に
   し、計測（trackSpotView）を1回だけ走らせる。存在しない・形式が不正な
   場合はホームを表示し、確定文言（決定97）の案内を出す。既存の画面
   ハッシュ（#results 等）は従来どおりホーム初期表示（状態復元は第2段）。 */
function initSpotFromHash(){let h='';try{h=(typeof location!=='undefined'&&location.hash)||'';}catch(e){h='';}if(!h.startsWith('#spot='))return;let id='';try{id=decodeURIComponent(h.slice('#spot='.length));}catch(e){id='';}const spot=id?SPOTS.find(s=>s.id===id):null;if(spot){state.spotId=spot.id;state.detailFrom='home';state.screen='detail';state.history=[{screen:'home',spotId:null}];analyticsCall('trackSpotView',spot.id);}else{state.spotNotFound=true;state.screen='home';}}
function back(){state._pushed=Math.max(0,(state._pushed||0)-1);const prev=state.history.pop();if(prev){state.screen=prev.screen;state.spotId=prev.spotId;}else{/* 内部履歴が無い場合は、詳細の遷移元（会員画面など）へ戻す（軽微14） */state.screen=state.screen==='detail'?(state.detailFrom||'home'):'home';}if(history.replaceState)history.replaceState({screen:state.screen},'',hashForScreen(state.screen,state.spotId));render();}
function backButton(){/* アプリ内の「戻る」はブラウザ履歴を1つ消費し、実際の遷移は popstate 側の back() に任せる（2026-11-28 シナリオテスト第1弾の指摘：従来は replaceState で現在の履歴エントリを書き換えるだけだったため、アプリ内「戻る」の後にブラウザの戻るを押すと、内部履歴とブラウザ履歴のずれで意図しない画面（条件画面）に戻っていた）。履歴エントリが無い場合（直接開いた等）は従来どおり内部履歴だけで戻る。 */
  if((state._pushed||0)>0&&typeof history.back==='function'){history.back();}else{back();}}
window.addEventListener('popstate',e=>{back();/* 履歴エントリにスクロール位置が残っていれば、
  描画直後・次フレーム・少し遅れての3回で同じ値を入れ直す（レイアウト確定前だと
  入れた値が丸められるため。attachSheet の復元と同じ作法）。 */
  const st=e&&e.state;if(st&&typeof st.scroll==='number'&&state.screen==='results'){const apply=()=>{const b=document.getElementById('sheetBody');if(b)b.scrollTop=st.scroll;};apply();if(typeof requestAnimationFrame==='function')requestAnimationFrame(apply);if(typeof setTimeout==='function')setTimeout(apply,400);}});
/* 初期状態の条件（2026-12-19 本人決定「初期状態を緩くする。必須は自分で
   付けたときだけ効く」）: 用途プリセットの「必須」は初期値として入れず、
   「できれば」に読み替える。プリセット由来の条件は evaluate 側で一致／
   候補の分類だけに使い、候補からの除外はしない。除外が効くのは、利用者
   が条件画面・クイック条件・チップで自分で「必須」にした条件だけ。
   徒歩の初期値は15分（2026-12-19 本人決定。15分を超える場所も除外せず
   候補側に残る）。INTENTS の定義自体は用途の基本条件の正本として
   変えない（テスト・フィルタ画面の行構成も定義を参照している）。 */
function initialFilters(intent){const f=copy(INTENTS[intent].conditions);for(const k of Object.keys(f))if(f[k]==='must')f[k]='prefer';if(f.price===undefined)f.price='prefer';return f;}
function chooseIntent(intent){state.intent=intent;state.destCategory=null;state.filters=initialFilters(intent);state.priceMode=state.filters.price==='must'?'freeOnly':state.filters.price==='prefer'?'freePrefer':'includePaid';state.walkMinutes=15;state.relaxed=new Set();state.history=[{screen:'home',spotId:null}];state.screen='results';state._pushed=(state._pushed||0)+1;history.pushState({screen:'results'},'','#results');render();}
/* 行き先スポット（destination_category を持つ施設単位スポット）は、設備系の
   全用途から除外し、行き先用途では行き先スポットだけを出す（決定14の併存
   ルール。行き先は子連れ設備の facts を持つため、そのままだと授乳・おむつ
   等の設備用途に施設単位で混入する）。 */
function supportsIntent(spot){const f=(spot&&spot.facts)||{};const isDest=isDestinationSpot(spot);if(state.intent==='destination')return isDest;if(isDest)return false;switch(state.intent){case 'rest':case 'eat':return f.seating===true;case 'diaper':return f.diaper_table===true;case 'kids':return f.kids_space===true;case 'nursing':return f.nursing_room===true;case 'toilet':return f.toilet===true;case 'work':return f.workspace===true;case 'charge':return f.power_available===true;case 'storage':return f.luggage_storage===true;default:return false;}}
/* 料金の正本は fee_type（新しい調査で書く項目）。旧項目 price しかないスポットは
   price を読み、両方ある場合は fee_type を優先する。「無料」の条件が price/fee の
   2キーに分かれて別々の項目を読むと、同じ場所で判定が食い違う（2026-11-28
   シナリオテスト S01 の不具合）。そのため両キーは必ずこの1関数で判定する。 */
function feeCondValue(f){const v=(f.fee_type&&f.fee_type!=='UNKNOWN')?f.fee_type:f.price;return v==='FREE'?'yes':v==='PAID'?'no':(v==='CONDITIONAL_FREE'||v==='PURCHASE_REQUIRED')?'conditional':'unknown';}
/* 表示用：解決した料金の値そのもの（既知の enum でなければ null）。詳細画面では
   price と fee_type を別々に出さず、この値で1つだけ表示する（Codexレビュー
   2026-11-28 の指摘：詳細画面に旧来の二重表示が残っていた）。 */
function feeValueOf(f){const v=(f.fee_type&&f.fee_type!=='UNKNOWN')?f.fee_type:f.price;return (v==='FREE'||v==='PAID'||v==='CONDITIONAL_FREE'||v==='PURCHASE_REQUIRED')?v:null;}
function condValue(spot,key){const f=spot.facts;switch(key){
  case 'price': case 'fee': return feeCondValue(f);
  case 'purchaseNo':return f.purchase_required===false?'yes':f.purchase_required===true?'no':'unknown';
  case 'walk':return 'unknown'; // dynamic origin has no verified walking route or duration
  case 'age':return f.age_eligibility===true?'yes':f.age_eligibility===false?'no':'unknown';
  case 'indoorType':return f.indoor_type==='INDOOR'?'yes':f.indoor_type==='OUTDOOR'?'no':f.indoor_type==='MIXED'?'conditional':'unknown';
  case 'category':{if(state.intent!=='destination'||!state.destCategory)return 'yes';const v=f.destination_category;return !v||v==='UNKNOWN'?'unknown':v===state.destCategory?'yes':'no';}
  default:{const v=f[CONDS[key].attr];return v===true?'yes':v===false?'no':'unknown';}
}}
function condText(key,status){if(status==='yes')return `${CONDS[key].label} ✓`;if(status==='no'){if(key==='price'||key==='fee')return '有料';return `${CONDS[key].label}：条件外`;}if(status==='conditional')return `${CONDS[key].label}：条件付き`;return `${CONDS[key].label}：未確認`;}
function evaluate(spot){let missing=[],negative=[],relaxedMissing=[],soft=[];const preset=(INTENTS[state.intent]||{}).conditions||{};for(const [key,mode] of Object.entries(state.filters)){if(mode==='off')continue;const v=condValue(spot,key);if(mode==='prefer'){/* 用途プリセットで「必須」だった条件が「できれば」にある間は、初期条件として一致／候補の分類だけに使う（2026-12-19 本人決定）。合わないことが確認できている場所も除外せず候補（B）に回す。利用者が自分で「必須」にした条件だけが除外（D）に効く */
    if(preset[key]==='must'){if(v==='yes')continue;if(state.relaxed.has(key))relaxedMissing.push({key,v});else missing.push({key,v});continue;}
    if(v!=='yes')soft.push({key,v});continue;}if(v==='no'){negative.push(key);continue;}if(v!=='yes'){if(state.relaxed.has(key))relaxedMissing.push({key,v});else missing.push({key,v});}}
  if(negative.length)return {kind:'D',negative,missing,soft};
  if(missing.length)return {kind:'B',missing,soft};
  if(relaxedMissing.length)return {kind:'B',missing:relaxedMissing,soft}; // 2026-11-16 本人指示: 広げた条件だけが未確認の候補は条件内として扱う
  return {kind:'A',missing:[],soft};
}
function activeChips(){return Object.entries(state.filters).filter(([,v])=>v!=='off').map(([k,v])=>{const relaxed=state.relaxed.has(k);const cur=relaxed?'未確認も含む':v==='must'?'必須':'できれば';const next=v==='must'?(k==='walk'?'できれば':relaxed?'できれば':'未確認も含む'):'指定しない';const label=`${CONDS[k].label}${k==='walk'?` ${state.walkMinutes}分`:''}`;return `<button class="chip ${relaxed?'relaxed':''}" data-action="chipCondition" data-key="${k}" aria-label="${esc(label)}：${cur}。タップで${next}に変更">${esc(label)} · ${cur}</button>`;}).join('');}
function cycleChipCondition(key){const mode=state.filters[key]||'off';if(mode==='must'&&key!=='walk'&&!state.relaxed.has(key)){state.relaxed.add(key);}else if(mode==='must'){state.relaxed.delete(key);state.filters[key]='prefer';if(key==='price')state.priceMode='freePrefer';}else if(mode==='prefer'){state.filters[key]='off';state.relaxed.delete(key);if(key==='price')state.priceMode='includePaid';}else{state.filters[key]='must';if(key==='price')state.priceMode='freeOnly';}render();}
function quickConditions(){const keys=QUICK_CONDS[state.intent]||[];return `<section class="quick-conditions"><h2>よく使う条件</h2><div class="quick-grid">${keys.map(k=>{const mode=state.filters[k]||'off';const next=mode==='must'?'できれば':mode==='prefer'?'指定しない':'必須';const label=CONDS[k].label+(k==='walk'?` ${state.walkMinutes}分`:'');return `<button class="quick-button mode-${mode}" data-action="quickCondition" data-key="${k}" aria-label="${esc(label)}：${mode==='must'?'必須':mode==='prefer'?'できれば':'指定しない'}。タップで${next}に変更"><strong>${esc(label)}</strong><span>${mode==='must'?'必須':mode==='prefer'?'できれば':'指定しない'}</span></button>`}).join('')}</div></section>`;}
function cycleQuickCondition(key){const mode=state.filters[key]||'off';const next=mode==='must'?'prefer':mode==='prefer'?'off':'must';state.filters[key]=next;if(key==='price')state.priceMode=next==='must'?'freeOnly':next==='prefer'?'freePrefer':'includePaid';if(next!=='must')state.relaxed.delete(key);render();}
function unknownName(k){return k==='purchase_required'?'購入不要':ATTRS[k]||k;}
function unknownSummary(spot){const unknown=Object.entries(spot.facts).filter(([k,v])=>k!=='current_available'&&!HIDDEN_FACT_KEYS.includes(k)&&(v===null||v==='UNKNOWN')).map(([k])=>`${unknownName(k)}：未確認`);return unknown.length?`<p class="evidence-unknown">${esc(unknown.join('／'))}</p>`:'';}
/* 帯の圧縮は画面側の明示指定（compact=true で .top-compact を付ける）。
   ホーム画面だけが圧縮を使う（デザイン第2段、2026-12-31、DESIGN.md §4）。 */
function renderHeader(title,backTo=true,compact=false){return `<header class="top${compact?' top-compact':''}">${backTo?'<button class="icon-btn" data-action="back" aria-label="戻る"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 4-8 8 8 8"/></svg></button>':''}<div><small>スグミル</small><h1>${title}</h1></div></header>`;}
/* トップの用途の並び（登録簿 項目14・案A）: ログイン中の会員が
   「よく使う用途」を選んでいる場合は、その用途を先頭に置き、残りを
   定義順にする。未選択・未ログイン時は定義順のまま。端末の非表示設定
   （wp9.js 側の state.hiddenIntents）で隠した用途は、選んでいても
   出さない（非表示を優先する。設計案の推奨形）。並び替えは表示だけの
   処理で、検索や結果の並びには影響させない。集計にも使わない。 */
function homeIntentEntries(){const hidden=(state&&state.hiddenIntents)||new Set();const entries=Object.entries(INTENTS).filter(([id])=>!hidden.has(id));const fav=state.memberUser&&state.memberProfile?state.memberProfile.favorite_purpose:null;if(fav&&INTENTS[fav]&&!hidden.has(fav)){const idx=entries.findIndex(([id])=>id===fav);if(idx>0){const e=entries.splice(idx,1)[0];entries.unshift(e);}}return entries;}
function renderHome(){return `${renderHeader('今、何したい？',false,true)}<section class="intro"><p>今いる場所：みなとみらい駅</p><p class="muted">施設入口までの徒歩目安です。館内移動と現在の空き状況は未確認です。</p></section><section class="intent-grid">${homeIntentEntries().map(([id,i])=>`<button class="intent" data-action="intent" data-id="${id}"><span class="ic ic-${id}" aria-hidden="true">${i.icon}</span><strong>${i.label}</strong><small>${i.sub}</small></button>`).join('')}</section><p class="footnote">公式情報をもとに作成しています。最新の営業状況は現地でご確認ください。</p><div class="home-tools"><button class="secondary" data-action="member">マイページ・会員</button></div>`;}
function card(spot,result){const key=state.intent;const important=key==='rest'?['price','indoor','purchaseNo','seating']:key==='eat'?['seating','eating','outsideFood','price','indoor']:key==='diaper'?['diaper','male']:key==='kids'?['kids','price','indoor','age']:key==='nursing'?['nursing']:['toilet'];const badge=result.kind==='A'?'条件に一致':result.kind==='B'?'一部条件を確認できません':'条件を広げると候補になります';const unresolved=result.missing?.map(x=>condText(x.key,x.v)).join('／');return `<article class="card state-${result.kind}"><div class="badge">${badge}</div><h3>${esc(spot.name)}</h3><p class="facility">${esc(spot.facility)}</p>${unresolved?`<p class="alert">${esc(unresolved)}</p>`:''}<div class="facts">${important.map(k=>{const v=condValue(spot,k);return `<span class="fact ${v}">${esc(condText(k,v))}</span>`}).join('')}</div><p class="meta">${esc(spot.walk.label)}</p>${unknownSummary(spot)}<button class="primary" data-action="detail" data-id="${spot.id}">詳しく見る</button></article>`;}
function renderResults(){const i=INTENTS[state.intent];const evaluated=SPOTS.filter(supportsIntent).map(s=>({s,e:evaluate(s)}));const a=evaluated.filter(x=>x.e.kind==='A'),b=evaluated.filter(x=>x.e.kind==='B'),c=evaluated.filter(x=>x.e.kind==='C');const noTrusted=!a.length;let html=`${renderHeader(`${i.icon} ${i.label}`)}<div class="result-head"><div><strong>みなとみらい</strong><small>出発：みなとみらい駅</small></div><button class="secondary" data-action="filter">条件</button></div><div class="chips">${activeChips()}</div>${quickConditions()}`;
  if(noTrusted)html+=`<section class="zero"><h2>条件に一致する場所は見つかりませんでした。</h2><p>未確認の候補は別に表示します。条件を広げる場合は、変更内容を選んでください。</p>${relaxOptions()}</section>`;
  if(a.length)html+=`<section><h2>条件に一致</h2>${a.map(x=>card(x.s,x.e)).join('')}</section>`;
  if(b.length)html+=`<section><h2>未確認の候補</h2>${b.map(x=>card(x.s,x.e)).join('')}</section>`;
  if(c.length)html+=`<section><h2>条件を広げると候補になります</h2>${c.map(x=>card(x.s,x.e)).join('')}</section>`;
  if(!noTrusted)html+=`<section class="relax-block"><h2>条件を広げる</h2>${relaxOptions()}</section>`;
  return html;
}
function relaxOptions(){const options=[];for(const [key,mode] of Object.entries(state.filters)){if(mode==='must'&&!state.relaxed.has(key)&&key!=='walk'){const exists=SPOTS.filter(supportsIntent).some(s=>{const v=condValue(s,key);return v==='unknown'||v==='conditional';});if(exists)options.push(`<button class="option" data-action="relax" data-key="${key}">「${esc(CONDS[key].label)}：未確認」も含める →</button>`);}}
  if(state.filters.indoor==='must')options.push('<button class="option" data-action="downgrade" data-key="indoor">屋外も含める（屋内を「できれば」に変更） →</button>');
  if(state.walkMinutes<15&&state.filters.walk!=='off')options.push('<button class="option" data-action="walk15">徒歩15分まで広げる →</button>');
  if(state.priceMode==='freeOnly'&&state.filters.price==='must')options.push('<button class="option" data-action="pricePref">無料を「できれば」に変更する →</button>');
  return options.length?`<div class="options">${options.join('')}</div>`:'<p class="muted">追加で広げられる条件はありません。</p>';
}
function evaluateWithRelax(spot,key){const v=condValue(spot,key);if(v==='no')return 'D';for(const [k,mode] of Object.entries(state.filters)){if(mode!=='must'||k===key||state.relaxed.has(k))continue;const other=condValue(spot,k);if(other==='no'||other==='unknown'||other==='conditional')return 'B';}return 'B';}
function renderFilter(){const keys=Object.keys(CONDS).filter(k=>Object.prototype.hasOwnProperty.call(INTENTS[state.intent].conditions,k)||['price','indoor','purchaseNo','seating','walk'].includes(k));const rowLabel=k=>k==='walk'?'徒歩圏内の扱い':CONDS[k].label;const filterRow=k=>`<label class="filter-row"><span>${esc(rowLabel(k))}</span><select data-filter="${k}"><option value="off" ${state.draft.filters[k]==='off'||!state.draft.filters[k]?'selected':''}>指定しない</option><option value="must" ${state.draft.filters[k]==='must'?'selected':''}>必須</option><option value="prefer" ${state.draft.filters[k]==='prefer'?'selected':''}>できれば</option></select></label>`;return `${renderHeader('条件を選ぶ')}<div class="pad"><button class="secondary" data-action="resetDraft">条件を初期値に戻す</button></div><p class="muted pad">条件を「必須」にすると、公式情報でその条件を確認できた場所が「条件に一致」として上に並び、確認できていない場所は下の「未確認の候補」に出ます。合わないことが確認できている場所が候補から外れるのは、「必須」にした条件だけです。用途を選んだ直後の基本条件は「できれば」になっており、合わない場所も候補に出ます。「できれば」は、合う場所を並び順で優遇します。</p><section class="filter-section"><h2>利用料金</h2><div class="radio-row">${[['freeOnly','無料のみ'],['freePrefer','無料優先'],['includePaid','有料も含む']].map(([v,t])=>`<label><input type="radio" name="priceMode" value="${v}" ${state.draft.priceMode===v?'checked':''}>${t}</label>`).join('')}</div></section><section class="filter-section"><h2>条件</h2>${keys.filter(k=>k!=='price').map(filterRow).join('')}<label class="filter-row"><span>徒歩の分数</span><select id="walkRange">${[5,10,15].map(n=>`<option value="${n}" ${state.draft.walkMinutes===n?'selected':''}>${n}分</option>`).join('')}</select></label></section>${state.intent==='destination'?`<section class="filter-section"><h2>行き先の種類</h2><label class="filter-row"><span>種類で絞る</span><select data-dest-category><option value="" ${!state.draft.destCategory?'selected':''}>すべて</option>${Object.entries(DEST_CATEGORY_LABELS).map(([v,t])=>`<option value="${v}" ${state.draft.destCategory===v?'selected':''}>${t}</option>`).join('')}</select></label></section>`:''}<section class="filter-section"><h2>車椅子・ベビーカー</h2>${['stepFree','elevator','accessibleToilet','stroller'].map(filterRow).join('')}</section><div class="sticky"><p class="filter-count" id="filterCandidateCount" role="status">この条件では ${draftCandidateCount()}件が候補に残ります（全エリア・距離は含みません）</p><button class="primary" data-action="applyFilter">この条件で探す</button></div>`;}
function factCopy(k,v){const label=ATTRS[k]||k;if(v===null||v===undefined||v==='UNKNOWN')return `${unknownName(k)}：未確認`;if(v==='FREE')return '無料';if(v==='CONDITIONAL_FREE')return '条件付き無料';if(v==='PURCHASE_REQUIRED')return '購入が必要';if(v==='PAID')return '有料';if(k==='seating'&&v==='indoor')return '屋内の座席あり';const yes={seating:'座席あり',free_seating:'無料で座れる',indoor:'屋内',purchase_required:'購入が必要',eating_allowed:'飲食可能',outside_food_allowed:'持ち込み飲食可能',kids_space:'キッズスペースあり',diaper_table:'おむつ交換台あり',male_accessible:'男性も利用可能',nursing_room:'授乳室あり',toilet:'トイレあり',accessible_toilet:'多目的トイレあり',elevator_present:'エレベーターあり',step_free:'段差のない経路で到達できます',stroller_ok:'ベビーカーのまま入れます',wifi_available:'Wi-Fiあり',power_available:'電源あり',calls_allowed:'通話・Web会議可',food_allowed:'飲食可能',suitcase_ok:'スーツケース可',ic_payment:'IC支払い可',parking_available:'駐車場あり',accessible_parking:'車椅子用駐車枠あり',hot_water_available:'お湯あり',microwave_available:'電子レンジあり',private_room_available:'個室あり',kids_toilet:'キッズトイレあり',stroller_rental:'ベビーカーレンタルあり',rest_area:'休憩所あり',ostomate:'オストメイトあり',ostomate_toilet:'オストメイト対応トイレあり',escalator_present:'エスカレーターあり',elevator:'エレベーターあり',baby_chair:'ベビーチェアあり',care_bed:'ケアベッドあり',child_toilet:'子ども用トイレあり',childcare_available:'託児あり',coin_locker:'コインロッカーあり',coin_lockers:'コインロッカーあり',locker:'ロッカーあり',coworking:'コワーキングスペースあり',drop_in:'ドロップイン利用可',food_court:'フードコートあり',has_nursing_room:'授乳室あり',has_wifi:'Wi-Fiあり',hot_water:'お湯あり',milk:'ミルクあり',nursing:'授乳できます',parking:'駐車場あり',parking_accessible:'車椅子用駐車枠あり',power_outlet:'電源あり',reading_seats:'閲覧席あり',rest:'休憩所あり',shower_available:'シャワーあり',study_space:'学習スペースあり',wheelchair_rental:'車椅子レンタルあり',wifi:'Wi-Fiあり',wifi_free:'無料Wi-Fiあり'};const no={seating:'座席なし',free_seating:'無料では座れない',indoor:'屋内ではない',purchase_required:'購入不要',eating_allowed:'飲食不可',outside_food_allowed:'持ち込み飲食不可',kids_space:'キッズスペースなし',diaper_table:'おむつ交換台なし',male_accessible:'男性は利用不可',nursing_room:'授乳室なし',toilet:'トイレなし',accessible_toilet:'多目的トイレなし',elevator_present:'エレベーターなし',step_free:'段差のない経路では到達できません',stroller_ok:'ベビーカーのままでは入れません',wifi_available:'Wi-Fiなし',power_available:'電源なし',calls_allowed:'通話・Web会議不可',food_allowed:'飲食不可',suitcase_ok:'スーツケース不可',ic_payment:'IC支払い不可',parking_available:'駐車場なし',accessible_parking:'車椅子用駐車枠なし',hot_water_available:'お湯なし',microwave_available:'電子レンジなし',private_room_available:'個室なし',kids_toilet:'キッズトイレなし',stroller_rental:'ベビーカーレンタルなし',rest_area:'休憩所なし',ostomate:'オストメイトなし',ostomate_toilet:'オストメイト対応トイレなし',escalator_present:'エスカレーターなし',elevator:'エレベーターなし',baby_chair:'ベビーチェアなし',care_bed:'ケアベッドなし',child_toilet:'子ども用トイレなし',childcare_available:'託児なし',coin_locker:'コインロッカーなし',coin_lockers:'コインロッカーなし',locker:'ロッカーなし',coworking:'コワーキングスペースなし',drop_in:'ドロップイン利用不可',food_court:'フードコートなし',has_nursing_room:'授乳室なし',has_wifi:'Wi-Fiなし',hot_water:'お湯なし',milk:'ミルクなし',nursing:'授乳できません',parking:'駐車場なし',parking_accessible:'車椅子用駐車枠なし',power_outlet:'電源なし',reading_seats:'閲覧席なし',rest:'休憩所なし',shower_available:'シャワーなし',study_space:'学習スペースなし',wheelchair_rental:'車椅子レンタルなし',wifi:'Wi-Fiなし',wifi_free:'無料Wi-Fiなし'};return v===true?(yes[k]||`${label}：はい`):(no[k]||`${label}：いいえ`);}
function candidateReasonText(spot,key){
  if(key==='walk')return spot.walk.direct?'駅直結 ✓':`徒歩${state.walkMinutes}分以内 ✓`;
  const labels={toilet:'トイレあり',diaper:'おむつ交換台あり'};
  return `${labels[key]||CONDS[key].label} ✓`;
}
function unknownQuestion(k){
  const questions={free_seating:'無料で座れるか',purchase_required:'購入不要か',eating_allowed:'飲食可能か',outside_food_allowed:'持ち込み飲食可能か',price:'利用料金',age_eligibility:'対象年齢',current_available:'現在の利用可否'};
  return questions[k]||`${unknownName(k)}か`;
}
function floorTokensOf(str){const out=new Set();const s=String(str??'');for(const m of s.matchAll(/(B?\d+F|中\d+F)/g))out.add(m[1]);for(const m of s.matchAll(/(\d+(?:・\d+)+)F/g))m[1].split('・').forEach(n=>out.add(n+'F'));return out;}
function floorLineHtml(spot){
  const floor=String(spot.floor??'');
  if(!floor||floor.includes('未確認'))return '';
  const loc=String(spot.location??'');
  if(loc.includes(floor))return '';
  const ft=floorTokensOf(floor),lt=floorTokensOf(loc);
  if(ft.size&&[...ft].every(t=>lt.has(t)))return '';
  return `<p>階：${esc(floor)}</p>`;
}
function renderDetail(){
  const spot=SPOTS.find(s=>s.id===state.spotId);
  if(!spot)return renderResults();
  /* 履歴は詳細を開いた時点で端末内に記録する（設計書 第9節。サーバーへ送らない）。
     会員まわり（履歴・お気に入り）の失敗で詳細画面の描画自体は止めない（中7） */
  let favHtml='';
  try{
    const mApi=memberApi();if(mApi&&mApi.history)mApi.history.record(spot.id);
    favHtml=!memberReady()?'':(state.memberUser&&state.memberFavs&&state.memberFavs.has(spot.id)
      ?`<section class="fav-row"><button class="secondary fav-btn${state.favPulseId===spot.id?' fav-pulse':''}" data-action="favToggle" data-id="${esc(spot.id)}" aria-pressed="true">★ お気に入り済み（タップで外す）</button></section>`
      :state.memberUser
        ?`<section class="fav-row"><button class="secondary fav-btn" data-action="favToggle" data-id="${esc(spot.id)}" aria-pressed="false">☆ お気に入りに追加</button></section>`
        :`<section class="fav-row"><button class="secondary fav-btn" data-action="favToggle" data-id="${esc(spot.id)}" aria-pressed="false">☆ お気に入り（会員専用・ログインすると追加できます）</button></section>`);
    /* パルスは追加直後の1回だけ（再描画で再生しないよう、付けたら印を消す） */
    if(state.favPulseId&&state.favPulseId===spot.id)state.favPulseId=null;
  }catch(e){favHtml='';}
  const e=evaluate(spot);
  const ACCESS_KEYS=['elevator_present','step_free','stroller_ok']; // 多目的トイレはアクセスではなく特徴（2026-11-28 本人指摘で分類見直し）
  const WORK_KEYS=['workspace','wifi_available','power_available','calls_allowed','food_allowed','fee_type','time_limit_note'];
  const STORAGE_KEYS=['luggage_storage','storage_type','locker_sizes','suitcase_ok','ic_payment','fee_from','fee_note','payment_methods'];
  const PARKING_KEYS=['parking_available','parking_capacity','parking_fee_note','accessible_parking']; // 駐車場セクション（決定63）で扱うため特徴欄からは外す
  const NURSING_EQUIP_KEYS=['hot_water_available','microwave_available']; // 授乳室の設備セクション（決定63）で扱うため特徴欄からは外す
  /* 行き先スポット（決定14）: 基本情報と子連れ設備は専用セクションで出すため、
     行き先のキー群と子連れ設備の流用キー（授乳・おむつ・持込）は特徴欄と
     未確認の注意から外す。設備スポットの表示は従来どおり。 */
  const isDest=isDestinationSpot(spot);
  const DEST_SECTION_KEYS=isDest?['destination_category','indoor_type','target_age_note','kids_toilet','stroller_rental','rest_area','nursing_room','diaper_table','outside_food_allowed','stroller_ok','fee_type']:[];
  const SECTION_KEYS=[...ACCESS_KEYS,...WORK_KEYS,...STORAGE_KEYS,...PARKING_KEYS,...NURSING_EQUIP_KEYS,...DEST_SECTION_KEYS,'price','accessible_toilet']; // 多目的トイレは特徴欄に常時表示（キー自体が無いスポットでも未確認タイルを出す。アクセス欄時代の常時表示を維持するため）
  const known=Object.entries(spot.facts).filter(([k,v])=>!SECTION_KEYS.includes(k)&&!HIDDEN_FACT_KEYS.includes(k)&&v!==null&&v!=='UNKNOWN');
  const unknown=Object.entries(spot.facts).filter(([k,v])=>!SECTION_KEYS.includes(k)&&!HIDDEN_FACT_KEYS.includes(k)&&k!=='current_available'&&(v===null||v==='UNKNOWN')).map(([k])=>`${unknownQuestion(k)}は未確認`);
  const feeVal=feeValueOf(spot.facts);
  /* 料金の表示方針（2026-11-28、Codex再レビューの指摘を受けて明文化）:
     解決した値があれば1つだけ表示する。値がなく、料金フィールド自体は
     あるスポットは「利用料金は未確認」と注意に出す。料金フィールドが
     そもそも無いスポット（公衆トイレ等、料金が意味を持たない種別が大半）
     には料金の表示も注意も出さない — 調査していない項目を「未確認」と
     並べると、本当に確認が必要な注意が埋もれるため。作業環境の料金行は
     作業スポットの項目として常時出す（未確認は未確認として表示）。 */
  /* 行き先は料金を「おでかけ情報」のタイルで出すため、未確認の注意へは
     重ねて出さない（Codex関門レビュー 2026-12-11 の中指摘：重複表示）。 */
  if(!isDest&&!feeVal&&('price' in spot.facts||'fee_type' in spot.facts))unknown.push('利用料金は未確認');
  /* 詳細画面の事実表示は全セクションでタイル（まる囲み）に統一する
     （2026-11-28 現地レビュー指摘：セクションごとに表示形式が違うと読みにくい）。
     確認済み=白タイル+✓、未確認=グレー、否定（〜不可・なし）=赤系。 */
  const tile=(text,cls)=>`<span class="fact-tile${cls?' '+cls:''}">${esc(text)}</span>`;
  const factTile=(k,v)=>tile(factCopy(k,v),(v===null||v===undefined||v==='UNKNOWN')?'tile-unknown':(v===false?'tile-no':''));
  const textTile=(label,v)=>{const unk=v===null||v===undefined||v===''||v==='UNKNOWN';return tile(`${label}：${unk?'未確認':v}`,unk?'tile-unknown':'');};
  const feeTile=isDest?'':(feeVal?factTile('fee_type',feeVal):'');
  /* 確認日の表示（決定64、2026-12-04 本人決定A案・2026-12-13 実装）:
     詳細画面の「特徴」の末尾に小さな1行で出す。日付はスポット自身の
     checked_at（確認した日）を使い、値が無いスポットには出さない
     （無い日付は作らない）。形式が YYYY-MM-DD でない値も出さない。 */
  const checkedLine=(()=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(spot.checked_at||'');return m?`<p class="muted checked-date">公式情報の確認日：${m[1]}年${Number(m[2])}月${Number(m[3])}日</p>`:'';})();
  const accessRows=`<div class="fact-grid">${(isDest?ACCESS_KEYS.filter(k=>k!=='stroller_ok'):ACCESS_KEYS).map(k=>factTile(k,spot.facts[k])).join('')}</div>`;
  const workSection=spot.facts.workspace===true?`<section><h2>作業環境</h2><div class="fact-grid">${['wifi_available','power_available','calls_allowed','food_allowed'].map(k=>factTile(k,spot.facts[k])).join('')}${factTile('fee_type',feeVal)}${textTile('時間制限',spot.facts.time_limit_note)}</div></section>`:'';
  /* 充電・電源セクション（2026-12-01 決定46の追加仕様）: 電源は作業環境セクション
     （workspace のスポットだけ表示）でしか出ず、電源単独のスポット（作業スペース
     ではないが電源が確認できている場所）では詳細のどこにも電源が出なかった。
     作業スポットでない場合に限り、電源の確認結果があれば専用セクションで出す。
     未確認（null）の場合は出さない（料金と同じく、調べていない項目を並べない）。 */
  const powerSection=spot.facts.workspace!==true&&(spot.facts.power_available===true||spot.facts.power_available===false)?`<section><h2>充電・電源</h2><div class="fact-grid">${factTile('power_available',spot.facts.power_available)}</div></section>`:'';
  /* 駐車場セクション（2026-12-01 決定63）: 駐車場は施設の属性として、公式確認
     できた場合のみ記録する。有無が確定（true/false）している場合に限り専用
     セクションで出し、未確認のスポットには出さない（充電・電源と同じ方針）。
     台数は数値の場合「約○台」の概数表記で出し（数値を断定値に見せない。決定63
     の仕様、v71 レビュー指摘で修正）、概数を含む文字列はそのままの表記で出す。
     車椅子用枠・料金メモは確定している分だけ出す。
     条件フィルタには第1段では入れない（戦略確定①）。 */
  const capVal=spot.facts.parking_capacity;
  const capText=capVal===null||capVal===undefined?null:(typeof capVal==='number'?`約${capVal}台`:(/台$/.test(String(capVal))?String(capVal):`${capVal}台`));
  const parkingSection=(spot.facts.parking_available===true||spot.facts.parking_available===false)?`<section><h2>駐車場</h2><div class="fact-grid">${factTile('parking_available',spot.facts.parking_available)}${capText?textTile('台数',capText):''}${(spot.facts.accessible_parking===true||spot.facts.accessible_parking===false)?factTile('accessible_parking',spot.facts.accessible_parking):''}${spot.facts.parking_fee_note?textTile('料金',spot.facts.parking_fee_note):''}</div></section>`:'';
  /* 授乳室の設備セクション（2026-12-01 決定63）: 授乳室・ベビー休憩室の細目
     （調乳用のお湯・電子レンジ）。nursing_room のスポットで、お湯・電子レンジの
     どちらか一方が確定している場合に限り出し、確定している項目だけをタイルに
     する。両方とも未確認なら出さない。 */
  const nursingEquipSection=spot.facts.nursing_room===true&&((spot.facts.hot_water_available===true||spot.facts.hot_water_available===false)||(spot.facts.microwave_available===true||spot.facts.microwave_available===false))?`<section><h2>授乳室の設備</h2><div class="fact-grid">${(spot.facts.hot_water_available===true||spot.facts.hot_water_available===false)?factTile('hot_water_available',spot.facts.hot_water_available):''}${(spot.facts.microwave_available===true||spot.facts.microwave_available===false)?factTile('microwave_available',spot.facts.microwave_available):''}</div></section>`:'';
  /* 行き先の基本情報と子連れ設備（決定14・15）: 基本情報（種類・有料無料・
     屋内外・対象年齢）は「おでかけ情報」にまとめ、公式リンクは行き先の詳細に
     だけ出す（official_url。出典は出さない決定4は設備側で不変）。子連れ設備は
     アクセス欄と同じ作りで、確認済み・未確認をタイルで分けて出す。行き先は
     営業時間を持たないため「利用時間」欄は出さない（return 側で分岐）。 */
  /* 公式リンクは、http(s) で始まる空白・引用符を含まない文字列のときだけ
     出す（Codex関門レビュー 2026-12-11 の中指摘：未検証の値をリンク先に
     していた）。想定外の値ではリンク自体を出さない。 */
  const officialUrl=(typeof spot.official_url==='string'&&/^https?:\/\/[^\s"'<>]+$/.test(spot.official_url.trim()))?spot.official_url.trim():'';
  const destBasicSection=isDest?`<section><h2>おでかけ情報</h2><div class="fact-grid">${textTile('種類',DEST_CATEGORY_LABELS[spot.facts.destination_category]||null)}${factTile('fee_type',feeVal)}${textTile('屋内・屋外',INDOOR_TYPE_LABELS[spot.facts.indoor_type]||null)}${textTile('対象年齢',spot.facts.target_age_note)}</div>${officialUrl?`<p><a href="${esc(officialUrl)}" target="_blank" rel="noopener">公式サイトで確認する</a></p>`:''}</section>`:'';
  const destEquipSection=isDest?`<section><h2>子連れ設備</h2><div class="fact-grid">${['nursing_room','diaper_table','kids_toilet','stroller_rental','stroller_ok','rest_area','outside_food_allowed'].map(k=>factTile(k,spot.facts[k])).join('')}</div></section>`:'';
  const storageTypeText={LOCKER:'コインロッカー',STAFFED:'有人預かり',BOTH:'コインロッカー・有人預かりの両方'};
  const storageSection=spot.facts.luggage_storage===true?`<section><h2>荷物預かり</h2><div class="fact-grid">${textTile('種類',storageTypeText[spot.facts.storage_type]||null)}${textTile('ロッカーのサイズ',spot.facts.locker_sizes)}${factTile('suitcase_ok',spot.facts.suitcase_ok)}${textTile('料金目安',spot.facts.fee_from===null||spot.facts.fee_from===undefined?null:String(spot.facts.fee_from))}${spot.facts.fee_note?textTile('料金',spot.facts.fee_note):''}${textTile('支払い方法',spot.facts.payment_methods)}${factTile('ic_payment',spot.facts.ic_payment)}</div></section>`:'';
  return `${renderHeader('スポットの詳細')}
    <div class="detail-title"><span class="badge state-${e.kind}">${e.kind==='A'?'条件に一致':e.kind==='B'?'一部条件を確認できません':e.kind==='C'?'条件を広げると候補になります':'条件外'}</span><h2>${esc(spot.name)}</h2>${spot.facility&&spot.facility!==spot.name?`<p>${esc(spot.facility)}</p>`:''}</div>
    <section><h2>場所</h2><p>${esc(spot.facility)}／${esc(spot.location)}</p>${floorLineHtml(spot)}<p>${esc(spot.walk.label)}（施設入口まで。館内移動は含みません）</p></section>
    ${isDest?'':`<section><h2>利用時間</h2><p>${esc(spot.hours)}</p></section>`}
    ${unknown.length?`<div class="caution">⚠ ${esc(unknown.join('／'))}です。現地でご確認ください。</div>`:''}
    ${destBasicSection}${destEquipSection}
    <section><h2>特徴</h2><div class="fact-grid">${(()=>{const seen=new Set();const ltText={LOCKER:'コインロッカー',STAFFED:'有人預かり',BOTH:'コインロッカー・有人預かりの両方'};return known.map(([k,v])=>{const isText=((typeof v==='string'&&!['FREE','PAID','CONDITIONAL_FREE','PURCHASE_REQUIRED'].includes(v))||typeof v==='number')&&!(k==='seating'&&v==='indoor');const t=isText?`${ATTRS[k]||k}：${k==='luggage_type'?(ltText[v]||v):v}`:factCopy(k,v);if(seen.has(t))return '';seen.add(t);return isText?tile(t):factTile(k,v);}).join('');})()}${factTile('accessible_toilet',spot.facts.accessible_toilet)}${feeTile}</div>${checkedLine}</section>
    <section><h2>アクセス</h2>${accessRows}</section>
    ${workSection}${powerSection}${storageSection}${parkingSection}${nursingEquipSection}
    <section><p class="report-row"><a href="${reportUrl(spot)}" target="_blank" rel="noopener">この情報の誤りを報告する</a></p></section>
    ${favHtml}
    <div class="sticky"><button class="primary" data-action="goUse">ここへ行く</button></div>`;
}
function microQuestion(){if(state.intent==='eat')return '持参した食べ物を食べられましたか？';if(state.intent==='rest')return '何も買わずに利用できましたか？';if(state.intent==='kids')return '対象年齢の条件を確認できましたか？';if(state.intent==='diaper')return '男性でもおむつ交換場所を使えましたか？';if(state.intent==='work')return '作業スペースとして使えましたか？';if(state.intent==='charge')return '充電できましたか？';if(state.intent==='storage')return '荷物を預けられましたか？';if(state.intent==='destination')return '子連れで遊びに行けましたか？';return 'この設備を利用できましたか？';}
/* 利用確認の回答は運営に届くようにする（2026-11-28 本人決定A案）。
   専用Googleフォームへ送信し、あわせて端末内にも保存して、選んだボタンが
   色を変えたまま残るようにする（現地レビュー指摘：送信後に何を選んだか
   分からないのは困る。操作の結果が見える状態で残るのがUIの基本でもある）。
   送信先が未設定の間は送信しない（端末保存のみ）。 */
const CONFIRM_FORM={action:'https://docs.google.com/forms/d/e/1FAIpQLScN-F-SPLaEscjfMrBx2SyoyyuzAMHpxT8sMrpzt6GgDtfQ0A/formResponse',entries:{id:'entry.217740588',name:'entry.351391821',facility:'entry.1265105552',answer:'entry.614168269',detail:'entry.992854405'}};
function loadConfirmations(){try{return JSON.parse(localStorage.getItem('yasumiru.confirmations')||'{}');}catch(e){return{};}}
function saveConfirmation(id,rec){try{const all=loadConfirmations();all[id]=rec;localStorage.setItem('yasumiru.confirmations',JSON.stringify(all));}catch(e){}}
function clearConfirmation(id){try{const all=loadConfirmations();delete all[id];localStorage.setItem('yasumiru.confirmations',JSON.stringify(all));}catch(e){}}
function buildConfirmPost(spot,main,detail){if(!CONFIRM_FORM.action)return null;const p=new URLSearchParams();p.set(CONFIRM_FORM.entries.id,spot.id);p.set(CONFIRM_FORM.entries.name,spot.name);p.set(CONFIRM_FORM.entries.facility,spot.facility);p.set(CONFIRM_FORM.entries.answer,main==='worked'?'使えた':'情報と違った');p.set(CONFIRM_FORM.entries.detail,detail||'');return{url:CONFIRM_FORM.action,body:p.toString()};}
function sendConfirmation(spot,main,detail){const post=buildConfirmPost(spot,main,detail);if(!post)return Promise.resolve(false);return fetch(post.url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:post.body}).then(()=>true).catch(()=>false);}
function submitConfirmation(){const spot=SPOTS.find(s=>s.id===state.spotId);if(!spot)return;const rec={main:state.confirmMain,detail:state.confirmValue,at:new Date().toISOString().slice(0,10),sent:false};saveConfirmation(spot.id,rec);state.confirmSent=false;sendConfirmation(spot,rec.main,rec.detail).then(ok=>{if(ok){rec.sent=true;saveConfirmation(spot.id,rec);state.confirmSent=true;if(state.screen==='confirm')render();}});}
function renderConfirm(){const spot=SPOTS.find(s=>s.id===state.spotId);const c=state.confirmation;const main=state.confirmMain;const val=state.confirmValue;const sel=v=>v?' class="selected" aria-pressed="true"':'';const dis=c==='done'?' disabled':'';const mainRow=`<div class="choice"><button data-action="worked"${sel(main==='worked')}${dis}>使えた</button><button data-action="different"${sel(main==='different')}${dis}>情報と違った</button></div>`;const followW=(c==='worked'||(c==='done'&&main==='worked'))?`<div class="followup"><h3>${microQuestion()}</h3><div class="choice">${['はい','いいえ','わからない'].map(v=>`<button data-action="answer" data-value="${v}"${sel(val===v)}${dis}>${v}</button>`).join('')}</div></div>`:'';const followD=(c==='different'||(c==='done'&&main==='different'))?`<div class="followup"><h3>何が違いましたか？</h3><div class="reason-grid">${['閉まっていた','有料だった','購入が必要だった','持ち込みできなかった','設備がなかった','営業時間が違った','対象条件が違った','その他'].map(v=>`<button data-action="reason" data-value="${v}"${sel(val===v)}${dis}>${v}</button>`).join('')}</div></div>`:'';const done=c==='done'?`<div class="done"><h3>回答済みです</h3><p>「${main==='worked'?'使えた':'情報と違った'}」${val?`（${esc(val)}）`:''}と回答しました。ありがとうございました。</p>${state.confirmSent?'<p>回答を運営に送信しました。「情報と違った」の回答は、運営が内容を確認して情報を直します。</p>':`<p>回答はこの端末に保存されましたが、運営への送信はできていません。</p><p><button class="secondary" data-action="resendConfirm">運営に送り直す</button></p>`}${main==='different'?`<p><a class="secondary report-link" href="${reportUrl(spot)}" target="_blank" rel="noopener">詳しい状況を報告フォームで送る</a></p>`:""}<p><button class="secondary" data-action="redoConfirm">回答を変える</button></p></div>`:'';return `${renderHeader('利用確認')}<section class="confirm"><h2>${esc(spot.name)}</h2>${spot.facility&&spot.facility!==spot.name?`<p>${esc(spot.facility)}</p>`:''}<h2>この場所は使えましたか？</h2>${mainRow}${followW}${followD}${done}</section>`;}
function memberSpotRow(spot,extra){return `<div class="member-spot-row"><div class="member-spot-name"><strong>${esc(spot.name)}</strong><span>${esc(spot.facility)}</span></div><div class="member-spot-actions">${extra||''}<button class="secondary" data-action="detail" data-id="${esc(spot.id)}">詳しく見る</button></div></div>`;}
function historySectionHtml(){const m=memberApi();if(!m||!m.history)return '';const items=m.history.list().map(it=>SPOTS.find(s=>s.id===it.spot_id)).filter(Boolean);return `<section><h2>最近見たスポット</h2>${items.length?`<div class="member-list">${items.map(s=>memberSpotRow(s)).join('')}</div><p><button class="secondary" data-action="historyClear">履歴を全部消す</button></p>`:'<p class="muted">まだ履歴はありません。スポットの詳細を開くと、ここに残ります。履歴はこの端末の中だけに保存され、外部へ送ることはありません。</p>'}</section>`;}
const PREFECTURES=[['01','北海道'],['02','青森県'],['03','岩手県'],['04','宮城県'],['05','秋田県'],['06','山形県'],['07','福島県'],['08','茨城県'],['09','栃木県'],['10','群馬県'],['11','埼玉県'],['12','千葉県'],['13','東京都'],['14','神奈川県'],['15','新潟県'],['16','富山県'],['17','石川県'],['18','福井県'],['19','山梨県'],['20','長野県'],['21','岐阜県'],['22','静岡県'],['23','愛知県'],['24','三重県'],['25','滋賀県'],['26','京都府'],['27','大阪府'],['28','兵庫県'],['29','奈良県'],['30','和歌山県'],['31','鳥取県'],['32','島根県'],['33','岡山県'],['34','広島県'],['35','山口県'],['36','徳島県'],['37','香川県'],['38','愛媛県'],['39','高知県'],['40','福岡県'],['41','佐賀県'],['42','長崎県'],['43','熊本県'],['44','大分県'],['45','宮崎県'],['46','鹿児島県'],['47','沖縄県']];
/* 市区町村セレクトの選択肢（cities.js の全国地方公共団体コード一覧から作る。中10） */
function cityOptsFor(curCode){const cities=(typeof window!=='undefined'&&window.SUGUMIRU_CITIES)||{};const pref=curCode?curCode.slice(0,2):'';const opts=pref?[['','市区町村を選んでください'],...(cities[pref]||[])]:[['','先に都道府県を選んでください']];return opts.map(([v,t])=>`<option value="${v}" ${curCode&&curCode===v?'selected':''}>${esc(t)}</option>`).join('');}
function profileFieldsHtml(p,prefix){p=p||{};const genderOpts=[['','未設定'],['male','男性'],['female','女性'],['other','その他'],['no_answer','回答しない']];const ageOpts=[['','未設定'],['under20','10代以下'],['20s','20代'],['30s','30代'],['40s','40代'],['50s','50代'],['60s','60代'],['70plus','70代以上'],['no_answer','回答しない']];/* 「よく使う用途」（登録簿 項目14・案A）: 10用途から1つだけ選ぶ任意項目。既定は「選ばない」で、未選択のまま登録・保存できる */const purposeOpts=[['','選ばない'],...Object.entries(INTENTS).map(([id,i])=>[id,`${i.icon} ${i.label}`])];const sel=(id,opts,val)=>`<select id="${id}">${opts.map(([v,t])=>`<option value="${v}" ${val===v?'selected':''}>${t}</option>`).join('')}</select>`;return `<label>ニックネーム（任意）<input type="text" id="${prefix}Nickname" maxlength="30" value="${esc(p.nickname||'')}" autocomplete="nickname"></label><label>お住まいの都道府県（任意）<select id="${prefix}CityPref" data-city-pref="${prefix}">${[['','選んでください'],...PREFECTURES].map(([v,t])=>`<option value="${v}" ${v&&(p.city_code||'').slice(0,2)===v?'selected':''}>${t}</option>`).join('')}</select></label><label>お住まいの市区町村（任意）<select id="${prefix}CityCode">${cityOptsFor(p.city_code||'')}</select></label><label>性別（任意）${sel(prefix+'Gender',genderOpts,p.gender||'')}</label><label>年代（任意）${sel(prefix+'AgeBand',ageOpts,p.age_band||'')}</label><label>よく使う用途（任意）${sel(prefix+'FavoritePurpose',purposeOpts,p.favorite_purpose||'')}<small class="muted">選ぶと、トップ画面でその用途が先頭に表示されます。</small></label>${prefix==='prof'?interestFieldsHtml(p):''}`;}
/* 「興味のあるおでかけ」（登録簿 項目26・決定104）: 行き先12分類から
   複数選択できる任意項目。登録フローには足さず、プロフィール編集
   （prof）のときだけ出す。文言は確定版
   work/interest-matching-wording-final-20261231.md の1・2どおり。 */
function interestFieldsHtml(p){const chosen=new Set((Array.isArray(p&&p.interest_categories)?p.interest_categories:[]).filter(isDestCategory));return `<div class="interest-field"><span class="interest-field-name">興味のあるおでかけ（任意）</span><small class="muted">ここで選んだ項目に合う行き先を、「おでかけしたい」画面に表示します。</small><div class="interest-checks">${DEST_CATEGORIES.map(k=>`<label class="interest-check"><input type="checkbox" id="profInterest-${k}" value="${k}"${chosen.has(k)?' checked':''}>${esc(DEST_CATEGORY_LABELS[k])}</label>`).join('')}</div></div>`;}
/* プロフィール編集の興味チェックの読み取り（定義順にそろえる） */
function readInterestCategories(){return DEST_CATEGORIES.filter(k=>{const el=document.getElementById('profInterest-'+k);return !!(el&&el.checked);});}
/* 登録時の同意文。2026-12-31に U-1実地テストの指摘4（長さと冗長さ）への
   対処で最小化した。同意の範囲（任意項目の3用途・集計した形だけの提供・
   10件未満の集計は出さない等）は従来どおりで、方針の版（policyVersion）は
   上げていない。新旧対照と実質の点検結果は
   work/member-test-findings-20261231.md（Gemini Neonレビュー済み） */
const CONSENT_TEXT="利用規約と「安全性とデータの取り扱いについて」に同意します。\n\n・必須：ユーザーID、メールアドレス、パスワード（ログインの本人確認、お気に入りの保存・表示、パスワード再発行などの連絡に使います。運営に必要な利用のため同意の対象外で、パスワードは本人確認にのみ使います）\n・任意（入力・選択しなくても登録できます）：ニックネーム、地域（市区町村）、性別、年代、よく使う用途\n\n任意項目は次の3つに使います（情報の利用のうち、同意の対象はこの3つだけです）。\n・施設や自治体への情報提供に使う集計（統計）づくり\n・利用状況の集計（どのエリア・用途・条件で探したか、どのスポットが見られたかを、個人が特定できない形で数えること）\n・サービス内でのおすすめ表示（選んだ「よく使う用途」をトップ画面の先頭に出すことを含みます）\n\n施設や自治体へ渡すのは集計した形だけで、個人単位のデータは渡しません。組み合わせの件数が10件未満になる集計も出しません。";
/* ソーシャルログイン用の同意文 派生文面（決定91、2026-12-11 確定。正本は
   work/consent-social-draft-20261211.md。パスワードを持たない利用者向けに、
   パスワードに関わる箇所だけを CONSENT_TEXT から差し替えたもの。
   文面の変更は戦略側の所管で、この定数は正本と一字一句そろえる）
   2026-12-31 追記：U-1実地テストの指摘4（同意文が長い）への対処で、
   CONSENT_TEXT と合わせて最小化した（同意の範囲は不変、Gemini Neon
   レビュー済み。新旧対照の正本は work/member-test-findings-20261231.md）。
   正本（consent-social-draft-20261211.md）との同期と戦略側の確認は
   公開前の残件（登録簿 項目31） */
const CONSENT_TEXT_SOCIAL="利用規約と「安全性とデータの取り扱いについて」に同意します。\n\n・必須：ユーザーID、メールアドレス（ログインの本人確認、お気に入りの保存・表示、運営上必要な連絡に使います。運営に必要な利用のため同意の対象外で、連携したサービスからの認証情報は本人確認にのみ使います）\n・任意（入力・選択しなくても登録できます）：ニックネーム、地域（市区町村）、性別、年代、よく使う用途\n\nソーシャルログインでは、スグミルでのパスワードの設定はありません。ログインの認証は、連携したサービス（Google・LINE・X）で行います。連携したサービスのパスワードをスグミルが受け取ることはありません。連携したサービスからの認証情報は本人確認にだけ使い、集計やおすすめ表示には使いません。\n\n任意項目は次の3つに使います（情報の利用のうち、同意の対象はこの3つだけです）。\n・施設や自治体への情報提供に使う集計（統計）づくり\n・利用状況の集計（どのエリア・用途・条件で探したか、どのスポットが見られたかを、個人が特定できない形で数えること）\n・サービス内でのおすすめ表示（選んだ「よく使う用途」をトップ画面の先頭に出すことを含みます）\n\n施設や自治体へ渡すのは集計した形だけで、個人単位のデータは渡しません。組み合わせの件数が10件未満になる集計も出しません。";
/* スケルトンUI（項目24(3)、2026-12-31）: 会員情報の読み込みは通信の往復が
   あり、マイページの形が見える待ちになるため、スピナーの文だけではなく
   画面の形（見出し・お気に入りの行・入力欄）をした仮表示を出す。仮表示は
   読み上げには載せない（aria-hidden）。形が見えない一瞬の処理は従来どおり
   スピナー側の役割分担（項目24の検討結果）。 */
function memberSkeletonHtml(){return `<div class="member-skeleton" aria-hidden="true"><section><div class="skel-bar skel-bar-lg w45"></div><div class="skel-bar w65 skel-mt"></div></section><section><div class="skel-bar skel-bar-lg w35"></div><div class="skel-row"><div class="skel-bar w55"></div></div><div class="skel-row"><div class="skel-bar w45"></div></div></section><section><div class="skel-bar skel-bar-lg w40"></div><div class="skel-bar skel-mt"></div><div class="skel-bar skel-mt"></div><div class="skel-bar skel-mt"></div></section></div>`;}
function renderMember(){
  const m=memberApi();
  /* 処理中は送信系ボタンを無効化して二重送信を防ぐ（軽微13） */
  const dis=state.memberBusy?' disabled':'';
  const msg=state.memberMsg?`<p class="origin-message pad" role="status">${esc(state.memberMsg)}</p>`:'';
  const socialHtml=`<div class="member-social"><p class="muted">ほかのサービスのアカウントでもログインできます。初めての方は、ログインのあとマイページでプロフィールと同意の登録をお願いします。</p><div class="member-actions"><button class="secondary" data-action="memberSocial" data-provider="google"${dis}>Googleでログイン</button><button class="secondary" data-action="memberSocial" data-provider="line"${dis}>LINEでログイン</button><button class="secondary" data-action="memberSocial" data-provider="x"${dis}>Xでログイン</button></div></div>`;
  /* お気に入り経由でログイン画面へ進んだ場合だけ、理由と「後でにする」を出す
     （登録簿 項目13 候補4）。判定は保持データ favAfterLogin（ログイン後復帰と
     同じ保持）で行い、通常のログイン導線では出さない */
  const favGuide=state.favAfterLogin?`<div class="fav-login-guide"><p>このスポットをお気に入りに追加するには、ログインが必要です。ログインすると、そのままこのスポットの詳細へ戻ります。</p><div class="member-actions"><button class="secondary" data-action="favLoginLater">後でにする（スポットへ戻る）</button></div></div>`:'';
  if(!m)return `${renderHeader('マイページ')}<section><p>会員機能を読み込めませんでした。</p></section>`;
  if(!m.enabled)return `${renderHeader('マイページ')}${msg}<section><p>会員機能は準備中です。</p></section>${historySectionHtml()}`;
  if(state.memberReloading)return `${renderHeader('マイページ')}<section><p><span class="spinner" aria-hidden="true"></span>読み込み中です…</p><div class="member-actions"><button class="secondary" data-action="memberReload">もう一度読み込む</button></div></section>${memberSkeletonHtml()}`;
  if(state.memberUser===undefined){loadMemberState().then(()=>{if(state.screen==='member')render();});return `${renderHeader('マイページ')}<section><p><span class="spinner" aria-hidden="true"></span>読み込み中です…</p></section>${memberSkeletonHtml()}`;}
  /* 読み込みエラーで完了を確認できていない場合は、どの画面分岐より先に、未完了と分けて表示し、再試行を案内する（登録情報の再送信は促さない）。ユーザーが判明している場合に限る。判明していない場合はログイン画面が再試行の入口になる（ログイン画面側にも再読み込みボタンを置く） */
  if(state.memberLoadError&&state.memberUser)return `${renderHeader('マイページ')}${msg}<section><h2>読み込みに失敗しました</h2><p>会員情報を読み込めませんでした。登録が完了しているかどうかは、まだ確認できていません。通信状態を確認して、もう一度読み込んでください。</p><div class="member-actions"><button class="primary" data-action="memberReload">もう一度読み込む</button><button class="secondary" data-action="memberLogout">ログアウト</button></div></section>`;
  /* パスワード再設定リンクから来た場合は、他の会員画面の分岐より先に
     新しいパスワードの設定画面を出す（登録簿 項目16。ログイン状態でのみ
     意味を持つため、ユーザーが判明している場合に限る）。画面の文言は
     文案・確定待ち */
  if(state.memberView==='reset'&&state.memberUser){
    return `${renderHeader('パスワードの再設定')}${msg}<section><h2>新しいパスワードの設定</h2><p>パスワード再設定のリンクから進んできました。新しいパスワードを決めてください。</p><div class="member-form"><label>新しいパスワード<input type="password" id="resetPassword1" autocomplete="new-password"></label><label>新しいパスワード（確認のため、もう一度入れてください）<input type="password" id="resetPassword2" autocomplete="new-password"></label></div><div class="member-actions"><button class="primary" data-action="memberSetPassword"${dis}>パスワードを設定する</button><button class="secondary" data-action="memberResetLater">あとで設定する</button></div><p class="muted">設定すると、そのままログインした状態でマイページへ進みます。「あとで設定する」を押すと、今のパスワードのままでログインした状態になります。</p></section>`;
  }
  if(state.memberView==='register'){
    return `${renderHeader('会員登録')}${msg}<section><p class="muted">登録は無料です。必須はユーザーID・メールアドレス・パスワードと同意だけで、ニックネーム・地域・性別・年代・よく使う用途は任意です（後からマイページで変更できます）。</p><div class="member-form"><label>ユーザーID（必須・半角英数字と . _ @ - で3〜64文字）<input type="text" id="regLoginId" autocomplete="username"></label><label>メールアドレス（必須）<input type="email" id="regEmail" autocomplete="email"><small class="muted">登録すると、差出人「Supabase Auth」・英語の件名で確認メールが届きます。スグミルからのメールですので、そのまま開いてください。</small></label><label>パスワード（必須）<input type="password" id="regPassword" autocomplete="new-password"></label>${profileFieldsHtml(null,'reg')}<label class="consent"><input type="checkbox" id="regConsent"><span>${CONSENT_TEXT}</span></label></div><p><a href="./terms.html" target="_blank" rel="noopener">利用規約</a>／<a href="./safety.html" target="_blank" rel="noopener">安全性とデータの取り扱いについて</a></p><div class="member-captcha" data-captcha-slot></div><div class="member-actions"><button class="primary" data-action="memberRegister"${dis}>登録する</button><button class="secondary" data-action="memberShowLogin">ログインはこちら</button></div></section>`;
  }
  if(state.memberView==='withdraw'){
    return `${renderHeader('退会')}${msg}<section><h2>退会しますか？</h2><p>退会すると、プロフィール・お気に入り・同意の記録とログイン情報が削除され、元に戻せません。すでに作られた集計（統計）は、個人に戻せない形になっているため削除の対象外です。</p><div class="member-actions"><button class="secondary danger" data-action="memberWithdrawDo"${dis}>退会する</button><button class="secondary" data-action="memberShowMypage">やめる</button></div></section>`;
  }
  if(!state.memberUser){
    return `${renderHeader('マイページ')}${msg}<section><h2>ログイン</h2>${state.memberLoadError?'<p>会員情報の読み込みに失敗しました。通信状態を確認して、もう一度読み込むか、このままログインしてください。</p><div class="member-actions"><button class="secondary" data-action="memberReload">会員情報をもう一度読み込む</button></div>':''}${favGuide}<div class="member-form"><label>ユーザーIDまたはメールアドレス<input type="text" id="loginId" autocomplete="username"></label><label>パスワード<input type="password" id="loginPassword" autocomplete="current-password"></label></div><div class="member-captcha" data-captcha-slot></div><div class="member-actions"><button class="primary" data-action="memberLogin"${dis}>ログイン</button><button class="secondary" data-action="memberShowRegister">無料会員登録はこちら</button><button class="secondary" data-action="memberReset"${dis}>パスワードを忘れた（メールで再設定）</button></div><p class="muted">会員登録後、スポットのお気に入り機能をご利用いただけます。</p>${socialHtml}</section>${historySectionHtml()}`;
  }
  const p=state.memberProfile||{};
  const favSpots=state.memberFavs?[...state.memberFavs].map(id=>SPOTS.find(s=>s.id===id)).filter(Boolean):[];
    /* ソーシャルログインの利用者には、決定91で確定した派生文面（CONSENT_TEXT_SOCIAL）を
     「登録の続き」の同意欄へ出す（メール＋パスワードの利用者は現行文面のまま）。 */
  const isSocial=!!(state.memberProvider&&state.memberProvider!=='email');
  const compConsentText=isSocial?CONSENT_TEXT_SOCIAL:CONSENT_TEXT;
  /* 連携先からメールアドレスが返らなかったソーシャル利用者は、アカウントに
     メールアドレスが無い。メールアドレスは登録の必須項目のため、「登録の続き」に
     入力欄を出し、入力されたアドレスを Supabase Auth へ登録する（確認メール方式。
     決定91の申し送りで流れの設計側へ残された点への決定、2026-12-11） */
  const compEmailMissing=isSocial&&!(state.memberUser&&state.memberUser.email);
  const compEmailHtml=compEmailMissing?`<label>メールアドレス（必須）<input type="email" id="compEmail" autocomplete="email"></label><p class="muted">連携したサービスからメールアドレスを取得できなかったため、入力をお願いします。入力したメールアドレスへ確認メールを送ります。メール内のリンクを開くと、メールアドレスが登録されます。</p>`:'';
  const compHtml=state.memberIncomplete?`<section><h2>登録の続き</h2><p>アカウントはありますが、プロフィールと同意の登録が完了していません。ユーザーIDと任意の項目を入れて、内容に同意のうえ「登録を完了する」を押してください。</p><div class="member-form"><label>ユーザーID（必須・半角英数字と . _ @ - で3〜64文字）<input type="text" id="compLoginId" autocomplete="username" value="${esc(p.login_id||'')}"></label>${compEmailHtml}${profileFieldsHtml(p,'comp')}<label class="consent"><input type="checkbox" id="compConsent"><span>${compConsentText}</span></label></div><p><a href="./terms.html" target="_blank" rel="noopener">利用規約</a>／<a href="./safety.html" target="_blank" rel="noopener">安全性とデータの取り扱いについて</a></p><div class="member-actions"><button class="primary" data-action="memberComplete"${dis}>登録を完了する</button><button class="secondary" data-action="memberReload">登録の状態をもう一度確認する</button></div></section>`:'';
  /* 未完了の間は、完了済みの操作（プロフィール保存・退会など）を見せず、登録の続きとログアウトだけを出す */
  if(state.memberIncomplete)return `${renderHeader('マイページ')}${msg}${compHtml}<section><div class="member-actions"><button class="secondary" data-action="memberLogout">ログアウト</button></div></section>`;  return `${renderHeader('マイページ')}${msg}${compHtml}<section><h2>${p.nickname?`${esc(p.nickname)} さん`:'ようこそ'}</h2><p class="muted">ユーザーID：${esc(p.login_id||'')}</p></section><section><h2>お気に入り</h2>${!state.memberFavs?'<p class="muted">お気に入りを読み込めませんでした。</p><div class="member-actions"><button class="secondary" data-action="memberReload">お気に入りをもう一度読み込む</button></div>':favSpots.length?`<div class="member-list">${favSpots.map(s=>memberSpotRow(s,`<button class="secondary" data-action="favRemove" data-id="${esc(s.id)}">外す</button>`)).join('')}</div>`:'<p class="muted">まだお気に入りはありません。スポットの詳細から追加できます。</p><div class="member-actions"><button class="secondary" data-action="goHome">スポットを探す</button></div>'}</section>${historySectionHtml()}<section><h2>プロフィール</h2><div class="member-form">${profileFieldsHtml(p,'prof')}</div><div class="member-actions"><button class="primary" data-action="memberSaveProfile"${dis}>保存する</button></div><p class="muted">ニックネームは、このマイページの中だけで表示され、公開はされません。</p></section><section><div class="member-actions"><button class="secondary" data-action="memberLogout">ログアウト</button><button class="secondary danger" data-action="memberWithdrawAsk">退会する</button></div></section>`;
}
function render(){if(!state.intent&&state.screen!=='home'&&state.screen!=='member'&&!(state.screen==='detail'&&state.spotId&&SPOTS.some(s=>s.id===state.spotId)))state.screen='home';app.innerHTML=state.screen==='home'?renderHome():state.screen==='results'?renderResults():state.screen==='filter'?renderFilter():state.screen==='detail'?renderDetail():state.screen==='member'?renderMember():renderConfirm();/* 無効なスポットURLで開かれた場合の案内（決定97の確定文言、N9-3と一体）。
   renderHome は wp9.js 側で上書きされるため、表示はここで差し込む。 */
  if(state.spotNotFound&&state.screen==='home')app.innerHTML=`<section class="spot-not-found" role="status"><p>その場所は見つかりませんでした。リンクが古いか、ページが移動・削除された可能性があります。</p><div class="member-actions"><button class="secondary" data-action="spotNotFoundDismiss">トップから探す</button></div></section>`+app.innerHTML;window.scrollTo(0,0);/* 詳細画面の下部固定バーは文字サイズで高さが変わるため、本文末尾の
     余白をバーの実高さ＋16px にして追随させる（DESIGN.md §7 の残る未決2への
     対応、デザイン第2段 2026-12-31）。詳細以外の画面ではインライン指定を
     外し、CSS 側の値へ戻す。 */
  if(app.style){const stickyBar=state.screen==='detail'&&app.querySelector?app.querySelector('.sticky'):null;app.style.paddingBottom=stickyBar?(stickyBar.offsetHeight+16)+'px':'';}
  mountCaptchaSlot();}
/* 条件の適用（条件画面の「この条件で探す」）: 下書き（state.draft）を実状態へ
   移す。行き先の種類を選んだ場合は category 条件を 'must' で付け、解除した
   場合は取り除く。DOMからの読み取りと分けて関数化し、選択→状態→evaluate
   の連携をテストで担保する（Codex関門レビュー 2026-12-11 の中指摘）。 */
/* 条件画面の入力を下書きへ読み取る（「この条件で探す」の前段）。要素が無い
   画面・未選択の場合は下書きの現値を保つ（例外で止めない）。読み取りと
   適用を分けて関数化し、DOM→下書き→適用→評価の接続もテストで担保する
   （Codex関門再レビュー 2026-12-11 の中指摘）。 */
function readFilterDraftFromDom(){const pm=document.querySelector('input[name="priceMode"]:checked');if(pm)state.draft.priceMode=pm.value;const wr=document.getElementById('walkRange');if(wr)state.draft.walkMinutes=Number(wr.value);document.querySelectorAll('[data-filter]').forEach(el=>state.draft.filters[el.dataset.filter]=el.value);const catSel=document.querySelector('[data-dest-category]');state.draft.destCategory=catSel?(catSel.value||null):(state.draft.destCategory||null);}
/* N5-1前半（2026-12-25）: 条件画面の下書き条件で「候補に残る件数」
   （結果画面の evaluate で kind が D でない件数）を数える。適用時の変換
   （料金は priceMode から、行き先の種類は category='must'）を再現し、
   実状態は finally で必ず元へ戻す。徒歩・距離は出発地点依存のため
   件数には含めない（condValue の walk は常に unknown で D にならない）。 */
function draftCandidateCount(){if(!state.draft||!state.intent)return 0;const savedFilters=state.filters,savedPriceMode=state.priceMode,savedDestCategory=state.destCategory,savedRelaxed=state.relaxed;try{const f=copy(state.draft.filters);f.price=state.draft.priceMode==='freeOnly'?'must':state.draft.priceMode==='freePrefer'?'prefer':'off';state.filters=f;state.priceMode=state.draft.priceMode;state.destCategory=state.draft.destCategory||null;if(state.destCategory)state.filters.category='must';else delete state.filters.category;state.relaxed=new Set([...savedRelaxed].filter(k=>state.filters[k]==='must'));return SPOTS.filter(supportsIntent).filter(s=>evaluate(s).kind!=='D').length;}finally{state.filters=savedFilters;state.priceMode=savedPriceMode;state.destCategory=savedDestCategory;state.relaxed=savedRelaxed;}}
function filterCandidateCountText(){return `この条件では ${draftCandidateCount()}件が候補に残ります（全エリア・距離は含みません）`;}
function refreshFilterCandidateCount(){const el=document.getElementById('filterCandidateCount');if(el)el.textContent=filterCandidateCountText();}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('change',ev=>{if(state.screen!=='filter'||!state.draft||!ev.target)return;const t=ev.target;const hit=t.id==='walkRange'||(t.matches&&(t.matches('[data-filter]')||t.matches('[data-dest-category]')||t.matches('input[name="priceMode"]')));if(!hit)return;readFilterDraftFromDom();refreshFilterCandidateCount();});
function applyFilterFromDraft(){state.filters=state.draft.filters;state.destCategory=state.draft.destCategory;if(state.destCategory)state.filters.category='must';else delete state.filters.category;state.walkMinutes=state.draft.walkMinutes;state.priceMode=state.draft.priceMode;state.filters.price=state.priceMode==='freeOnly'?'must':state.priceMode==='freePrefer'?'prefer':'off';state.relaxed=new Set([...state.relaxed].filter(k=>state.filters[k]==='must'));state.screen='results';state.history.push({screen:'filter',spotId:null});state._pushed=(state._pushed||0)+1;history.pushState({screen:'results'},'','#results');analyticsCall('trackSearch');render();}
app.addEventListener('click',ev=>{const btn=ev.target.closest('[data-action]');if(!btn)return;const a=btn.dataset.action;if(a==='intent')return chooseIntent(btn.dataset.id);if(a==='back')return backButton();if(a==='filter'){state.draft={filters:copy(state.filters),priceMode:state.priceMode,walkMinutes:state.walkMinutes,destCategory:state.destCategory};return enter('filter');}if(a==='resetDraft'){const f=initialFilters(state.intent);state.draft={filters:f,priceMode:f.price==='must'?'freeOnly':f.price==='prefer'?'freePrefer':'includePaid',walkMinutes:15,destCategory:null};return render();}if(a==='applyFilter'){readFilterDraftFromDom();return applyFilterFromDraft();}if(a==='quickCondition'){const r=cycleQuickCondition(btn.dataset.key);analyticsCall('trackSearch');return r;}if(a==='chipCondition'){const r=cycleChipCondition(btn.dataset.key);analyticsCall('trackSearch');return r;}if(a==='relax'){state.relaxed.add(btn.dataset.key);analyticsCall('trackSearch');return render();}if(a==='downgrade'){state.filters.indoor='prefer';state.relaxed.delete('indoor');analyticsCall('trackSearch');return render();}if(a==='walk15'){state.walkMinutes=15;analyticsCall('trackSearch');return render();}if(a==='pricePref'){state.priceMode='freePrefer';state.filters.price='prefer';analyticsCall('trackSearch');return render();}if(a==='detail'){state.spotId=btn.dataset.id;state.detailFrom=state.screen==='member'?'member':'results';analyticsCall('trackSpotView',btn.dataset.id);return enter('detail');}if(a==='goUse'){const saved=loadConfirmations()[state.spotId];state.confirmMain=saved?saved.main:null;state.confirmValue=saved?saved.detail:null;state.confirmation=saved?'done':null;state.confirmSent=saved?!!saved.sent:null;const r=enter('confirm');return r;}if(a==='worked'||a==='different'){state.confirmMain=a;state.confirmValue=null;state.confirmation=a;return render();}if(a==='answer'||a==='reason'){state.confirmValue=btn.dataset.value;state.confirmation='done';submitConfirmation();return render();}if(a==='resendConfirm'){submitConfirmation();return render();}if(a==='redoConfirm'){clearConfirmation(state.spotId);state.confirmation=null;state.confirmMain=null;state.confirmValue=null;state.confirmSent=null;return render();}if(a==='member'){state.memberMsg='';state.memberView=state.memberUser?'mypage':'login';return enter('member');}if(a==='memberShowRegister'){state.memberView='register';state.memberMsg='';state.memberLoadError=false;return render();}if(a==='memberShowLogin'){state.memberView='login';state.memberMsg='';state.memberLoadError=false;return render();}if(a==='memberShowMypage'){state.memberView='mypage';state.memberMsg='';return render();}if(a==='historyClear'){const m=memberApi();if(m&&m.history)m.history.clear();return render();}if(a==='favLoginLater'){/* お気に入り経由のログインを「後でにする」場合は、保持していた対象スポットの詳細へ戻す（ログイン後復帰と同じ保持データ favAfterLogin を使う。登録簿 項目13 候補4） */const target=state.favAfterLogin;state.favAfterLogin=null;state.memberMsg='';if(target){state.spotId=target;state.detailFrom='member';return enter('detail');}return render();}
if(a==='spotNotFoundDismiss'){state.spotNotFound=false;return render();}
if(a==='goHome')return enter('home');
if(a==='favToggle')return toggleFavorite(btn.dataset.id);if(a==='favRemove')return removeFavorite(btn.dataset.id);if(a==='memberLogin')return doMemberLogin();if(a==='memberSocial')return doMemberSocialLogin(btn.dataset.provider);if(a==='memberRegister')return doMemberRegister();if(a==='memberReset')return doMemberReset();if(a==='memberSetPassword')return doMemberSetPassword();if(a==='memberResetLater'){/* 再設定を後回しにする場合は通常のマイページへ（セッションはそのまま有効。今のパスワードは変わらない） */state.memberView=state.memberUser?'mypage':'login';state.memberMsg='';return render();}if(a==='memberSaveProfile')return doMemberSaveProfile();if(a==='memberComplete')return doMemberComplete();if(a==='memberReload'){/* 再読み込み中であることを画面に出す（エラー画面が残って押せていないように見えないようにする）。連打しても、最後に始めた読み込みだけが状態を確定する */state.memberMsg='';state.memberLoadError=false;state.memberReloading=true;render();const p=loadMemberState();const myGen=state.memberLoadGen;return p.then(()=>{if(state.memberLoadGen===myGen){state.memberReloading=false;/* 世代が古くなった処理の busy は、最新の読み込み側が引き継いで解除する */if(state.memberBusy&&state.memberBusyGen!==undefined&&state.memberBusyGen<myGen){state.memberBusy=false;state.memberBusyGen=undefined;}render();}});}if(a==='memberLogout'){const m=memberApi();/* ログアウト時に進行中の読み込みを無効化する（完了後にログイン状態を上書きされないため） */state.memberLoadGen=(state.memberLoadGen||0)+1;state.memberReloading=false;state.memberBusy=false;state.memberBusyGen=undefined;state.memberUser=null;state.memberProfile=null;state.memberFavs=null;state.memberIncomplete=false;state.memberLoadError=false;state.memberProvider=null;state.memberView='login';state.memberMsg='ログアウトしました。';if(m){const logoutGen=state.memberLoadGen;m.signOut().catch(()=>{/* サーバー側のセッション終了に失敗した場合は、成功表示と区別して伝える。世代が変わっていたら書き込まない */if(state.memberLoadGen!==logoutGen)return;state.memberMsg='ログアウトしました。通信状態により、サーバー側のセッションが残っている場合があります。';if(state.screen==='member')render();});}return render();}if(a==='memberWithdrawAsk'){state.memberView='withdraw';state.memberMsg='';return render();}if(a==='memberWithdrawDo')return doMemberWithdraw();});
initSpotFromHash();
render();
/* 市区町村の2段選択（中10）: 都道府県を選んだら市区町村の選択肢を入れ替える */
app.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.getAttribute||t.getAttribute('data-city-pref')===null)return;const citySel=document.getElementById(t.getAttribute('data-city-pref')+'CityCode');if(!citySel)return;const cities=((typeof window!=='undefined'&&window.SUGUMIRU_CITIES)||{})[t.value]||[];citySel.innerHTML=[['','市区町村を選んでください'],...cities].map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('');});
/* 会員状態の先読み（段5）: ログイン済みなら、お気に入りの状態を詳細画面へ
   反映できるよう先に読み込む。失敗しても通常の動作は妨げない。 */
/* パスワード再設定リンクからの到達の受け取り（登録簿 項目16）:
   検知は member.js が認証イベント（PASSWORD_RECOVERY）で行う。
   先読みの読み込みがクライアントを作るため、その前に受け取りを
   登録しておく。すでに検知済みの場合も登録した時点で呼ばれる */
if(memberReady()){const mm0=memberApi();if(mm0&&mm0.onPasswordRecovery)mm0.onPasswordRecovery(enterPasswordReset);}
if(memberReady())loadMemberState().then(()=>{/* ホームも再描画対象に含める: 「よく使う用途」の先頭表示（項目14）は、初回読み込みでプロフィールがそろった時点でトップへ反映する必要があるため */if(state.screen==='detail'||state.screen==='member'||state.screen==='home')render();}).catch(()=>{});
