import type { CatalogItem } from "@/data/schema";
import { RARITY_CLASS, RARITY_LABEL } from "@/lib/rarity";
import { CardImage } from "./CardImage";
import { EffectText } from "./EffectText";

export function CardDetailPanel({ item }: { item: CatalogItem }) {
  const rarityClass = item.rarity ? RARITY_CLASS[item.rarity] : "border-[var(--line)]";

  return (
    <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
      <div className={`card-art overflow-hidden rounded-2xl border ${rarityClass}`}>
        <div className="relative mx-auto aspect-[71/95] w-[min(42vw,160px)] sm:w-[min(100%,220px)]">
          <CardImage
            image={item.image}
            alt={item.nameZh}
            sizes="(max-width:768px) 42vw, 220px"
            priority
            className="object-contain p-2"
          />
        </div>
      </div>

      <div className="min-w-0">
        <h2 className="break-words font-display text-2xl text-[var(--chip-gold)] sm:text-3xl">
          {item.nameZh}
        </h2>
        <p className="mt-1 break-words text-sm text-[var(--ink-muted)]">{item.nameEn}</p>
      </div>

      <section className="min-w-0 rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.28)] p-3.5 sm:p-4">
        <h3 className="text-xs tracking-wider text-[var(--ink-muted)] uppercase">效果</h3>
        <p className="mt-2 break-words text-[14px] leading-relaxed text-[var(--ink)] sm:text-[15px]">
          <EffectText text={item.effectZh || "暂无描述"} />
        </p>
        {item.effectEn && (
          <p className="mt-2 hidden text-xs leading-relaxed text-[var(--ink-muted)] sm:block">
            <EffectText text={item.effectEn} />
          </p>
        )}
      </section>

      <dl className="grid min-w-0 grid-cols-2 gap-2">
        {item.rarity && (
          <div className={`min-w-0 rounded-xl border bg-[rgba(0,0,0,0.22)] p-3 ${rarityClass}`}>
            <dt className="text-[11px] text-[var(--ink-muted)]">稀有度</dt>
            <dd className="mt-1 break-words text-sm font-medium">
              {item.rarityZh || RARITY_LABEL[item.rarity]}
            </dd>
          </div>
        )}
        {typeof item.cost === "number" && (
          <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.22)] p-3">
            <dt className="text-[11px] text-[var(--ink-muted)]">买入</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--chip-gold)]">${item.cost}</dd>
          </div>
        )}
        {typeof item.sell === "number" && (
          <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.22)] p-3">
            <dt className="text-[11px] text-[var(--ink-muted)]">卖出</dt>
            <dd className="mt-1 text-sm font-medium">${item.sell}</dd>
          </div>
        )}
        {(item.type || item.typeZh || item.kind) && (
          <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.22)] p-3">
            <dt className="text-[11px] text-[var(--ink-muted)]">类型</dt>
            <dd className="mt-1 break-words text-sm font-medium">
              {item.typeZh || item.kind || item.type}
            </dd>
          </div>
        )}
        {typeof item.reward === "number" && (
          <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.22)] p-3">
            <dt className="text-[11px] text-[var(--ink-muted)]">奖励</dt>
            <dd className="mt-1 text-sm font-medium">${item.reward}</dd>
          </div>
        )}
        {typeof item.scoreMult === "number" && (
          <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.22)] p-3">
            <dt className="text-[11px] text-[var(--ink-muted)]">分数倍率</dt>
            <dd className="mt-1 text-sm font-medium">{item.scoreMult}x</dd>
          </div>
        )}
      </dl>

      {item.unlockZh && (
        <section className="rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.28)] p-4">
          <h3 className="text-xs tracking-wider text-[var(--ink-muted)] uppercase">解锁</h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">{item.unlockZh}</p>
        </section>
      )}

      {item.compat && (
        <section className="rounded-xl border border-[var(--line)] bg-[rgba(0,0,0,0.28)] p-4">
          <h3 className="text-xs tracking-wider text-[var(--ink-muted)] uppercase">兼容性</h3>
          <ul className="mt-3 space-y-1.5 text-sm text-[var(--ink-muted)]">
            <li>蓝图 / 头脑风暴：{item.compat.blueprint ? "可以" : "不行"}</li>
            <li>易腐：{item.compat.perishable ? "可以" : "不行"}</li>
            <li>永恒：{item.compat.eternal ? "可以" : "不行"}</li>
          </ul>
        </section>
      )}
    </div>
  );
}
