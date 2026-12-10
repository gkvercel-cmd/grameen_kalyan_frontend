'use client';

import React, { useMemo, useState } from 'react';

import { INewsletter } from '@/shared/types/newsletter';
import { NewsletterCard } from '@/shared/components/NewsletterCard';

import style from './newsletterSection.module.scss';
const {
  section,
  header,
  headerText,
  eyebrow,
  heading,
  subtitle,
  grid,
  yearGroup,
  yearHead,
  yearNo,
  yearCount,
  moreWrap,
  moreBtn,
  empty,
  emptyIcon,
  altSection,
  altHead,
  altHeading,
  altGrid,
  altCard,
  altText,
  altPeriod,
  altTitle,
  altIcon,
  altIconPdf,
  altIconWeb,
} = style;


// issues shown per page ("Load more" adds this many)
const PAGE_SIZE = 9;

const getYear = (value?: string) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : String(d.getUTCFullYear());
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// "October - December 2026" quarter label from the publish date
const getQuarter = (value?: string) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const start = Math.floor(d.getUTCMonth() / 3) * 3;
  return `${MONTHS[start]} - ${MONTHS[start + 2]} ${d.getUTCFullYear()}`;
};

// true when the link opens a .pdf file, otherwise it is an online e-paper
const isPdfLink = (link?: string) => /\.pdf(?:$|[?#])/i.test(link || '');

interface INewsletterSectionProps {
  data: INewsletter[];
}

const NewsletterSection = ({ data }: INewsletterSectionProps) => {
  const [limit, setLimit] = useState(PAGE_SIZE);

  // oldest -> newest by id, so every issue keeps a stable "Issue 01, 02..." number
  const all = useMemo(() => {
    const safe = Array.isArray(data) ? data : [];
    return [...safe]
      .sort((a, b) => a.id - b.id)
      .map((item, i) => ({ ...item, issue: i + 1 }));
  }, [data]);


  // newest issue first
  const visible = useMemo(() => [...all].reverse(), [all]);

  const shown = useMemo(() => visible.slice(0, limit), [visible, limit]);

  // group by publish year, like a magazine archive
  const groups = useMemo(() => {
    const map = new Map<string, typeof shown>();
    shown.forEach((item) => {
      const key = getYear(item.created_at) || 'Earlier';
      map.set(key, [...(map.get(key) || []), item]);
    });
    return Array.from(map, ([label, items]) => ({ label, items }));
  }, [shown]);

  return (
    <section className={section} aria-labelledby="newsletter-heading">
      <div className={header}>
        <div className={headerText}>
          <span className={eyebrow}>Publication</span>
          <h2 id="newsletter-heading" className={heading}>
            Browse Our <em>Newsletters</em>
          </h2>
          <p className={subtitle}>
            Stories, milestones and updates from Grameen Kalyan. Open any issue
            to read it online.
          </p>
        </div>
      </div>

      {groups.map((group) => (
        <div key={group.label} className={yearGroup}>
          {groups.length > 1 && (
            <div className={yearHead}>
              <span className={yearNo}>{group.label}</span>
              <span className={yearCount}>
                {group.items.length}{' '}
                {group.items.length === 1 ? 'issue' : 'issues'}
              </span>
            </div>
          )}
          <ul className={grid}>
            {group.items.map((item, index) => (
              <li
                key={item.id}
                style={{ '--i': Math.min(index, 8) } as React.CSSProperties}
              >
                <NewsletterCard data={item} issue={item.issue} />
              </li>
            ))}
          </ul>
        </div>
      ))}

      {visible.length > shown.length && (
        <div className={moreWrap}>
          <button
            type="button"
            className={moreBtn}
            onClick={() => setLimit((n) => n + PAGE_SIZE)}
          >
            Load more issues
            <small>{visible.length - shown.length} left</small>
          </button>
        </div>
      )}

      {/* ===== Option B: compact newsletter list (client preview) ===== */}
      {visible.length > 0 && (
        <div
          className={altSection}
          role="region"
          aria-labelledby="newsletter-list-heading"
        >
          <div className={altHead}>
            <span className={eyebrow}>Archive</span>
            <h3 id="newsletter-list-heading" className={altHeading}>
              All Newsletter <em>Issues</em>
            </h3>
          </div>
          <ul className={altGrid}>
            {visible.map((item, index) => {
              const period = getQuarter(item.created_at);
              const pdf = isPdfLink(item.link);
              return (
                <li
                  key={`list-${item.id}`}
                  style={{ '--i': Math.min(index, 8) } as React.CSSProperties}
                >
                  <a
                    className={altCard}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Read newsletter (${pdf ? 'PDF' : 'online'}): ${item.title}`}
                  >
                    <span
                      className={`${altIcon} ${pdf ? altIconPdf : altIconWeb}`}
                      aria-hidden="true"
                    >
                      {pdf ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                          <path d="M14 3v5h5" />
                          <path d="M9 13h6M9 17h4" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="9" />
                          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                        </svg>
                      )}
                    </span>
                    <span className={altText}>
                      {period && <span className={altPeriod}>{period}</span>}
                      <span className={altTitle}>{item.title}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {visible.length === 0 && (
        <div className={empty} role="status">
          <span className={emptyIcon} aria-hidden="true">
            &#9993;
          </span>
          <h3>Newsletters coming soon</h3>
          <p>Our next issue is on its way. Please check back shortly.</p>
        </div>
      )}
    </section>
  );
};

export default NewsletterSection;