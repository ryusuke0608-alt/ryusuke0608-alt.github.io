/* 決定83 利用状況計測の設定（仕様書: work/decision83-analytics-spec.md）
 *
 * 計測の停止スイッチはこのファイルが兼ねる：enabled を false にする
 * （またはこのファイル自体を外す）と、analytics.js は全体が何もしない。
 * 本体の公開を戻す必要はない（仕様書 第5節）。
 *
 * endpoint と anonKey は公開前提の値（秘密鍵ではない）。anonKey は
 * 会員機能と同じ Supabase プロジェクトの Publishable key。
 * service_role キーは絶対にここへ書かない（サーバー側専用）。
 */
window.SUGUMIRU_ANALYTICS_CONFIG = {
  enabled: true,
  endpoint: "https://ututjgdbavtulpeqfndf.supabase.co/functions/v1/collect",
  anonKey: "sb_publishable_9u_o7v8iBKeB9Anr_PknaQ__U7c7lkU"
};
