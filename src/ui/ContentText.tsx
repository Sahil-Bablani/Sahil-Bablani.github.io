import { isPlaceholder, PLACEHOLDER_PREFIX, type LinkItem } from '../content/content';

const HINT = 'Placeholder: edit src/content/content.ts';

/** Renders config text; placeholders get a visible dashed "TODO" treatment. */
export function Text({ value, as: Tag = 'span' }: { value: string; as?: 'span' | 'p' | 'strong' }) {
  if (isPlaceholder(value)) {
    const hint = value.slice(PLACEHOLDER_PREFIX.length).trim();
    return (
      <Tag className="placeholder" title={HINT}>
        <span className="placeholder-tag">TODO</span> {hint || 'Content coming soon'}
      </Tag>
    );
  }
  return <Tag>{value}</Tag>;
}

/** Whether a link is configured and should be shown. */
export const hasLink = (link: LinkItem | null | undefined): link is LinkItem & { href: string } => !!link?.href;

/** A real link. Links without a URL render nothing, so there are never dead buttons. */
export function ContentLink({ link, className = '', label }: { link: LinkItem | null | undefined; className?: string; label?: string }) {
  if (!hasLink(link)) return null;
  const external = /^https?:/.test(link.href);
  return (
    <a className={className} href={link.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {label ?? link.label}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
