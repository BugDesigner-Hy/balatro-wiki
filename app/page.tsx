import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { CATEGORY_META, NAV_CATEGORIES, getAll } from "@/data/index";

const HOME_LINKS = [
  ...NAV_CATEGORIES.map((key) => ({
    href: CATEGORY_META[key].href,
    label: CATEGORY_META[key].label,
    description: CATEGORY_META[key].description,
    count: getAll(key).length,
    accent: key === "jokers" ? "mult" : key === "planets" ? "chips" : "money",
  })),
  {
    href: "/modifiers",
    label: "增强 / 版本 / 蜡封",
    description: "游戏牌修正效果合集",
    count:
      getAll("enhancements").length +
      getAll("editions").length +
      getAll("seals").length,
    accent: "chips",
  },
  {
    href: "/guides",
    label: "通关技巧",
    description: "经济、倍率成长与 Boss 应对",
    count: 5,
    accent: "mult",
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="hero-shell relative overflow-hidden">
        <div className="deco-chip red float-chip left-[8%] top-[22%] hidden md:grid">+4</div>
        <div className="deco-chip blue float-chip-delay right-[10%] top-[28%] hidden md:grid">
          +30
        </div>
        <div className="deco-chip gold float-chip bottom-[18%] left-[18%] hidden lg:grid">$</div>

        <div className="relative mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-center px-4 py-10 sm:min-h-[78vh] sm:py-16">
          <p className="rise-in font-pixel text-[10px] text-[var(--chip-red)] sm:text-[11px]">
            BALATRO FAN WIKI
          </p>
          <h1 className="rise-in balatro-title mt-3 max-w-4xl text-4xl leading-[1.08] sm:mt-4 sm:text-6xl md:text-7xl lg:text-8xl">
            小丑牌 Wiki
          </h1>
          <p className="rise-in-delay mt-4 max-w-xl text-sm text-[var(--ink-muted)] sm:mt-5 sm:text-lg">
            像开补充包一样翻图鉴。完整卡牌数据 + 通关技巧，帮你把 Ante 打穿。
          </p>

          <div className="rise-in-delay mt-4 flex flex-wrap gap-2">
            <span className="stat-chip chips">CHIPS</span>
            <span className="stat-chip mult">MULT</span>
            <span className="stat-chip money">MONEY</span>
          </div>

          <div className="rise-in-delay mt-6 max-w-xl sm:mt-8">
            <SearchBox large />
          </div>

          <div className="rise-in-delay mt-5 flex w-full flex-col gap-3 sm:mt-6 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link href="/jokers" className="btn-game btn-mult w-full justify-center sm:w-auto">
              浏览小丑牌
            </Link>
            <Link href="/guides" className="btn-game btn-ghost w-full justify-center sm:w-auto">
              学习通关技巧
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
          <h2 className="balatro-title text-2xl sm:text-4xl">图鉴分类</h2>
          <span className="font-pixel hidden text-[10px] text-[var(--ink-muted)] sm:inline">
            PICK A PACK
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_LINKS.map((item) => (
            <Link key={item.href + item.label} href={item.href} className="pack-card p-5">
              <div className="relative z-[1] flex items-start justify-between gap-3">
                <h3 className="balatro-title-sm text-xl sm:text-2xl">{item.label}</h3>
                <span
                  className={`stat-chip ${
                    item.accent === "mult"
                      ? "mult"
                      : item.accent === "chips"
                        ? "chips"
                        : "money"
                  }`}
                >
                  {item.count}
                </span>
              </div>
              <p className="relative z-[1] mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
