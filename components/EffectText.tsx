import { Fragment, type ReactNode } from "react";

type Token =
  | { type: "text"; value: string }
  | { type: "mult"; value: string }
  | { type: "chips"; value: string }
  | { type: "xmult"; value: string }
  | { type: "money"; value: string }
  | { type: "chance"; value: string }
  | { type: "hand"; value: string }
  | { type: "suit"; value: string; suit: SuitKey }
  | { type: "attention"; value: string }
  | { type: "inactive"; value: string };

type SuitKey = "diamonds" | "hearts" | "spades" | "clubs";

const SUIT_META: Record<SuitKey, { symbol: string; className: string }> = {
  diamonds: { symbol: "♦", className: "suit-diamond" },
  hearts: { symbol: "♥", className: "suit-heart" },
  spades: { symbol: "♠", className: "suit-spade" },
  clubs: { symbol: "♣", className: "suit-club" },
};

const HANDS = [
  "皇家同花顺",
  "同花葫芦",
  "同花五条",
  "同花顺",
  "五条",
  "四条",
  "葫芦",
  "同花",
  "顺子",
  "三条",
  "两对",
  "对子",
  "高牌",
  "Royal Flush",
  "Flush Five",
  "Flush House",
  "Straight Flush",
  "Five of a Kind",
  "Four of a Kind",
  "Full House",
  "Three of a Kind",
  "Two Pair",
  "High Card",
  "Straight",
  "Flush",
  "Pair",
];

const SUITS: Array<{ re: RegExp; suit: SuitKey }> = [
  { re: /方片|方块|Diamonds?/i, suit: "diamonds" },
  { re: /红桃|Hearts?/i, suit: "hearts" },
  { re: /黑桃|Spades?/i, suit: "spades" },
  { re: /梅花|Clubs?/i, suit: "clubs" },
];

const ATTENTION = [
  "小丑牌",
  "人头牌",
  "增强卡牌",
  "增强牌",
  "玻璃牌",
  "钢铁牌",
  "幸运牌",
  "黄金牌",
  "石头牌",
  "万能牌",
  "倍率牌",
  "奖励牌",
  "塔罗牌",
  "星球牌",
  "幻灵牌",
  "补充包",
  "首领盲注",
  "小盲注",
  "大盲注",
  "盲注",
  "完整牌组",
  "牌组",
  "手牌",
  "出牌",
  "弃牌",
  "Joker",
  "Boss Blind",
  "Tarot",
  "Planet",
  "Spectral",
];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const PATTERN = new RegExp(
  [
    // inactive parentheses first
    "（当前[^）]*）",
    "\\(Currently[^)]*\\)",
    "\\(当前[^)]*\\)",
    // money
    "\\$\\d+(?:\\.\\d+)?",
    // xmult (X2倍率 / X1.5 / x2 Mult)
    "[Xx]\\d+(?:\\.\\d+)?\\s*(?:倍率|Mult)?",
    // additive / subtractive mult / chips
    "[+\\-]\\d+(?:\\.\\d+)?\\s*(?:倍率|Mult)",
    "[+\\-]\\d+(?:\\.\\d+)?\\s*(?:筹码|Chips)",
    // chances
    "\\d+(?:\\.\\d+)?\\s*/\\s*\\d+(?:\\.\\d+)?\\s*(?:的)?几率",
    "\\d+(?:\\.\\d+)?\\s+in\\s+\\d+(?:\\.\\d+)?",
    // suits
    "(?:方片|方块|红桃|黑桃|梅花|Diamonds?|Hearts?|Spades?|Clubs?)",
    // hands (long first)
    `(?:${HANDS.map(escapeRegExp).join("|")})`,
    // attention keywords
    `(?:${ATTENTION.map(escapeRegExp).join("|")})`,
  ].join("|"),
  "gi"
);

function classify(raw: string): Token {
  const value = raw;

  if (/^（当前/.test(value) || /^\((?:Currently|当前)/i.test(value)) {
    return { type: "inactive", value };
  }
  if (/^\$/.test(value)) {
    return { type: "money", value };
  }
  if (/^[Xx]\d/.test(value)) {
    return { type: "xmult", value: value.replace(/\s+/g, "") };
  }
  if (/[+\-][\d.]+\s*(?:倍率|Mult)/i.test(value)) {
    return { type: "mult", value: value.replace(/\s+/g, "") };
  }
  if (/[+\-][\d.]+\s*(?:筹码|Chips)/i.test(value)) {
    return { type: "chips", value: value.replace(/\s+/g, "") };
  }
  if (/几率|^\d+\s+in\s+\d+/i.test(value)) {
    return { type: "chance", value };
  }

  for (const { re, suit } of SUITS) {
    if (re.test(value)) {
      re.lastIndex = 0;
      return { type: "suit", value, suit };
    }
  }

  for (const hand of HANDS) {
    if (value.toLowerCase() === hand.toLowerCase()) {
      return { type: "hand", value };
    }
  }

  for (const word of ATTENTION) {
    if (value.toLowerCase() === word.toLowerCase()) {
      return { type: "attention", value };
    }
  }

  return { type: "text", value };
}

function tokenize(text: string): Token[] {
  if (!text) return [];
  const tokens: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(PATTERN)) {
    const start = match.index ?? 0;
    if (start > last) {
      tokens.push({ type: "text", value: text.slice(last, start) });
    }
    tokens.push(classify(match[0]));
    last = start + match[0].length;
  }
  if (last < text.length) {
    tokens.push({ type: "text", value: text.slice(last) });
  }
  return tokens;
}

function renderToken(token: Token, key: number): ReactNode {
  switch (token.type) {
    case "mult":
      return (
        <span key={key} className="hl-mult">
          {token.value}
        </span>
      );
    case "chips":
      return (
        <span key={key} className="hl-chips">
          {token.value}
        </span>
      );
    case "xmult":
      return (
        <span key={key} className="hl-xmult">
          {token.value}
        </span>
      );
    case "money":
      return (
        <span key={key} className="hl-money">
          {token.value}
        </span>
      );
    case "chance":
      return (
        <span key={key} className="hl-chance">
          {token.value}
        </span>
      );
    case "hand":
      return (
        <span key={key} className="hl-hand">
          {token.value}
        </span>
      );
    case "suit": {
      const meta = SUIT_META[token.suit];
      return (
        <span key={key} className={`hl-suit ${meta.className}`}>
          <span className="hl-suit-icon" aria-hidden>
            {meta.symbol}
          </span>
          {token.value}
        </span>
      );
    }
    case "attention":
      return (
        <span key={key} className="hl-attention">
          {token.value}
        </span>
      );
    case "inactive": {
      const wrapped = token.value.match(/^[（(]([\s\S]*)[）)]$/);
      const open = token.value.startsWith("（") ? "（" : "(";
      const close = token.value.endsWith("）") ? "）" : ")";
      const innerText = wrapped ? wrapped[1] : token.value;
      return (
        <span key={key} className="hl-inactive">
          {open}
          {tokenize(innerText).map((inner, i) =>
            inner.type === "inactive" || inner.type === "text" ? (
              <Fragment key={i}>{inner.value}</Fragment>
            ) : (
              renderToken(inner, i)
            )
          )}
          {close}
        </span>
      );
    }
    default:
      return <Fragment key={key}>{token.value}</Fragment>;
  }
}

export function EffectText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  if (!text) return null;
  const tokens = tokenize(text);
  return <span className={`effect-text ${className}`.trim()}>{tokens.map(renderToken)}</span>;
}
