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
  stat,
  statNumber,
  statLabel,
  featuredWrap,
  archiveTitle,
  toolbar,
  searchBox,
  searchIcon,
  searchInput,
  clearBtn,
  sortGroup,
  sortBtn,
  sortBtnActive,
  count,
  grid,
  empty,
  emptyIcon,
  emptyBtn,
} = style;

// search & sort bar shows only when there are enough issues to need it
const SHOW_TOOLS_FROM = 4;

type SortOrder = 'newest' | 'oldest';

interface INewsletterSectionProps {
  data: INewsletter[];
}

const NewsletterSection = ({ data }: INewsletterSectionProps) => {
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<SortOrder>('newest');

  // oldest -> newest by id, so every issue keeps a stable "Issue 01, 02..." number
  const all = useMemo(() => {
    const safe = Array.isArray(data) ? data : [];
    return [...safe]
      .sort((a, b) => a.id - b.id)
      .map((item, i) => ({ ...item, issue: i + 1 }));
  }, [data]);

  const isSearching = query.trim() !== '';

  // newest issue gets the big "Latest Issue" card (hidden while searching)
  const featured = !isSearching && all.length > 0 ? all[all.length - 1] : null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q
      ? all.filter((item) => item.title?.toLowerCase().includes(q))
      : all.slice(0, -1);
    return order === 'newest' ? [...pool].reverse() : pool;
  }, [all, query, order]);

  const poolSize = isSearching ? all.length : Math.max(all.length - 1, 0);

  const showTools = all.length >= SHOW_TOOLS_FROM;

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

        {all.length > 0 && (
          <div className={stat}>
            <span className={statNumber}>{String(all.length).padStart(2, '0')}</span>
            <span className={statLabel}>
              {all.length === 1 ? 'Issue' : 'Issues'} published
            </span>
          </div>
        )}
      </div>

      {featured && (
        <div className={featuredWrap}>
          <NewsletterCard data={featured} issue={featured.issue} featured />
        </div>
      )}

      {featured && visible.length > 0 && (
        <h3 className={archiveTitle}>Previous Issues</h3>
      )}

      {showTools && (
        <div className={toolbar}>
          <div className={searchBox}>
            <svg
              className={searchIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              className={searchInput}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search newsletters..."
              aria-label="Search newsletters"
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                className={clearBtn}
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                &times;
              </button>
            )}
          </div>

          <div className={sortGroup} role="group" aria-label="Sort newsletters">
            {(['newest', 'oldest'] as SortOrder[]).map((o) => (
              <button
                key={o}
                type="button"
                className={`${sortBtn} ${order === o ? sortBtnActive : ''}`}
                onClick={() => setOrder(o)}
                aria-pressed={order === o}
              >
                {o === 'newest' ? 'Newest' : 'Oldest'}
              </button>
            ))}
          </div>
        </div>
      )}

      {showTools && (
        <p className={count} aria-live="polite">
          Showing <strong>{visible.length}</strong> of {poolSize} issues
        </p>
      )}

      {visible.length > 0 && (
        <ul className={grid}>
          {visible.map((item, index) => (
            <li
              key={item.id}
              style={{ '--i': Math.min(index, 8) } as React.CSSProperties}
            >
              <NewsletterCard data={item} issue={item.issue} />
            </li>
          ))}
        </ul>
      )}

      {!featured && visible.length === 0 && (
        <div className={empty} role="status">
          <span className={emptyIcon} aria-hidden="true">
            &#9993;
          </span>
          <h3>{all.length ? 'No newsletter found' : 'Newsletters coming soon'}</h3>
          <p>
            {all.length
              ? 'Try a different word, or clear the search to see every issue.'
              : 'Our next issue is on its way. Please check back shortly.'}
          </p>
          {query && (
            <button
              type="button"
              className={emptyBtn}
              onClick={() => setQuery('')}
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default NewsletterSection;