export function GuideArticle({
  title,
  description,
  html,
}: {
  title: string;
  description: string;
  html: string;
}) {
  return (
    <article className="rise-in mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl text-[var(--chip-gold)]">{title}</h1>
      {description && <p className="mt-3 text-[var(--ink-muted)]">{description}</p>}
      <div
        className="guide-prose panel mt-8 rounded-2xl p-6 sm:p-8"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  );
}
