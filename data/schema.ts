export type Rarity = "common" | "uncommon" | "rare" | "legendary";

export type CatalogCategory =
  | "jokers"
  | "tarots"
  | "planets"
  | "spectrals"
  | "vouchers"
  | "decks"
  | "enhancements"
  | "editions"
  | "seals"
  | "boosters"
  | "blinds"
  | "tags"
  | "hands";

export interface CatalogItem {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  effectZh: string;
  effectEn?: string;
  unlockZh?: string;
  image: string;
  category: CatalogCategory;
  rarity?: Rarity;
  rarityZh?: string;
  cost?: number;
  sell?: number;
  type?: string;
  typeZh?: string;
  unlocked?: boolean;
  order?: number;
  kind?: string;
  reward?: number;
  scoreMult?: number;
  compat?: {
    blueprint?: boolean;
    perishable?: boolean;
    eternal?: boolean;
  };
  related?: string[];
}

export const CATEGORY_META: Record<
  CatalogCategory,
  { href: string; label: string; description: string }
> = {
  jokers: {
    href: "/jokers",
    label: "小丑牌",
    description: "150 张核心小丑，构筑倍率与经济引擎",
  },
  tarots: {
    href: "/tarots",
    label: "塔罗牌",
    description: "改造牌组、增强与转换",
  },
  planets: {
    href: "/planets",
    label: "星球牌",
    description: "升级对应牌型的筹码与倍率",
  },
  spectrals: {
    href: "/spectrals",
    label: "幻灵牌",
    description: "高风险高回报的特殊消耗牌",
  },
  vouchers: {
    href: "/vouchers",
    label: "优惠券",
    description: "永久强化商店与回合规则",
  },
  decks: {
    href: "/decks",
    label: "牌组",
    description: "开局规则与解锁条件",
  },
  enhancements: {
    href: "/modifiers",
    label: "增强 / 版本 / 蜡封",
    description: "游戏牌修正效果合集",
  },
  editions: {
    href: "/modifiers",
    label: "版本",
    description: "闪箔、镭射、多彩与负片",
  },
  seals: {
    href: "/modifiers",
    label: "蜡封",
    description: "金、红、蓝、紫蜡封",
  },
  boosters: {
    href: "/boosters",
    label: "补充包",
    description: "商店中的各类补充包",
  },
  blinds: {
    href: "/blinds",
    label: "盲注",
    description: "小盲注、大盲注与 Boss 限制",
  },
  tags: {
    href: "/tags",
    label: "标签",
    description: "跳过盲注获得的奖励标签",
  },
  hands: {
    href: "/hands",
    label: "牌型",
    description: "基础与特殊牌型说明",
  },
};
