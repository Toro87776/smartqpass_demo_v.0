/**
 * SmartQPass 共用資料層與狀態管理 (Store + Demo Adapter)
 * ------------------------------------------------------------
 * - 若已設定真實 Firebase，登入/註冊/重設密碼將透過 Firebase Auth 執行。
 * - 若尚未設定 Firebase，所有操作會透過本地 Demo Adapter 運作並明確標示「示範模式」。
 * - 整理券號碼統一使用四位數補零格式（如 0017）。
 */
import { isFirebaseConfigured, getFirebaseServices } from './firebase-config.js';

export const API_BASE_URL = 'https://smartqpass-api-e0enbzf8ege5dvg5.taiwannorth-01.azurewebsites.net';
export const DEFAULT_EXHIBITION_ID = 1;
export const TICKET_POLL_WINDOW_MS = 24 * 60 * 60 * 1000;

export function isTicketWithin24Hours(ticket, now = Date.now()) {
  if (!ticket || ticket.status !== 'upcoming') return false;
  const createdAt = Number(ticket.createdAt);
  if (!Number.isFinite(createdAt) || createdAt <= 0) return false;
  const age = now - createdAt;
  return age >= 0 && age < TICKET_POLL_WINDOW_MS;
}

export function hasTicketWithin24Hours(tickets = getTickets(), now = Date.now()) {
  if (!Array.isArray(tickets)) return false;
  return tickets.some((t) => isTicketWithin24Hours(t, now));
}

export function pad4(num) {
  return String(Math.max(0, Number(num) || 0)).padStart(4, '0');
}

export const CATEGORY_STYLES = {
  game: { label: '遊戲區', bg: '#CFF3FF', border: '#7dd3fc' },
  hardware: { label: '電競品牌', bg: '#F7FFDB', border: '#bef264' },
  entertainment: { label: '娛樂周邊', bg: '#FFE8F7', border: '#f9a8d4' },
  activity: { label: '大會活動 / 專區', bg: '#FFE9C7', border: '#fcd34d' }
};

/**
 * 統一攤位資料庫（與 ai_map_svg.html 座標 100% 對齊）
 */
export const BOOTHS_DATA = [
  { id: 'L1309P', name: '玩家活動區', cat: 'activity', floor: '4F', zone: 'L區', zoneTitle: '4F L區上方 • 大會活動', left: 16.5, top: 8.2, width: 7.5, height: 6.2, desc: '大會官方玩家互動與任務兌換專區。', perk: '完成大會任務領取限定紀念品', keywords: ['免費大提袋'], currentNumber: 12, nextNumber: 16 },
  { id: 'L1108', name: '絕區零', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區上方 • 遊戲區', left: 16.5, top: 15.6, width: 7.5, height: 8.2, desc: 'HoYoverse 熱門動作遊戲《絕區零》實機試玩與舞台活動。', perk: '試玩與拍照打卡領取限量角色周邊', keywords: ['絕區零', '免費大提袋'], currentNumber: 34, nextNumber: 41 },
  { id: 'L1317P', name: 'TGS 官方商店', cat: 'activity', floor: '4F', zone: 'L區', zoneTitle: '4F L區上方 • 官方商店', left: 26.5, top: 8.2, width: 7.2, height: 6.2, desc: '販售 2026 台北國際電玩展限定官方紀念商品與周邊。', perk: '會場限定官方 T-shirt 與紀念周邊', keywords: ['官方商店'], currentNumber: 21, nextNumber: 25 },
  { id: 'L1217', name: 'RESIDENT EVIL', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區 • 遊戲區', left: 26.5, top: 15.6, width: 7.2, height: 5.2, desc: '《惡靈古堡》系列主題展示與試玩區。', perk: '現場試玩體驗贈送限量紀念貼紙', keywords: [], currentNumber: 18, nextNumber: 22 },
  { id: 'L1117P', name: '伊瑟', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區 • 遊戲區', left: 26.5, top: 22.0, width: 7.2, height: 4.5, desc: '次世代策略 RPG《伊瑟》主題展區。', perk: '現場預約與試玩領取角色周邊', keywords: [], currentNumber: 9, nextNumber: 12 },
  { id: 'L1127', name: '赫綵設計', cat: 'entertainment', floor: '4F', zone: 'L區', zoneTitle: '4F L區 • 娛樂周邊', left: 34.4, top: 21.0, width: 3.2, height: 5.5, desc: '赫綵設計學院遊戲美術與設計展示區。', perk: '作品集交流與現場體驗活動', keywords: [], currentNumber: 5, nextNumber: 7 },
  { id: 'L1131', name: 'Red Bull', cat: 'activity', floor: '4F', zone: 'L區', zoneTitle: '4F L區 • 大會活動', left: 37.9, top: 21.0, width: 3.0, height: 5.5, desc: 'Red Bull 能量補給站與電競互動體驗。', perk: '現場互動補給能量飲品', keywords: [], currentNumber: 14, nextNumber: 16 },
  { id: 'M1105', name: '智冠科技', cat: 'entertainment', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 娛樂周邊', left: 41.5, top: 21.0, width: 3.4, height: 5.5, desc: '智冠科技數位娛樂與遊戲音樂展示區。', perk: '數位娛樂互動體驗好禮', keywords: [], currentNumber: 8, nextNumber: 11 },
  { id: 'M1203P', name: 'TGS STAGE 大會主舞台', cat: 'activity', floor: '4F', zone: 'M區', zoneTitle: '4F M區上方 • 大會活動', left: 45.6, top: 8.2, width: 14.5, height: 11.2, desc: '大會官方主舞台，舉辦電競決賽、實況主見面會與新作發表。', perk: '舞台互動時間不定時發送限量紀念贈品', keywords: ['TGS主舞台', '免費大提袋'], currentNumber: 50, nextNumber: 58 },
  { id: 'M1111', name: '光榮特庫摩 KT', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區上方 • 遊戲區', left: 53.5, top: 21.0, width: 6.6, height: 5.5, desc: '臺灣光榮特庫摩，展出《仁王 3》等動作大作試玩。', perk: '試玩贈送專屬特製資料夾與角色徽章', keywords: ['光榮特庫摩'], currentNumber: 29, nextNumber: 35 },
  { id: 'M1320', name: '封神任務', cat: 'activity', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 大會活動', left: 62.5, top: 8.2, width: 5.2, height: 4.0, desc: '大會聯動集章與封神任務活動區。', perk: '集章兌換限定任務獎勵', keywords: [], currentNumber: 11, nextNumber: 14 },
  { id: 'M1219', name: 'PlayStation by Acer', cat: 'hardware', floor: '4F', zone: '電競硬體', zoneTitle: '4F M區 • 電競品牌', left: 62.5, top: 13.5, width: 5.6, height: 6.2, desc: 'PlayStation 主機試玩、PS5 Pro 體驗與現場挑戰賽。', perk: '現場主機試玩與購機優惠', keywords: [], currentNumber: 15, nextNumber: 20 },
  { id: 'M1229P', name: 'Twitch X TGS', cat: 'activity', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 大會活動', left: 68.8, top: 13.5, width: 3.4, height: 6.2, desc: 'Twitch 實況主直播室與創作者互動舞台。', perk: '實況主互動與限量周邊', keywords: ['TGS主舞台'], currentNumber: 19, nextNumber: 23 },
  { id: 'M1235', name: '巨匠電腦', cat: 'entertainment', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 娛樂周邊', left: 72.8, top: 13.5, width: 3.5, height: 6.2, desc: '巨匠電腦遊戲設計課程與數位創作展示。', perk: '諮詢贈送設計體驗好禮', keywords: [], currentNumber: 6, nextNumber: 8 },
  { id: 'M1020', name: '三井 3C', cat: 'hardware', floor: '4F', zone: '電競硬體', zoneTitle: '4F M區 • 電競品牌', left: 62.5, top: 21.2, width: 6.6, height: 7.2, desc: '三井 3C 電競筆電、螢幕與周邊硬體展售區。', perk: '展場限定電競硬體特惠', keywords: [], currentNumber: 10, nextNumber: 13 },
  { id: 'M1132', name: 'Brook / 聯成', cat: 'entertainment', floor: '4F', zone: '電競硬體', zoneTitle: '4F M區 • 娛樂周邊', left: 69.8, top: 21.2, width: 6.5, height: 7.2, desc: '含 Brook Gaming 轉接器與聯成電腦數位娛樂展區。', perk: '現場周邊試用與折扣', keywords: [], currentNumber: 7, nextNumber: 9 },
  { id: 'N1302', name: 'BeePro 格鬥聚', cat: 'activity', floor: '4F', zone: 'N區', zoneTitle: '4F N區 • 大會活動', left: 77.8, top: 8.2, width: 7.2, height: 4.0, desc: '格鬥遊戲社群對戰與表演賽專區。', perk: '現場對戰挑戰與觀賽應援', keywords: [], currentNumber: 16, nextNumber: 19 },
  { id: 'N1205P', name: '羅技電競專區', cat: 'hardware', floor: '4F', zone: '電競硬體', zoneTitle: '4F N區 • 電競品牌', left: 77.8, top: 13.5, width: 7.2, height: 7.2, desc: 'Logitech G 頂級電競滑鼠、鍵盤、方向盤模擬器體驗。', perk: '現場硬體試用與展場限定優惠', keywords: ['羅技電競'], currentNumber: 22, nextNumber: 27 },
  { id: 'N1005P', name: 'Nintendo Switch 2 銷售區', cat: 'hardware', floor: '4F', zone: '電競硬體', zoneTitle: '4F N區 • 電競品牌', left: 77.8, top: 21.6, width: 7.2, height: 7.2, desc: 'Nintendo Switch 2 主機與遊戲軟體現場銷售專區。', perk: '主機與遊戲軟體會場銷售服務', keywords: ['Switch 2', '任天堂'], currentNumber: 38, nextNumber: 44 },
  { id: 'N814', name: '任天堂 Nintendo', cat: 'game', floor: '4F', zone: 'N區', zoneTitle: '4F N區右側 • 遊戲區', left: 86.2, top: 8.2, width: 13.5, height: 34.0, desc: '全場最大規模展區！提供超過 120 台試玩機台與瑪利歐主題展示。', perk: '試玩贈送限量紀念好禮、角色見面會', keywords: ['任天堂', 'Switch 2', '免費大提袋'], currentNumber: 48, nextNumber: 55 },
  { id: 'IND-TOP', name: '獨立遊戲專區 Indie House (北)', cat: 'activity', floor: '4F', zone: 'Indie', zoneTitle: '4F 最左側北區 • 大會特色專區', left: 5.2, top: 28.0, width: 11.8, height: 14.2, desc: 'Indie House 獨立遊戲專區（北側區），包含 Indie Game Stage 舞台與學生遊戲展區。', perk: '與獨立遊戲開發者面對面交流', keywords: ['獨立遊戲'], currentNumber: 12, nextNumber: 15 },
  { id: 'IND-BTM', name: '獨立遊戲專區 Indie House (主區)', cat: 'activity', floor: '4F', zone: 'Indie', zoneTitle: '4F 最左側主區 • 大會特色專區', left: 5.2, top: 44.5, width: 11.8, height: 40.5, desc: 'Indie House 獨立遊戲專區（主展區），匯聚全球超過百組獨立遊戲開發團隊試玩。', perk: '試玩集章可參加大獎抽獎', keywords: ['獨立遊戲', '免費大提袋'], currentNumber: 20, nextNumber: 24 },
  { id: 'L518', name: '藍色星原：旅謠', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區 • 遊戲區', left: 19.8, top: 30.2, width: 9.2, height: 11.8, desc: '星寵結伴幻想大世界 RPG《藍色星原：旅謠》主題展區。', perk: '預約打卡領取星寵紀念周邊', keywords: [], currentNumber: 17, nextNumber: 21 },
  { id: 'M802', name: 'NIKKE 勝利女神', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 30.0, top: 30.2, width: 3.8, height: 11.8, desc: '《勝利女神：妮姬》主題造景與互動拍照區。', perk: '現場拍照互動領取限量周邊', keywords: [], currentNumber: 28, nextNumber: 33 },
  { id: 'M808', name: '寒霜啟示錄 Kingshot', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 35.2, top: 30.2, width: 9.8, height: 11.8, desc: '冰雪生存策略手遊《寒霜啟示錄》大型主題展位。', perk: '參與互動挑戰領取主題贈品', keywords: ['寒霜啟示錄'], currentNumber: 19, nextNumber: 24 },
  { id: 'M820', name: '雲豹娛樂', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 62.5, top: 30.2, width: 8.4, height: 11.8, desc: '雲豹娛樂帶來《空之軌跡 the 1st》等日系 RPG 試玩與舞台活動。', perk: '試玩贈送特製明信片與周邊', keywords: ['雲豹娛樂'], currentNumber: 15, nextNumber: 19 },
  { id: 'M534', name: 'GSE 亞洲遊戲娛樂', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 71.8, top: 30.2, width: 5.2, height: 11.8, desc: 'Game Source Entertainment 主機遊戲試玩與發行展示。', perk: '現場試玩贈送限定紀念小禮', keywords: [], currentNumber: 11, nextNumber: 14 },
  { id: 'N506', name: '心動網絡', cat: 'game', floor: '4F', zone: 'N區', zoneTitle: '4F N區 • 遊戲區', left: 77.8, top: 30.2, width: 7.2, height: 11.8, desc: '心動網絡旗下新作實機試玩與周邊贈品活動。', perk: '試玩領取心動限定周邊', keywords: [], currentNumber: 13, nextNumber: 16 },
  { id: 'L517', name: '傑仕登 JUSTDAN', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區中央 • 遊戲區', left: 19.8, top: 44.5, width: 14.0, height: 18.0, desc: '傑仕登大型綜合展區，展出多款卡普空與日系未上市大作試玩。', perk: '試玩任務贈送限量周邊與大提袋', keywords: ['傑仕登', '免費大提袋'], currentNumber: 31, nextNumber: 38 },
  { id: 'L317P', name: 'STAR SAVIOR', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區 • 遊戲區', left: 19.8, top: 64.2, width: 6.4, height: 8.8, desc: '《STAR SAVIOR》主題展示與現場試玩。', perk: '現場試玩領取角色小卡', keywords: [], currentNumber: 10, nextNumber: 13 },
  { id: 'L308', name: '東京電玩展 TGS', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區 • 遊戲區', left: 27.0, top: 64.2, width: 4.2, height: 5.2, desc: 'TOKYO GAME SHOW 官方交流攤位。', perk: 'TGS 官方情報交流', keywords: [], currentNumber: 4, nextNumber: 6 },
  { id: 'L110', name: '棕色塵埃 2', cat: 'game', floor: '4F', zone: 'L區', zoneTitle: '4F L區入口旁 • 遊戲區', left: 19.8, top: 74.5, width: 11.4, height: 10.5, desc: 'NEOWIZ《棕色塵埃 2》大型實景造景與人氣 Coser 見面會。', perk: '現場拍照打卡與互動贈送限定角色周邊', keywords: ['棕色塵埃2', '免費大提袋'], currentNumber: 26, nextNumber: 32 },
  { id: 'M302', name: 'PinCool / 遊戲展區', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 32.0, top: 64.2, width: 2.8, height: 20.8, desc: 'PinCool 與日系精品遊戲聯合試玩攤位。', perk: '日系精品遊戲實機體驗', keywords: [], currentNumber: 8, nextNumber: 10 },
  { id: 'M607', name: 'SIALIA GAMES', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 35.8, top: 44.5, width: 9.2, height: 16.0, desc: 'SIALIA GAMES 旗下多款新作展示與體驗區。', perk: '新作試玩與好禮贈送', keywords: [], currentNumber: 12, nextNumber: 15 },
  { id: 'M108', name: 'HAOPLAY 明日方舟：終末地', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區下方 • 遊戲區', left: 35.8, top: 62.0, width: 9.2, height: 23.0, desc: '《明日方舟：終末地》大型工業風造景、實機試玩與周邊發放。', perk: '完成試玩與社群追蹤領取終末地主題提袋', keywords: ['終末地', '免費大提袋'], currentNumber: 40, nextNumber: 47 },
  { id: 'M520', name: '台灣萬代南夢宮娛樂', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區中央 • 遊戲區', left: 62.5, top: 44.5, width: 14.5, height: 16.0, desc: '展出《艾爾登法環 褪色者版》、《噬血代碼 II》等重點大作試玩。', perk: '試玩集章兌換主題大提袋與限量虛寶', keywords: ['萬代南夢宮', '免費大提袋'], currentNumber: 36, nextNumber: 42 },
  { id: 'M419', name: 'Cygames', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 62.5, top: 62.0, width: 6.4, height: 7.2, desc: '《闇影詩章：Worlds Beyond》與《碧藍幻想》系列對戰試玩。', perk: '對戰試玩贈送專屬紀念卡', keywords: ['Cygames'], currentNumber: 18, nextNumber: 22 },
  { id: 'M319', name: '三國誅將錄', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 62.5, top: 70.2, width: 6.4, height: 7.2, desc: '動作手遊《三國誅將錄》挑戰試玩區。', perk: '完成挑戰領取虛寶與贈品', keywords: [], currentNumber: 9, nextNumber: 12 },
  { id: 'M120', name: 'Fate/Grand Order', cat: 'game', floor: '4F', zone: 'M區', zoneTitle: '4F M區 • 遊戲區', left: 62.5, top: 78.4, width: 6.4, height: 6.6, desc: '《FGO》繁中版主題打卡與互動任務區。', perk: '完成打卡任務領取限量周邊', keywords: [], currentNumber: 24, nextNumber: 29 },
  { id: 'M320', name: 'MOZA 賽車模擬器', cat: 'hardware', floor: '4F', zone: '電競硬體', zoneTitle: '4F M區 • 電競品牌', left: 69.8, top: 65.5, width: 3.4, height: 5.5, desc: 'MOZA Racing 直驅賽車模擬器駕駛體驗。', perk: '直驅賽車模擬器試駕', keywords: [], currentNumber: 11, nextNumber: 14 },
  { id: 'M336', name: 'HORI 電競周邊', cat: 'hardware', floor: '4F', zone: '電競硬體', zoneTitle: '4F M區 • 電競品牌', left: 73.6, top: 65.5, width: 3.4, height: 5.5, desc: 'HORI 格鬥搖桿、賽車方向盤與主機配件展售。', perk: '配件現場試用與展場特價', keywords: [], currentNumber: 6, nextNumber: 8 },
  { id: 'M126', name: 'SanDisk 儲存專區', cat: 'hardware', floor: '4F', zone: '電競硬體', zoneTitle: '4F M區 • 電競品牌', left: 73.6, top: 75.5, width: 3.4, height: 9.5, desc: 'SanDisk 電競高速 SSD 與記憶卡特惠專區。', perk: '電競儲存設備會場特惠', keywords: [], currentNumber: 5, nextNumber: 7 },
  { id: 'N602P', name: '鳴潮 Wuthering Waves', cat: 'game', floor: '4F', zone: 'N區', zoneTitle: '4F N區中段 • 遊戲區', left: 77.8, top: 44.5, width: 7.2, height: 14.0, desc: '《鳴潮》大型角色立繪牆、實機挑戰與 Coser 互動區。', perk: '完成現場打卡與試玩任務領取限定周邊', keywords: ['鳴潮', '免費大提袋'], currentNumber: 33, nextNumber: 39 },
  { id: 'N405', name: '塵白禁域', cat: 'game', floor: '4F', zone: 'N區', zoneTitle: '4F N區 • 遊戲區', left: 77.8, top: 60.0, width: 7.2, height: 6.5, desc: '3D 射擊 RPG《塵白禁域》實機體驗與任務贈禮。', perk: '實機體驗領取角色紀念贈品', keywords: [], currentNumber: 12, nextNumber: 15 },
  { id: 'N305P', name: '強棒出擊', cat: 'game', floor: '4F', zone: 'N區', zoneTitle: '4F N區 • 遊戲區', left: 77.8, top: 67.8, width: 7.2, height: 7.5, desc: '棒球競技手遊《強棒出擊》全壘打挑戰賽。', perk: '全壘打挑戰賽贈送限量好禮', keywords: [], currentNumber: 8, nextNumber: 11 },
  { id: 'N106', name: '格雷維蒂互動 GRAVITY', cat: 'game', floor: '4F', zone: 'N區', zoneTitle: '4F N區 • 遊戲區', left: 77.8, top: 76.5, width: 7.2, height: 8.5, desc: '《RO 仙境傳說》系列新作與波利主題互動區。', perk: '波利主題打卡與試玩禮', keywords: [], currentNumber: 16, nextNumber: 20 },
  { id: 'BG-MAIN', name: '桌遊樂園（寶可夢卡牌 N613P）', cat: 'activity', floor: '4F', zone: '桌遊', zoneTitle: '4F 最右側專區 • 大會特色專區', left: 86.2, top: 44.5, width: 13.5, height: 40.5, desc: '集結 31 家桌遊與集換式卡牌品牌（寶可夢 TCG、Disney Lorcana、Magic 等），提供新手教學與試玩對戰。', perk: '新手卡牌對戰教學免費領取推廣卡與紀念品', keywords: ['寶可夢卡牌', '免費大提袋'], currentNumber: 23, nextNumber: 28 }
];

const STORAGE_KEYS = {
  user: 'smartqpass_v1_user',
  authTokens: 'smartqpass_v1_auth_tokens',
  favorites: 'smartqpass_v1_favorites',
  tickets: 'smartqpass_v1_tickets',
  pendingScan: 'smartqpass_v1_pending_scan',
  resetEmail: 'smartqpass_v1_reset_email'
};

const DEFAULT_USER = {
  uid: 'demo-user-028641',
  displayName: '王小明',
  email: 'ming.wang@example.tw',
  phone: '0912-345-678',
  memberSerial: '028641',
  emailVerified: true,
  provider: 'demo',
  isDemo: true
};

const DEFAULT_FAVORITES = ['N814', 'BG-MAIN'];

const DEFAULT_TICKETS = [
  {
    id: 'SQP-2027-N814-0050',
    boothId: 'N814',
    boothName: '任天堂 Nintendo',
    myNumber: 50,
    currentNumber: 48,
    issuedAt: '10:00',
    createdAt: 1700000100000,
    status: 'upcoming',
    isDemo: true
  },
  {
    id: 'SQP-2027-M520-0037',
    boothId: 'M520',
    boothName: '台灣萬代南夢宮娛樂',
    myNumber: 37,
    currentNumber: 36,
    issuedAt: '10:20',
    createdAt: 1700000200000,
    status: 'upcoming',
    isDemo: true
  },
  {
    id: 'SQP-2027-BGMAIN-0026',
    boothId: 'BG-MAIN',
    boothName: '桌遊樂園（寶可夢卡牌 N613P）',
    myNumber: 26,
    currentNumber: 23,
    issuedAt: '10:40',
    createdAt: 1700000300000,
    status: 'upcoming',
    isDemo: true
  },
  {
    id: 'SQP-2027-L1108-0039',
    boothId: 'L1108',
    boothName: '絕區零',
    myNumber: 39,
    currentNumber: 34,
    issuedAt: '10:55',
    createdAt: 1700000400000,
    status: 'upcoming',
    isDemo: true
  },
  {
    id: 'SQP-2027-N602P-0038',
    boothId: 'N602P',
    boothName: '鳴潮 Wuthering Waves',
    myNumber: 38,
    currentNumber: 33,
    issuedAt: '11:10',
    createdAt: 1700000500000,
    status: 'upcoming',
    isDemo: true
  },
  {
    id: 'SQP-2027-L517-0004',
    boothId: 'L517',
    boothName: '傑仕登 JUSTDAN',
    myNumber: 4,
    currentNumber: 31,
    issuedAt: '09:15',
    redeemedAt: '09:42',
    createdAt: 1699999800000,
    status: 'used',
    isDemo: true
  }
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getBoothById(id) {
  if (!id) return null;
  const upper = String(id).trim().toUpperCase();
  return BOOTHS_DATA.find((b) => b.id.toUpperCase() === upper) || null;
}

export function getAuthTokens() {
  return readJson(STORAGE_KEYS.authTokens, null);
}

export function setAuthTokens(tokens) {
  if (!tokens) {
    clearAuthTokens();
    return;
  }
  writeJson(STORAGE_KEYS.authTokens, {
    accessToken: tokens.accessToken || '',
    accessTokenExpiresAt: tokens.accessTokenExpiresAt || null,
    refreshToken: tokens.refreshToken || '',
    refreshTokenExpiresAt: tokens.refreshTokenExpiresAt || null
  });
}

export function clearAuthTokens() {
  try {
    localStorage.removeItem(STORAGE_KEYS.authTokens);
  } catch {
    // Ignore storage errors
  }
}

export function hasApiSession() {
  const tokens = getAuthTokens();
  return Boolean(tokens && tokens.accessToken);
}

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  const tokens = getAuthTokens();
  if (!tokens || !tokens.refreshToken) {
    clearAuthTokens();
    return null;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens.refreshToken })
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success || !payload?.data?.accessToken) {
        clearAuthTokens();
        return null;
      }
      setAuthTokens(payload.data);
      return payload.data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * 統一呼叫 SmartQPass 後端 API（自動帶入 Bearer Token，遇 401 自動嘗試 Refresh）
 */
export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, auth = true, retryOn401 = true } = options;
  const tokens = getAuthTokens();
  const reqHeaders = { ...headers };

  if (body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  if (auth && tokens?.accessToken) {
    reqHeaders.Authorization = `Bearer ${tokens.accessToken}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined
  });

  if (res.status === 401 && auth && retryOn401 && tokens?.refreshToken) {
    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      return apiRequest(path, { ...options, retryOn401: false });
    }
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.success) {
    const err = new Error(payload?.message || `API 請求失敗 (${res.status})`);
    err.status = res.status;
    err.code = payload?.code || 'API_ERROR';
    throw err;
  }

  return payload.data;
}

export function getUser() {
  return readJson(STORAGE_KEYS.user, DEFAULT_USER);
}

export function setUser(user) {
  writeJson(STORAGE_KEYS.user, user);
}

export function logoutUser() {
  const tokens = getAuthTokens();
  if (tokens?.refreshToken) {
    fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refreshToken })
    }).catch(() => {});
  }
  clearAuthTokens();
  writeJson(STORAGE_KEYS.user, null);
}

export function getFavorites() {
  return readJson(STORAGE_KEYS.favorites, DEFAULT_FAVORITES);
}

export function isFavorite(boothId) {
  return getFavorites().includes(boothId);
}

export function toggleFavorite(boothId) {
  const favs = getFavorites();
  const exists = favs.includes(boothId);
  const next = exists ? favs.filter((id) => id !== boothId) : [...favs, boothId];
  writeJson(STORAGE_KEYS.favorites, next);
  return !exists;
}

export function getTickets() {
  return readJson(STORAGE_KEYS.tickets, DEFAULT_TICKETS);
}

function mapApiTicketStatus(statusCode) {
  if (statusCode === 2) return 'used';
  if (statusCode === 3 || statusCode === 4 || statusCode === 5) return 'cancelled';
  return 'upcoming';
}

export function mapApiTicket(t) {
  const myNumber = Number(t.ticketNumber ?? 0);
  const currentNumber = Number(t.currentNumber ?? 0);
  const createdTs = t.createdAt ? new Date(t.createdAt).getTime() : Date.now();
  const createdDate = new Date(createdTs);
  const hh = String(createdDate.getHours()).padStart(2, '0');
  const mm = String(createdDate.getMinutes()).padStart(2, '0');

  return {
    id: String(t.ticketId),
    ticketId: t.ticketId,
    storeId: t.storeId,
    boothId: t.storeNo || String(t.storeId || ''),
    boothName: t.storeName || '',
    myNumber,
    currentNumber,
    waitingAhead: Number(t.waitingAhead ?? Math.max(0, myNumber - currentNumber)),
    isCalled: Boolean(t.isCalled),
    status: mapApiTicketStatus(t.status),
    statusText: t.statusText || '',
    exhibitionId: t.exhibitionId,
    exhibitionName: t.exhibitionName || '',
    isFavorite: Boolean(t.isFavorite),
    issuedAt: `${hh}:${mm}`,
    createdAt: createdTs,
    isDemo: false
  };
}

/**
 * 從後端 GET /api/tickets/mine 取得使用者的整理券清單（若未登入則回退至本機資料）
 */
export async function fetchMyTickets({ tab = 'upcoming', exhibitionId } = {}) {
  if (!hasApiSession()) {
    const local = getTickets();
    const filtered = tab === 'upcoming' ? local.filter((t) => t.status === 'upcoming') : local;
    return { tickets: filtered, isDemo: true, authenticated: false };
  }

  try {
    const params = new URLSearchParams();
    if (tab !== undefined && tab !== null) params.set('tab', String(tab));
    if (exhibitionId !== undefined && exhibitionId !== null) params.set('exhibitionId', String(exhibitionId));
    const query = params.toString();
    const data = await apiRequest(`/api/tickets/mine${query ? `?${query}` : ''}`);
    const mapped = Array.isArray(data) ? data.map(mapApiTicket) : [];

    if (tab === 'upcoming' && exhibitionId === undefined) {
      const existing = getTickets().filter((t) => t.status !== 'upcoming' && !t.isDemo);
      writeJson(STORAGE_KEYS.tickets, [...mapped, ...existing]);
    }

    return { tickets: mapped, isDemo: false, authenticated: true };
  } catch (err) {
    if (err.status === 401) {
      clearAuthTokens();
    }
    const local = getTickets();
    const filtered = tab === 'upcoming' ? local.filter((t) => t.status === 'upcoming') : local;
    return { tickets: filtered, isDemo: true, authenticated: false, error: err };
  }
}

export async function fetchExhibitions() {
  const data = await apiRequest('/api/exhibitions', { auth: false });
  return Array.isArray(data) ? data : [];
}

export async function fetchExhibitionStores(exhibitionId = DEFAULT_EXHIBITION_ID) {
  const data = await apiRequest(`/api/exhibitions/${encodeURIComponent(exhibitionId)}/stores`);
  return Array.isArray(data) ? data : [];
}

export function getTicketById(ticketId) {
  const list = getTickets();
  return list.find((t) => t.id === ticketId) || list[0] || null;
}

export function createTicket(boothId, sourceMode = 'demo') {
  const booth = getBoothById(boothId) || BOOTHS_DATA[0];
  const tickets = getTickets();
  const sameBoothMax = tickets
    .filter((t) => t.boothId === booth.id)
    .reduce((max, t) => Math.max(max, Number(t.myNumber) || 0), booth.nextNumber - 1);

  const myNumber = Math.max(booth.nextNumber, sameBoothMax + 1);
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const cleanId = booth.id.replace(/[^A-Z0-9]/gi, '');
  const ticket = {
    id: `SQP-2027-${cleanId}-${pad4(myNumber)}`,
    boothId: booth.id,
    boothName: booth.name,
    myNumber,
    currentNumber: booth.currentNumber,
    issuedAt: `${hh}:${mm}`,
    createdAt: Date.now(),
    status: 'upcoming',
    isDemo: !isFirebaseConfigured() || sourceMode === 'demo'
  };

  writeJson(STORAGE_KEYS.tickets, [...tickets, ticket]);
  return ticket;
}

export function redeemTicketDemo(ticketId) {
  const tickets = getTickets();
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const updated = tickets.map((t) =>
    t.id === ticketId
      ? { ...t, status: 'used', redeemedAt: `${hh}:${mm}`, isDemo: true }
      : t
  );
  writeJson(STORAGE_KEYS.tickets, updated);
  return updated.find((t) => t.id === ticketId) || null;
}

export function setPendingScan(payload) {
  writeJson(STORAGE_KEYS.pendingScan, payload);
}

export function getPendingScan() {
  return readJson(STORAGE_KEYS.pendingScan, null);
}

export function clearPendingScan() {
  try {
    localStorage.removeItem(STORAGE_KEYS.pendingScan);
  } catch {
    // Ignore
  }
}

export function setResetEmail(email) {
  writeJson(STORAGE_KEYS.resetEmail, email);
}

export function getResetEmail() {
  return readJson(STORAGE_KEYS.resetEmail, 'ming.wang@example.tw');
}

function mapApiAccountToUser(account, fallbackEmail = '') {
  return {
    uid: String(account?.accountId ?? ''),
    displayName: account?.displayName || fallbackEmail.split('@')[0] || '會員',
    email: account?.email || fallbackEmail,
    memberSerial: account?.userNo || String(account?.accountId || '').padStart(6, '0'),
    exhibitionId: account?.exhibitionId ?? null,
    exhibitionName: account?.exhibitionName ?? null,
    emailVerified: true,
    provider: 'smartqpass',
    isDemo: false
  };
}

/**
 * Auth Operations (SmartQPass API / Firebase when configured, otherwise Demo Adapter)
 */
export async function loginWithEmail(email, password) {
  try {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false
    });
    setAuthTokens(data);
    const mapped = mapApiAccountToUser(data.account, email);
    setUser(mapped);
    return mapped;
  } catch (err) {
    if (email !== DEFAULT_USER.email && err.status && err.status < 500) {
      throw err;
    }
  }

  if (isFirebaseConfigured()) {
    const sdk = await getFirebaseServices();
    const cred = await sdk.authMod.signInWithEmailAndPassword(sdk.auth, email, password);
    const u = cred.user;
    const mapped = {
      uid: u.uid,
      displayName: u.displayName || email.split('@')[0],
      email: u.email,
      emailVerified: u.emailVerified,
      memberSerial: u.uid.slice(0, 6).toUpperCase(),
      provider: 'password',
      isDemo: false
    };
    setUser(mapped);
    return mapped;
  }

  // Demo Adapter
  const demoUser = {
    uid: 'demo-' + Date.now(),
    displayName: email.split('@')[0] || '王小明',
    email,
    emailVerified: false,
    memberSerial: '028641',
    provider: 'demo-password',
    isDemo: true
  };
  setUser(demoUser);
  return demoUser;
}

export async function registerWithEmail(name, email, password, phone = '') {
  try {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: {
        displayName: name || email.split('@')[0],
        email,
        password,
        phone: phone || null
      },
      auth: false
    });
    setAuthTokens(data);
    const mapped = mapApiAccountToUser(data.account, email);
    mapped.phone = phone;
    setUser(mapped);
    return mapped;
  } catch (err) {
    if (err.status && err.status < 500) {
      throw err;
    }
  }

  if (isFirebaseConfigured()) {
    const sdk = await getFirebaseServices();
    const cred = await sdk.authMod.createUserWithEmailAndPassword(sdk.auth, email, password);
    if (name) {
      await sdk.authMod.updateProfile(cred.user, { displayName: name });
    }
    await sdk.authMod.sendEmailVerification(cred.user);
    const mapped = {
      uid: cred.user.uid,
      displayName: name || email.split('@')[0],
      email: cred.user.email,
      phone,
      emailVerified: false,
      memberSerial: cred.user.uid.slice(0, 6).toUpperCase(),
      provider: 'password',
      isDemo: false
    };
    setUser(mapped);
    return mapped;
  }

  const demoUser = {
    uid: 'demo-' + Date.now(),
    displayName: name || email.split('@')[0] || '新會員',
    email,
    phone,
    emailVerified: false,
    memberSerial: String(Math.floor(100000 + Math.random() * 899999)),
    provider: 'demo-register',
    isDemo: true
  };
  setUser(demoUser);
  return demoUser;
}

export async function resendVerificationEmail() {
  if (isFirebaseConfigured()) {
    const sdk = await getFirebaseServices();
    if (sdk.auth.currentUser) {
      await sdk.authMod.sendEmailVerification(sdk.auth.currentUser);
      return { sent: true, isDemo: false };
    }
  }
  return { sent: true, isDemo: true };
}

export async function sendPasswordReset(email) {
  setResetEmail(email);
  if (isFirebaseConfigured()) {
    const sdk = await getFirebaseServices();
    await sdk.authMod.sendPasswordResetEmail(sdk.auth, email);
    return { sent: true, isDemo: false };
  }
  return { sent: true, isDemo: true };
}
