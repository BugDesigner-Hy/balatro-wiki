import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "data");

const RARITY = { 1: "common", 2: "uncommon", 3: "rare", 4: "legendary" };
const RARITY_ZH = {
  common: "普通",
  uncommon: "罕见",
  rare: "稀有",
  legendary: "传奇",
};

function read(name) {
  return fs.readFileSync(path.join(root, name), "utf8");
}

function cleanText(lines) {
  if (!lines?.length) return "";
  const cleaned = lines
    .map((line) =>
      line
        .replace(/\{\/?[A-Za-z0-9_:,.#=]+\}/g, "")
        .replace(/\{\}/g, "")
        .trim()
    )
    .filter(Boolean);
  const joined = cleaned.join("");
  // Chinese localization has no spaces between lines; English needs spaces
  if (/[\u4e00-\u9fff]/.test(joined)) {
    return cleaned.map((l) => l.replace(/\s+/g, "")).join("");
  }
  return cleaned.join(" ").replace(/\s+/g, " ").trim();
}

const TERM_ZH = {
  Clubs: "梅花",
  Diamonds: "方片",
  Hearts: "红桃",
  Spades: "黑桃",
  Pair: "对子",
  "Two Pair": "两对",
  "Three of a Kind": "三条",
  "Four of a Kind": "四条",
  "Five of a Kind": "五条",
  Straight: "顺子",
  Flush: "同花",
  "Full House": "葫芦",
  "Straight Flush": "同花顺",
  "Royal Flush": "皇家同花顺",
  "Flush House": "同花葫芦",
  "Flush Five": "同花五条",
  "High Card": "高牌",
  "Bonus Card": "计分时+30筹码",
  "Mult Card": "计分时+4倍率",
  "Wild Card": "可当作任意花色",
  "Glass Card": "计分时X2倍率，有1/4几率摧毁此牌",
  "Steel Card": "留在手牌中时X1.5倍率",
  "Stone Card": "计分时+50筹码，无点数无花色",
  "Gold Card": "回合结束时若留在手牌中，获得$3",
  "Lucky Card": "计分时有1/5几率+20倍率，有1/15几率获得$20",
  Boss: "首领",
  rank: "指定点数",
  "poker hand": "随机牌型",
  "most played": "最常打出的",
};

function toZhTerm(value) {
  if (value == null) return value;
  const raw = String(value);
  if (TERM_ZH[raw] != null) return TERM_ZH[raw];
  return raw;
}

function polishZhText(text) {
  if (!text) return text;
  let out = text;
  // Longer keys first to avoid partial replacements
  const keys = Object.keys(TERM_ZH).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    out = out.split(key).join(TERM_ZH[key]);
  }
  // readability polish for Chinese effect sentences
  out = out
    .replace(/Boss盲注/g, "首领盲注")
    .replace(/Boss标签/g, "首领标签")
    .replace(/Boss/g, "首领")
    .replace(/首领首领/g, "首领")
    .replace(/\[\s*\]/g, "")
    .replace(
      /(包含(?:对子|两对|三条|四条|五条|顺子|同花|葫芦|同花顺|同花葫芦|同花五条|高牌))(?=[+X×x＄$])/g,
      "$1，"
    )
    .replace(/([+X]\d+(?:\.\d+)?倍率)(?=[回每这首])/g, "$1。")
    .replace(/(给予[+X$]\d+(?:\.\d+)?(?:倍率|筹码)?)(?=[回每这首击])/g, "$1。")
    .replace(/(获得\$\d+)(?=[击回每这])/g, "$1。")
    .replace(/(牌型为(?:高牌|对子|两对|三条|四条|五条|顺子|同花|葫芦|同花顺))(?=获得)/g, "$1，")
    .replace(/每弃掉一张点数即可/g, "每弃掉一张指定点数的牌，即可")
    .replace(/，+/g, "，")
    .replace(/。+/g, "。")
    .replace(/（当前为X\s*倍率）/g, "（当前为X1倍率）")
    .replace(/（当前为X\s*）/g, "（当前视空位而定）")
    .replace(/\(当前\$\s*\)/g, "（当前$0）")
    .replace(/\s+/g, "");
  return out;
}

function parseHandUpgrades(gameLua) {
  const start = gameLua.search(/poker_hands\s*=\s*\{|handlist[\s\S]*?poker_hands/);
  // hands live in init as assignments like ["Pair"] = { ... l_mult = 1, l_chips = 15 ...}
  const map = {};
  const re =
    /\[["']([^"']+)["']\]\s*=\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g;
  // simpler line-oriented extract around known hand block
  const blockStart = gameLua.indexOf('["Flush Five"]');
  const blockEnd = gameLua.indexOf("self.handlist", blockStart);
  const body =
    blockStart >= 0
      ? gameLua.slice(blockStart, blockEnd > blockStart ? blockEnd : blockStart + 8000)
      : gameLua;
  const handRe =
    /\[["']([^"']+)["']\]\s*=\s*\{([^}]*l_mult\s*=\s*[\d.]+[^}]*)\}/g;
  let m;
  while ((m = handRe.exec(body))) {
    const name = m[1];
    const chunk = m[2];
    map[name] = {
      l_mult: Number(chunk.match(/l_mult\s*=\s*([\d.]+)/)?.[1] ?? 0),
      l_chips: Number(chunk.match(/l_chips\s*=\s*([\d.]+)/)?.[1] ?? 0),
    };
  }
  return map;
}

function parseConfigObject(configStr) {
  const cfg = {
    mult: null,
    chips: null,
    xmult: null,
    dollars: null,
    p_dollars: null,
    s_mult: null,
    t_mult: null,
    extra: null,
    every: null,
    size: null,
    choose: null,
    suit: null,
    type: null,
    hand_type: null,
    odds: null,
    increase: null,
    destroy: null,
    discards: null,
    poker_hand: null,
    h_size: null,
    d_size: null,
    nested: {},
  };
  if (!configStr) return cfg;

  const num = (re) => {
    const m = configStr.match(re);
    return m ? m[1] : null;
  };
  const str = (re) => {
    const m = configStr.match(re);
    return m ? m[1] : null;
  };

  cfg.mult = num(/(?:^|[^\w.])mult\s*=\s*(-?[\d.]+)/);
  cfg.chips = num(/(?:^|[^\w.])(?:t_chips|chips|bonus)\s*=\s*(-?[\d.]+)/);
  cfg.xmult = num(/(?:Xmult|x_mult|h_x_mult|xmult)\s*=\s*(-?[\d.]+)/);
  cfg.dollars = num(/(?:^|[^\w.])dollars\s*=\s*(-?[\d.]+)/);
  cfg.p_dollars = num(/p_dollars\s*=\s*(-?[\d.]+)/);
  cfg.s_mult = num(/s_mult\s*=\s*(-?[\d.]+)/);
  cfg.t_mult = num(/t_mult\s*=\s*(-?[\d.]+)/);
  cfg.every = num(/every\s*=\s*(-?[\d.]+)/);
  cfg.size = num(/(?:^|[^\w.])size\s*=\s*(-?[\d.]+)/);
  cfg.choose = num(/choose\s*=\s*(-?[\d.]+)/);
  cfg.h_size = num(/h_size\s*=\s*(-?[\d.]+)/);
  cfg.d_size = num(/d_size\s*=\s*(-?[\d.]+)/);
  cfg.suit = str(/suit\s*=\s*['"]([^'"]+)['"]/);
  cfg.type = str(/(?:^|[^\w.])type\s*=\s*['"]([^'"]+)['"]/);
  cfg.hand_type = str(/hand_type\s*=\s*['"]([^'"]+)['"]/);
  cfg.poker_hand = str(/poker_hand\s*=\s*['"]([^'"]+)['"]/);

  const extraNum = num(/extra\s*=\s*(-?[\d.]+)/);
  if (extraNum != null) cfg.extra = extraNum;

  const extraTable = configStr.match(/extra\s*=\s*\{([^{}]*)\}/);
  if (extraTable) {
    const body = extraTable[1];
    for (const m of body.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(-?[\d.]+)/g)) {
      cfg.nested[m[1]] = m[2];
    }
    for (const m of body.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*=\s*['"]([^'"]+)['"]/g)) {
      cfg.nested[m[1]] = m[2];
    }
    if (cfg.nested.odds != null) cfg.odds = cfg.nested.odds;
    if (cfg.nested.increase != null) cfg.increase = cfg.nested.increase;
    if (cfg.nested.destroy != null) cfg.destroy = cfg.nested.destroy;
    if (cfg.nested.discards != null) cfg.discards = cfg.nested.discards;
    if (cfg.nested.dollars != null && cfg.dollars == null) cfg.dollars = cfg.nested.dollars;
    if (cfg.nested.mult != null && cfg.mult == null) cfg.mult = cfg.nested.mult;
    if (cfg.nested.chips != null && cfg.chips == null) cfg.chips = cfg.nested.chips;
    if ((cfg.nested.Xmult != null || cfg.nested.xmult != null) && cfg.xmult == null) {
      cfg.xmult = cfg.nested.Xmult ?? cfg.nested.xmult;
    }
    if (cfg.nested.poker_hand != null && cfg.poker_hand == null) {
      cfg.poker_hand = cfg.nested.poker_hand;
    }
  }

  return cfg;
}

/** Per-card loc_vars overrides (Balatro uses custom orders, not raw config order). */
const LOC_VARS = {
  j_8_ball: [1, 4],
  j_business: [1, 2],
  j_space: [1, 4],
  j_hallucination: [1, 2],
  j_gros_michel: [15, 1, 6],
  j_cavendish: [3, 1, 1000],
  j_bloodstone: [1, 2, 1.5],
  j_reserved_parking: [1, 1, 2],
  j_rocket: [1, 2],
  j_todo_list: [4, "High Card"],
  j_mail: [5, "rank"],
  j_cloud_9: [1, 0],
  j_to_the_moon: [1],
  j_steel_joker: [0.2, 1],
  j_constellation: [0.1, 1],
  j_vampire: [0.1, 1],
  j_hologram: [0.25, 1],
  j_obelisk: [0.2, 1],
  j_lucky_cat: [0.25, 1],
  j_glass: [0.75, 1],
  j_madness: [0.5, 1],
  j_campfire: [0.25, 1],
  j_throwback: [0.25, 1],
  j_hit_the_road: [0.5, 1],
  j_caino: [1, 1],
  j_yorick: [1, 23, "", 1],
  j_stencil: [1],
  c_wheel_of_fortune: [1, 4],
  c_immolate: [5, 20],
  m_glass: [2, 1, 4],
  m_lucky: [1, 20, 5, 20, 15],
  m_bonus: [30],
  m_mult: [4],
  m_steel: [1.5],
  m_stone: [50],
  m_gold: [3],
  tag_investment: [25],
  tag_juggle: [3],
  tag_top_up: [2],
  tag_handy: [1, 0],
  tag_garbage: [1, 0],
  tag_skip: [5, 0],
  tag_orbital: ["poker hand", 3],
  tag_economy: [40],
  bl_ox: ["most played"],
};

function maxPlaceholderIndex(text) {
  let max = 0;
  if (!text) return 0;
  for (const m of text.matchAll(/#(\d+)#/g)) {
    max = Math.max(max, Number(m[1]));
  }
  return max;
}

function inferLocVars(text, configStr, id, { zh = false } = {}) {
  const term = (v) => (zh ? toZhTerm(v) : v);
  if (LOC_VARS[id]) return LOC_VARS[id].map((v) => term(v));

  const cfg = parseConfigObject(configStr);
  const n = maxPlaceholderIndex(text);
  if (!n) return [];

  const zhText = text || "";
  const hasOdds = /#\d+#\s*\/\s*#\d+#/.test(zhText) || /#\d+#\s+in\s+#\d+#/i.test(zhText);
  const hasCurrent = /当前|Currently/i.test(zhText);
  const vars = Array(n).fill(null);

  // Chance pattern: usually 1 / odds
  if (hasOdds) {
    const odds =
      cfg.odds ??
      cfg.extra ??
      cfg.nested.odds ??
      null;
    // Find the two indices used in A/B
    const m = zhText.match(/#(\d+)#\s*\/\s*#(\d+)#/) || zhText.match(/#(\d+)#\s+in\s+#(\d+)#/i);
    if (m) {
      vars[Number(m[1]) - 1] = 1;
      vars[Number(m[2]) - 1] = odds ?? "?";
    }
  }

  // Scaling Xmult jokers: #1# = gain (extra), #2# = current (starts at Xmult or 1)
  if (hasCurrent && n >= 2 && vars[0] == null) {
    const gain = cfg.extra ?? cfg.nested.chip_mod ?? cfg.nested.xmult ?? cfg.xmult;
    const current = cfg.xmult ?? cfg.mult ?? cfg.chips ?? 1;
    if (gain != null) vars[0] = gain;
    if (vars[1] == null) vars[1] = current;
  }

  // Booster packs: #1# choose, #2# extra
  if (cfg.choose != null && cfg.extra != null && n >= 2) {
    vars[0] = cfg.choose;
    vars[1] = cfg.extra;
  }

  // Fill remaining slots from common config fields in Balatro-ish order
  const pool = [
    cfg.s_mult,
    cfg.t_mult,
    cfg.xmult,
    cfg.mult,
    cfg.chips,
    cfg.destroy,
    cfg.dollars ?? cfg.p_dollars,
    cfg.increase,
    cfg.extra,
    cfg.odds,
    cfg.discards,
    cfg.every,
    cfg.h_size,
    cfg.d_size,
    cfg.size,
    cfg.choose,
    term(cfg.suit),
    term(cfg.type),
    term(cfg.hand_type),
    term(cfg.poker_hand),
  ].filter((v) => v != null);

  let pi = 0;
  for (let i = 0; i < n; i++) {
    if (vars[i] != null) continue;
    while (pi < pool.length && pool[pi] != null && vars.includes(String(pool[pi]))) {
      // allow duplicate numeric values; only skip if already assigned identical AND we have alternatives
      break;
    }
    if (pi < pool.length) {
      vars[i] = pool[pi++];
    }
  }

  // Last resort: sequential numbers from config
  if (vars.some((v) => v == null)) {
    const nums = [...configStr.matchAll(/=\s*(-?[\d.]+)/g)].map((m) => m[1]);
    let ni = 0;
    for (let i = 0; i < n; i++) {
      if (vars[i] != null) continue;
      vars[i] = nums[ni] ?? "";
      ni++;
    }
  }

  return vars.map((v) => (v == null ? "" : v));
}

function fillPlaceholders(text, vars, { zh = false } = {}) {
  if (!text) return text;
  let out = text;
  vars.forEach((v, idx) => {
    const token = `#${idx + 1}#`;
    out = out.split(token).join(String(v));
  });
  // unresolved placeholders: drop rather than leave noisy tokens
  out = out.replace(/#\d+#/g, "");
  return zh ? polishZhText(out) : out;
}

function fillFromConfig(text, configStr, id, { zh = false } = {}) {
  const vars = inferLocVars(text, configStr, id, { zh });
  return fillPlaceholders(text, vars, { zh });
}

function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Parse localization description entries: key={ name=..., text={...}, unlock={...} } */
function parseLocalizationEntries(lua, section) {
  const sectionRe = new RegExp(`${section}=\\{`);
  const start = lua.search(sectionRe);
  if (start < 0) return {};
  let i = lua.indexOf("{", start) + 1;
  let depth = 1;
  let end = i;
  while (end < lua.length && depth > 0) {
    const ch = lua[end++];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
  }
  const body = lua.slice(i, end - 1);
  const entries = {};
  const keyRe = /(?:^|\n)\s*(?:\[([^\]]+)\]|([A-Za-z0-9_]+))\s*=\s*\{/g;
  let m;
  while ((m = keyRe.exec(body))) {
    const key = (m[1] || m[2]).replace(/^["']|["']$/g, "");
    const entryStart = m.index + m[0].length - 1;
    let d = 0;
    let p = entryStart;
    for (; p < body.length; p++) {
      if (body[p] === "{") d++;
      else if (body[p] === "}") {
        d--;
        if (d === 0) {
          p++;
          break;
        }
      }
    }
    const block = body.slice(entryStart, p);
    const nameMatch = block.match(/name\s*=\s*"((?:\\.|[^"\\])*)"/);
    const textIdx = block.search(/text\s*=\s*\{/);
    let textLines = [];
    if (textIdx >= 0) {
      let p = block.indexOf("{", textIdx);
      let d = 0;
      let q = p;
      for (; q < block.length; q++) {
        if (block[q] === "{") d++;
        else if (block[q] === "}") {
          d--;
          if (d === 0) {
            q++;
            break;
          }
        }
      }
      const textBody = block.slice(p + 1, q - 1);
      textLines = [...textBody.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((x) =>
        x[1].replace(/\\"/g, '"')
      );
    }
    const unlockIdx = block.search(/unlock\s*=\s*\{/);
    let unlockLines = [];
    if (unlockIdx >= 0) {
      let p = block.indexOf("{", unlockIdx);
      let d = 0;
      let q = p;
      for (; q < block.length; q++) {
        if (block[q] === "{") d++;
        else if (block[q] === "}") {
          d--;
          if (d === 0) {
            q++;
            break;
          }
        }
      }
      const unlockBody = block.slice(p + 1, q - 1);
      unlockLines = [...unlockBody.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((x) =>
        x[1].replace(/\\"/g, '"')
      );
    }
    entries[key] = {
      name: nameMatch ? nameMatch[1].replace(/\\"/g, '"') : key,
      effect: cleanText(textLines),
      unlock: cleanText(unlockLines),
    };
  }
  return entries;
}

function parseMiscMap(lua, key) {
  const re = new RegExp(`${key}\\s*=\\s*\\{`);
  const start = lua.search(re);
  if (start < 0) return {};
  let i = lua.indexOf("{", start) + 1;
  let depth = 1;
  let end = i;
  while (end < lua.length && depth > 0) {
    const ch = lua[end++];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
  }
  const body = lua.slice(i, end - 1);
  const map = {};
  const pairRe = /(?:\[([^\]]+)\]|([A-Za-z0-9_]+))\s*=\s*"((?:\\.|[^"\\])*)"/g;
  let m;
  while ((m = pairRe.exec(body))) {
    const k = (m[1] || m[2]).replace(/^["']|["']$/g, "");
    map[k] = m[3].replace(/\\"/g, '"');
  }
  return map;
}

function parseCenters(gameLua) {
  const start = gameLua.indexOf("self.P_CENTERS = {");
  if (start < 0) throw new Error("P_CENTERS not found");
  let i = gameLua.indexOf("{", start) + 1;
  let depth = 1;
  let end = i;
  while (end < gameLua.length && depth > 0) {
    const ch = gameLua[end++];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
  }
  const body = gameLua.slice(i, end - 1);
  const items = [];
  const keyRe = /\n\s*([A-Za-z0-9_]+)\s*=\s*\{/g;
  let m;
  while ((m = keyRe.exec(body))) {
    const id = m[1];
    const entryStart = m.index + m[0].length - 1;
    let d = 0;
    let p = entryStart;
    for (; p < body.length; p++) {
      if (body[p] === "{") d++;
      else if (body[p] === "}") {
        d--;
        if (d === 0) {
          p++;
          break;
        }
      }
    }
    const block = body.slice(entryStart, p);
    const get = (field, cast = (v) => v) => {
      const mm = block.match(new RegExp(`${field}\\s*=\\s*([^,}\\n]+)`));
      if (!mm) return undefined;
      let raw = mm[1].trim();
      if (raw.startsWith('"') || raw.startsWith("'")) {
        return cast(raw.slice(1, -1));
      }
      if (raw === "true") return true;
      if (raw === "false") return false;
      if (/^-?\d+(\.\d+)?$/.test(raw)) return cast(Number(raw));
      return cast(raw);
    };
    items.push({
      id,
      name: get("name"),
      set: get("set"),
      order: get("order", Number) ?? 999,
      cost: get("cost", Number),
      rarity: get("rarity", Number),
      unlocked: get("unlocked"),
      blueprint_compat: get("blueprint_compat"),
      perishable_compat: get("perishable_compat"),
      eternal_compat: get("eternal_compat"),
      effect: get("effect"),
      kind: get("kind"),
      dollars: get("dollars", Number),
      mult: get("mult", Number),
      omit: get("omit"),
      config: block.match(/config\s*=\s*(\{[\s\S]*?\})(?=\s*[,}])/)?.[1],
    });
  }
  return items;
}

function parseBlinds(gameLua) {
  const start = gameLua.indexOf("self.P_BLINDS = {");
  if (start < 0) return [];
  let i = gameLua.indexOf("{", start) + 1;
  let depth = 1;
  let end = i;
  while (end < gameLua.length && depth > 0) {
    const ch = gameLua[end++];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
  }
  const body = gameLua.slice(i, end - 1);
  const items = [];
  const keyRe = /\n\s*([A-Za-z0-9_]+)\s*=\s*\{/g;
  let m;
  while ((m = keyRe.exec(body))) {
    const id = m[1];
    const entryStart = m.index + m[0].length - 1;
    let d = 0;
    let p = entryStart;
    for (; p < body.length; p++) {
      if (body[p] === "{") d++;
      else if (body[p] === "}") {
        d--;
        if (d === 0) {
          p++;
          break;
        }
      }
    }
    const block = body.slice(entryStart, p);
    const name = block.match(/name\s*=\s*'((?:\\.|[^'\\])*)'|name\s*=\s*"((?:\\.|[^"\\])*)"/);
    const order = Number(block.match(/order\s*=\s*(\d+)/)?.[1] ?? 999);
    const dollars = Number(block.match(/dollars\s*=\s*(\d+)/)?.[1] ?? 0);
    const mult = Number(block.match(/mult\s*=\s*([\d.]+)/)?.[1] ?? 1);
    const boss = /boss\s*=/.test(block);
    const showdown = /showdown\s*=\s*true/.test(block);
    items.push({
      id,
      nameEn: (name?.[1] || name?.[2] || id).replace(/\\'/g, "'"),
      order,
      dollars,
      mult,
      boss,
      showdown,
    });
  }
  return items;
}

function parseTags(gameLua) {
  const start = gameLua.indexOf("self.P_TAGS = {");
  if (start < 0) return [];
  let i = gameLua.indexOf("{", start) + 1;
  let depth = 1;
  let end = i;
  while (end < gameLua.length && depth > 0) {
    const ch = gameLua[end++];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
  }
  const body = gameLua.slice(i, end - 1);
  const items = [];
  const keyRe = /\n\s*([A-Za-z0-9_]+)\s*=\s*\{/g;
  let m;
  while ((m = keyRe.exec(body))) {
    const id = m[1];
    const entryStart = m.index + m[0].length - 1;
    let d = 0;
    let p = entryStart;
    for (; p < body.length; p++) {
      if (body[p] === "{") d++;
      else if (body[p] === "}") {
        d--;
        if (d === 0) {
          p++;
          break;
        }
      }
    }
    const block = body.slice(entryStart, p);
    const name = block.match(/name\s*=\s*'((?:\\.|[^'\\])*)'|name\s*=\s*"((?:\\.|[^"\\])*)"/);
    const order = Number(block.match(/order\s*=\s*(\d+)/)?.[1] ?? 999);
    const configMatch = block.match(/config\s*=\s*(\{[\s\S]*?\})(?=\s*,\s*(?:pos|requires|min_ante|discovered|name|set|order)\s*=|\s*\},?\s*$)/);
    // Fallback: grab from config = to matching brace
    let config = "";
    const cfgIdx = block.search(/config\s*=\s*\{/);
    if (cfgIdx >= 0) {
      let p2 = block.indexOf("{", cfgIdx);
      let d2 = 0;
      let q2 = p2;
      for (; q2 < block.length; q2++) {
        if (block[q2] === "{") d2++;
        else if (block[q2] === "}") {
          d2--;
          if (d2 === 0) {
            q2++;
            break;
          }
        }
      }
      config = block.slice(p2, q2);
    } else if (configMatch) {
      config = configMatch[1];
    }
    items.push({
      id,
      nameEn: (name?.[1] || name?.[2] || id).replace(/\\'/g, "'"),
      order,
      config,
    });
  }
  return items;
}

function locLookup(zhEntries, enEntries, id) {
  const zh = zhEntries[id] || {};
  const en = enEntries[id] || {};
  return {
    nameZh: zh.name || en.name || id,
    nameEn: en.name || zh.name || id,
    effectZh: zh.effect || en.effect || "",
    effectEn: en.effect || zh.effect || "",
    unlockZh: zh.unlock || (zh.name ? "初始可用" : ""),
    unlockEn: en.unlock || "",
  };
}

function baseCard(id, nameEn, loc, extra = {}) {
  const sell =
    typeof extra.cost === "number" ? Math.max(1, Math.floor(extra.cost / 2)) : undefined;
  return {
    id,
    slug: extra.slug || slugify(nameEn),
    nameZh: polishZhText(loc.nameZh),
    nameEn,
    effectZh: loc.effectZh,
    effectEn: loc.effectEn,
    unlockZh: loc.unlockZh || (extra.unlocked === false ? loc.unlockZh || "需解锁" : "初始可用"),
    image: `${nameEn}.png`,
    ...extra,
    ...(sell != null ? { sell } : {}),
  };
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(name, data) {
  ensureDir(outDir);
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(data, null, 2), "utf8");
  console.log(`Wrote ${name}: ${Array.isArray(data) ? data.length : Object.keys(data).length}`);
}

const zh = read("localization-zh_CN.lua");
const en = read("localization-en-us.lua");
const game = read("game-items.lua");

const zhJoker = parseLocalizationEntries(zh, "Joker");
const enJoker = parseLocalizationEntries(en, "Joker");
const zhTarot = parseLocalizationEntries(zh, "Tarot");
const enTarot = parseLocalizationEntries(en, "Tarot");
const zhPlanet = parseLocalizationEntries(zh, "Planet");
const enPlanet = parseLocalizationEntries(en, "Planet");
const zhSpectral = parseLocalizationEntries(zh, "Spectral");
const enSpectral = parseLocalizationEntries(en, "Spectral");
const zhVoucher = parseLocalizationEntries(zh, "Voucher");
const enVoucher = parseLocalizationEntries(en, "Voucher");
const zhBack = parseLocalizationEntries(zh, "Back");
const enBack = parseLocalizationEntries(en, "Back");
const zhBlind = parseLocalizationEntries(zh, "Blind");
const enBlind = parseLocalizationEntries(en, "Blind");
const zhTag = parseLocalizationEntries(zh, "Tag");
const enTag = parseLocalizationEntries(en, "Tag");
const zhEdition = parseLocalizationEntries(zh, "Edition");
const enEdition = parseLocalizationEntries(en, "Edition");
const zhEnhanced = parseLocalizationEntries(zh, "Enhanced");
const enEnhanced = parseLocalizationEntries(en, "Enhanced");
const zhOther = parseLocalizationEntries(zh, "Other");
const enOther = parseLocalizationEntries(en, "Other");
const zhBooster =
  parseLocalizationEntries(zh, "Other") &&
  Object.fromEntries(
    Object.entries({ ...zhOther }).filter(([k]) => k.startsWith("p_"))
  );

// Booster pack names often live under Other as p_* keys or under a Booster section
const zhBoosterSec = parseLocalizationEntries(zh, "Booster");
const enBoosterSec = parseLocalizationEntries(en, "Booster");

const pokerHandsZh = parseMiscMap(zh, "poker_hands");
const pokerHandsEn = parseMiscMap(en, "poker_hands");
const pokerDescZh = (() => {
  // poker_hand_descriptions is nested arrays
  const start = zh.search(/poker_hand_descriptions\s*=\s*\{/);
  if (start < 0) return {};
  let i = zh.indexOf("{", start) + 1;
  let depth = 1;
  let end = i;
  while (end < zh.length && depth > 0) {
    const ch = zh[end++];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
  }
  const body = zh.slice(i, end - 1);
  const map = {};
  const keyRe = /(?:\[([^\]]+)\]|([A-Za-z0-9_]+))\s*=\s*\{/g;
  let m;
  while ((m = keyRe.exec(body))) {
    const key = (m[1] || m[2]).replace(/^["']|["']$/g, "");
    const entryStart = m.index + m[0].length - 1;
    let d = 0;
    let p = entryStart;
    for (; p < body.length; p++) {
      if (body[p] === "{") d++;
      else if (body[p] === "}") {
        d--;
        if (d === 0) {
          p++;
          break;
        }
      }
    }
    const block = body.slice(entryStart, p);
    const lines = [...block.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((x) => x[1]);
    map[key] = cleanText(lines);
  }
  return map;
})();

const centers = parseCenters(game);
const blinds = parseBlinds(game);
const tags = parseTags(game);

function withFilledEffects(loc, configStr, id) {
  return {
    ...loc,
    effectZh: fillFromConfig(loc.effectZh, configStr, id, { zh: true }),
    effectEn: fillFromConfig(loc.effectEn, configStr, id),
    unlockZh: fillFromConfig(loc.unlockZh, configStr, id, { zh: true }),
  };
}

const handUpgrades = parseHandUpgrades(game);

const ENHANCEMENT_ZH = {
  m_bonus: "计分时+30筹码",
  m_mult: "计分时+4倍率",
  m_wild: "可当作任意花色",
  m_glass: "计分时X2倍率，有1/4几率摧毁此牌",
  m_steel: "这张牌留在手牌中时，给予X1.5倍率",
  m_stone: "计分时+50筹码，没有点数和花色",
  m_gold: "若回合结束时仍留在手牌中，获得$3",
  m_lucky: "计分时有1/5几率+20倍率，有1/15几率获得$20",
};

const EFFECT_FALLBACKS = {
  j_misprint: {
    effectZh: "随机给予+0~23倍率",
    effectEn: "Adds a random Mult between 0 and 23",
  },
  bl_small: {
    effectZh: "无特殊效果，可跳过以获得标签",
    effectEn: "No special effects — can be skipped for a Tag",
  },
  bl_big: {
    effectZh: "无特殊效果，可跳过以获得标签",
    effectEn: "No special effects — can be skipped for a Tag",
  },
};

const jokers = centers
  .filter((c) => c.set === "Joker")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    let loc = withFilledEffects(locLookup(zhJoker, enJoker, c.id), c.config, c.id);
    if (!loc.effectZh && EFFECT_FALLBACKS[c.id]) {
      loc = { ...loc, ...EFFECT_FALLBACKS[c.id] };
    }
    const rarity = RARITY[c.rarity] || "common";
    return baseCard(c.id, c.name || loc.nameEn, loc, {
      category: "jokers",
      rarity,
      rarityZh: RARITY_ZH[rarity],
      cost: c.cost ?? 0,
      type: c.effect || "Effect",
      unlocked: c.unlocked !== false,
      unlockZh:
        loc.unlockZh ||
        (c.unlocked === false ? "需达成解锁条件" : "初始可用"),
      compat: {
        blueprint: !!c.blueprint_compat,
        perishable: c.perishable_compat !== false,
        eternal: c.eternal_compat !== false,
      },
      order: c.order,
    });
  });

const tarots = centers
  .filter((c) => c.set === "Tarot")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    const loc = withFilledEffects(locLookup(zhTarot, enTarot, c.id), c.config, c.id);
    return baseCard(c.id, c.name || loc.nameEn, loc, {
      category: "tarots",
      cost: c.cost ?? 3,
      order: c.order,
    });
  });

const planets = centers
  .filter((c) => c.set === "Planet")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    const loc = locLookup(zhPlanet, enPlanet, c.id);
    const handType = c.config?.match(/hand_type\s*=\s*['"]([^'"]+)['"]/)?.[1];
    const handZh = toZhTerm(handType) || handType || "牌型";
    const up = (handType && handUpgrades[handType]) || { l_mult: 0, l_chips: 0 };
    const effectZh = fillPlaceholders(
      loc.effectZh,
      ["1", handZh, up.l_mult, up.l_chips],
      { zh: true }
    );
    // Prefer a clean one-liner if placeholders still messy
    const cleanPlanet = `升级【${handZh}】：+${up.l_mult}倍率，+${up.l_chips}筹码`;
    return baseCard(
      c.id,
      c.name || loc.nameEn,
      {
        ...loc,
        effectZh: cleanPlanet,
        effectEn: `Upgrade ${handType}: +${up.l_mult} Mult, +${up.l_chips} Chips`,
      },
      {
        category: "planets",
        cost: c.cost ?? 3,
        order: c.order,
      }
    );
  });

const spectrals = centers
  .filter((c) => c.set === "Spectral")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    const loc = withFilledEffects(locLookup(zhSpectral, enSpectral, c.id), c.config, c.id);
    return baseCard(c.id, c.name || loc.nameEn, loc, {
      category: "spectrals",
      cost: c.cost ?? 4,
      order: c.order,
    });
  });

const vouchers = centers
  .filter((c) => c.set === "Voucher")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    const loc = withFilledEffects(locLookup(zhVoucher, enVoucher, c.id), c.config, c.id);
    return baseCard(c.id, c.name || loc.nameEn, loc, {
      category: "vouchers",
      cost: c.cost ?? 10,
      unlocked: c.unlocked !== false,
      unlockZh:
        loc.unlockZh ||
        (c.unlocked === false ? "需达成解锁条件" : "初始可用"),
      order: c.order,
    });
  });

const decks = centers
  .filter((c) => c.set === "Back" && !c.omit && c.id !== "b_challenge")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    const loc = withFilledEffects(locLookup(zhBack, enBack, c.id), c.config, c.id);
    return baseCard(c.id, c.name || loc.nameEn, loc, {
      category: "decks",
      unlocked: c.unlocked !== false,
      unlockZh:
        loc.unlockZh ||
        (c.unlocked === false ? "需达成解锁条件" : "初始可用"),
      order: c.order,
      cost: undefined,
      sell: undefined,
      image: `${c.name || loc.nameEn}.png`,
    });
  });

const enhancements = centers
  .filter((c) => c.set === "Enhanced")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    let loc = withFilledEffects(locLookup(zhEnhanced, enEnhanced, c.id), c.config, c.id);
    if (ENHANCEMENT_ZH[c.id]) {
      loc = { ...loc, effectZh: ENHANCEMENT_ZH[c.id] };
    } else if (!loc.effectZh || /[A-Za-z]{3,}/.test(loc.effectZh) || /\/几率|几率\+|获得\$\s*$/.test(loc.effectZh)) {
      loc = {
        ...loc,
        effectZh: polishZhText(loc.effectZh) || loc.nameZh,
      };
    }
    return baseCard(c.id, c.name || loc.nameEn, loc, {
      category: "enhancements",
      type: "enhancement",
      order: c.order,
      cost: undefined,
      sell: undefined,
    });
  });

const editions = centers
  .filter((c) => c.set === "Edition")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    const loc = withFilledEffects(locLookup(zhEdition, enEdition, c.id), c.config, c.id);
    return baseCard(c.id, c.name || loc.nameEn, loc, {
      category: "editions",
      type: "edition",
      order: c.order,
      cost: undefined,
      sell: undefined,
    });
  });

const boosters = centers
  .filter((c) => c.set === "Booster")
  .sort((a, b) => a.order - b.order)
  .map((c) => {
    const loc =
      locLookup(zhBoosterSec, enBoosterSec, c.id).nameZh !== c.id
        ? locLookup(zhBoosterSec, enBoosterSec, c.id)
        : locLookup(zhOther, enOther, c.kind?.toLowerCase() + "_pack" || c.id);
    // Prefer kind-based localization
    const kindKey = {
      Arcana: "p_arcana_normal",
      Celestial: "p_celestial_normal",
      Spectral: "p_spectral_normal",
      Standard: "p_standard_normal",
      Buffoon: "p_buffoon_normal",
    }[c.kind];
    const packLoc = kindKey
      ? locLookup(
          { ...zhOther, ...zhBoosterSec },
          { ...enOther, ...enBoosterSec },
          kindKey
        )
      : loc;
    const nameEn = c.name || packLoc.nameEn;
    const nameZh =
      packLoc.nameZh && packLoc.nameZh !== kindKey
        ? packLoc.nameZh.includes("补充包") || packLoc.nameZh.includes("礼包")
          ? nameEn.includes("Jumbo")
            ? packLoc.nameZh.replace("补充包", "特大补充包").replace("礼包", "特大礼包")
            : nameEn.includes("Mega")
              ? packLoc.nameZh.replace("补充包", "超级补充包").replace("礼包", "超级礼包")
              : packLoc.nameZh
          : packLoc.nameZh
        : nameEn;
    // Better: use explicit CN names for pack kinds
    const kindZh = {
      Arcana: "奥秘",
      Celestial: "天体",
      Spectral: "幻灵",
      Standard: "标准",
      Buffoon: "小丑",
    }[c.kind] || c.kind;
    const sizeZh = nameEn.includes("Mega")
      ? "超级"
      : nameEn.includes("Jumbo")
        ? "特大"
        : "";
    const displayZh = `${sizeZh}${kindZh}补充包`;
    const choose = c.config?.match(/choose\s*=\s*(\d+)/)?.[1] || "1";
    const extra = c.config?.match(/extra\s*=\s*(\d+)/)?.[1] || "?";
    const filledZh = fillFromConfig(packLoc.effectZh, c.config, c.id, { zh: true });
    const effectZh =
      filledZh && !/#\d+#/.test(filledZh)
        ? filledZh
        : `从最多${extra}张中选择${choose}张`;
    return baseCard(c.id, nameEn, {
      nameZh: displayZh,
      nameEn,
      effectZh,
      effectEn: fillFromConfig(packLoc.effectEn, c.config, c.id) || "",
      unlockZh: "商店或盲注奖励出现",
    }, {
      category: "boosters",
      cost: c.cost ?? 4,
      kind: c.kind,
      order: c.order,
      slug: `${slugify(nameEn)}-${c.order}`,
      image: `${nameEn}.png`,
    });
  });

const blindCards = blinds
  .sort((a, b) => a.order - b.order)
  .map((b) => {
    let loc = withFilledEffects(locLookup(zhBlind, enBlind, b.id), "", b.id);
    if (!loc.effectZh && EFFECT_FALLBACKS[b.id]) {
      loc = { ...loc, ...EFFECT_FALLBACKS[b.id] };
    }
    loc = {
      ...loc,
      effectZh: polishZhText(loc.effectZh),
    };
    const type = b.showdown ? "showdown" : b.boss ? "boss" : "standard";
    const typeZh =
      type === "showdown" ? "决战首领" : type === "boss" ? "首领盲注" : "普通盲注";
    return baseCard(b.id, b.nameEn, loc, {
      category: "blinds",
      type,
      typeZh,
      reward: b.dollars,
      scoreMult: b.mult,
      order: b.order,
      cost: undefined,
      sell: undefined,
      image: `${b.nameEn}.png`,
    });
  });

const tagCards = tags
  .sort((a, b) => a.order - b.order)
  .map((t) => {
    const loc = withFilledEffects(
      locLookup(zhTag, enTag, t.id),
      t.config || "",
      t.id
    );
    return baseCard(t.id, t.nameEn, loc, {
      category: "tags",
      order: t.order,
      cost: undefined,
      sell: undefined,
      image: `${t.nameEn}.png`,
    });
  });

const seals = ["gold_seal", "red_seal", "blue_seal", "purple_seal"].map((id, idx) => {
  const loc = locLookup(zhOther, enOther, id);
  const nameEn = {
    gold_seal: "Gold Seal",
    red_seal: "Red Seal",
    blue_seal: "Blue Seal",
    purple_seal: "Purple Seal",
  }[id];
  return baseCard(id, nameEn, loc, {
    category: "seals",
    type: "seal",
    order: idx + 1,
    cost: undefined,
    sell: undefined,
  });
});

const handOrder = [
  "High Card",
  "Pair",
  "Two Pair",
  "Three of a Kind",
  "Straight",
  "Flush",
  "Full House",
  "Four of a Kind",
  "Straight Flush",
  "Five of a Kind",
  "Flush House",
  "Flush Five",
];

const hands = handOrder.map((nameEn, idx) => {
  const nameZh = pokerHandsZh[nameEn] || nameEn;
  const effectZh = pokerDescZh[nameEn] || "";
  return {
    id: `hand_${slugify(nameEn)}`,
    slug: slugify(nameEn),
    nameZh,
    nameEn,
    effectZh,
    effectEn: "",
    unlockZh: idx < 9 ? "初始可用" : "特殊牌型",
    image: `${nameEn}.png`,
    category: "hands",
    order: idx + 1,
  };
});

writeJson("jokers.json", jokers);
writeJson("tarots.json", tarots);
writeJson("planets.json", planets);
writeJson("spectrals.json", spectrals);
writeJson("vouchers.json", vouchers);
writeJson("decks.json", decks);
writeJson("enhancements.json", enhancements);
writeJson("editions.json", editions);
writeJson("seals.json", seals);
writeJson("boosters.json", boosters);
writeJson("blinds.json", blindCards);
writeJson("tags.json", tagCards);
writeJson("hands.json", hands);

console.log("Done.");
