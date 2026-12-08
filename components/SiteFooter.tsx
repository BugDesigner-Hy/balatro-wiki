export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-[3px] border-[#140e12] bg-[rgba(12,8,10,0.9)] pb-[env(safe-area-inset-bottom,0px)]">
      <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-[var(--ink-muted)] sm:py-8">
        <p className="balatro-title-sm text-xl">小丑牌 Wiki</p>
        <p className="mt-3 max-w-3xl leading-relaxed">
          非官方粉丝图鉴。数值对齐游戏词条，原画与背景纹样 © LocalThunk / Playstack，仅用于百科展示与学习。
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="stat-chip chips">CHIPS</span>
          <span className="stat-chip mult">MULT</span>
          <span className="stat-chip money">$</span>
        </div>
        <p className="mt-4">
          参考：{" "}
          <a
            className="text-[var(--chip-gold)] underline underline-offset-2"
            href="https://balatrowiki.org/"
            target="_blank"
            rel="noreferrer"
          >
            balatrowiki.org
          </a>
        </p>
      </div>
    </footer>
  );
}
