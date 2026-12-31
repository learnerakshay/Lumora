import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Hash } from 'lucide-react';

type LegalSectionVariant = 'default' | 'ai' | 'security';

interface LegalSectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
  variant?: LegalSectionVariant;
}

// One numbered/anchored section within a LegalPageLayout page. `id` must match the corresponding entry in the
// page's `toc` array. `title` is always "N. Label"; the leading number is set apart rather than duplicated as a
// separate prop. The 'ai' and 'security' variants are gently boxed, not recoloured.
export function LegalSection({ id, title, children, variant = 'default' }: LegalSectionProps) {
  const { pathname } = useLocation();
  const match = title.match(/^(\d+)\.\s*(.+)$/);
  const number = match?.[1];
  const heading = match?.[2] ?? title;

  return (
    <section id={id} aria-labelledby={`${id}-heading`}>
      <div className="lp-secthead">
        {number && <span aria-hidden="true">{number}</span>}
        <h2 id={`${id}-heading`}>{heading}</h2>
        <Link to={`${pathname}#${id}`} className="lp-anchor" aria-label={`Direct link to section: ${heading}`}>
          <Hash size={15} aria-hidden="true" />
        </Link>
      </div>
      <div className={variant === 'default' ? undefined : 'lp-callout'}>{children}</div>
    </section>
  );
}
