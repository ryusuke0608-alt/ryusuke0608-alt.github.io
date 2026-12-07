/* W10 会員機能の設定（設計書: work/w10-membership-design-20261203/design.md）
 *
 * Supabase プロジェクト作成後に、Project URL と anon public キーをここへ入れる。
 * この2つはサイト側のコードに入る公開前提の値（秘密鍵ではない）。
 * service_role キーは絶対にここへ書かない（サーバー側専用）。
 *
 * 未設定（空文字）の間は、member.js 側で会員機能が丸ごと無効になり、
 * 現行サイトの動作には一切影響しない。
 */
window.SUGUMIRU_MEMBER_CONFIG = {
  /* 2026-12-06: 本人が作成したプロジェクト（東京リージョン）の値を設定。
     キーは新形式の Publishable key（公開前提の値）。 */
  supabaseUrl: "https://ututjgdbavtulpeqfndf.supabase.co",
  supabaseAnonKey: "sb_publishable_9u_o7v8iBKeB9Anr_PknaQ__U7c7lkU",
  /* Cloudflare Turnstile のサイトキー（公開前提の値。秘密鍵ではない）。
     登録・ログイン・再設定の Bot 対策（段6）。Supabase 側の CAPTCHA 保護と対。
     ウィジェット名「sugumiru」（対象ドメイン sugumiru.net）。 */
  turnstileSiteKey: "0x4AAAAAAGkAtAQXNVI9zSqu",
  /* 同意文の版。方針を改定したら版を上げる（設計書 第5節）。
     2026-12-07 の会員公開に合わせて正式版とした（段7で文言を確定）。 */
  policyVersion: "2026-12-07",
  /* 同意する利用目的の範囲（設計書 第5節＋2026-12-04 の付記で確定）:
     facility_stats = 集計した形での施設・自治体への提供
     recommendation = サービス内でのおすすめ表示への利用
     usage_stats    = 利用状況の集計 */
  consentPurposes: ["facility_stats", "recommendation", "usage_stats"]
};
