import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const ROOT_DIR = path.resolve(process.cwd(), '..');
const OVERRIDES_PATH = path.join(ROOT_DIR, 'config', 'telop-overrides.json');

export interface TelopOverride {
  fillColor?: string;
  outlineColor?: string;
  outlineWidth?: number;
  fontWeight?: number;
  letterSpacing?: string;
}

export const PRO_TELOP_STYLE_LIST = [
  { id: 'gorgeous_gold',               label: 'No.1 ゴージャス金フチ' },
  { id: 'gorgeous_gold_shadow',        label: 'No.2 金色の衝撃' },
  { id: 'angry_warning_red_glow',      label: 'No.3 激怒・警告' },
  { id: 'mask_judgement',              label: 'No.4 絶妙にダサい判定' },
  { id: 'purple_brush_bar',            label: 'No.5 紫帯・手書き白テロップ' },
  { id: 'downtown_banner',             label: 'No.6 水ダウ風バナー' },
  { id: 'hanshin_fan_panel',           label: 'No.7 水ダウ風・名前テロップ' },
  { id: 'downtown_gold_subtitle',      label: 'No.8 水ダウ風・金字幕' },
  { id: 'ametalk_colorful_banner',     label: 'No.9 アメトーク風・カラフル' },
  { id: 'ametalk_nyokan_banner',       label: 'No.10 アメトーク風・尿管結石' },
  { id: 'white_black_impact_subtitle', label: 'No.11 白太字・黒フチ字幕' },
  { id: 'red_white_statement_subtitle',label: 'No.12 赤白・黒フチ字幕' },
  { id: 'ikura_price_red_mincho',      label: 'No.13 いくら値段・赤明朝' },
  { id: 'font_quick_look',             label: 'No.14 フォント早見表' },
  { id: 'dangerous_pick_compare',      label: 'No.15 危険ピック比較' },
  { id: 'talk_not_entering_compare',   label: 'No.16 話入ってこない' },
  { id: 'dekiru_otoko_gold_kozuka',    label: 'No.17 できる男・金小塚' },
  { id: 'horror_telop_viewer',         label: 'No.20 ホラーテロップ' },
  { id: 'tsukkomi_chikara_dzuyoku',    label: 'No.28 ツッコミ力強' },
  { id: 'variety_full_overlay_30',     label: 'No.30 バラエティフルオーバーレイ' },
  { id: 'variety_split_burst_31',      label: 'No.31 バラエティスプリットバースト' },
  { id: 'variety_game_ticker_32',      label: 'No.32 ゲームティッカー' },
  { id: 'variety_midnight_pop_33',     label: 'No.33 ミッドナイトポップ' },
];

export function getOverrides(): Record<string, TelopOverride> {
  if (!fs.existsSync(OVERRIDES_PATH)) return {};
  const raw = fs.readFileSync(OVERRIDES_PATH, 'utf-8');
  return JSON.parse(raw) as Record<string, TelopOverride>;
}

export function saveOverrides(data: Record<string, TelopOverride>): void {
  fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(data, null, 2) + '\n', 'utf-8');

  // sync-telop-overrides を実行して src/data/telop-overrides.ts を更新
  try {
    execSync('npm run sync-telop-overrides', { cwd: ROOT_DIR, stdio: 'pipe' });
  } catch (e) {
    console.error('[telopService] sync-telop-overrides failed:', e);
  }
}
