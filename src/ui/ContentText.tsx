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

/** A real link, or a clearly disabled placeholder when no URL has been configured. */
export function ContentLink({ link, className = '' }: { link: LinkItem; className?: string }) {
  if (!link.href) {
    return (
      <span className={`link-disabled ${className}`} aria-disabled="true" title={HINT}>
        {link.label} <small>(coming soon)</small>
      </span>
    );
  }
  const external = /^https?:/.test(link.href);
  return (
    <a className={className} href={link.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {link.label}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
