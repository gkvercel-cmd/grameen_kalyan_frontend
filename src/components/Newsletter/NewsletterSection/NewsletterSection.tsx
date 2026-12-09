'use client';

import React, { useEffect, useMemo, useState } from 'react';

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
  yearBar,
  yearChip,
  yearChipActive,
  count,
  grid,
  yearGroup,
  yearHead,
  yearNo,
  yearCount,
  moreWrap,
  moreBtn,
  empty,
  emptyIcon,
  emptyBtn,
} = style;

// search & sort bar shows only when there are enough issues to need it
const SHOW_TOOLS_FROM = 4;

// issues shown per page ("Load more" adds this many)
const PAGE_SIZE = 8;

const getYear = (value?: string) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : String(d.getUTCFullYear());
};

type SortOrder = 'newest' | 'oldest';

interface INewsletterSectionProps {
  data: INewsletter[];
}

const NewsletterSection = ({ data }: INewsletterSectionProps) => {
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<SortOrder>('newest');
  const [year, setYear] = useState('all');
  const [limit, setLimit] = useState(PAGE_SIZE);

  // oldest -> newest by id, so every issue keeps a stable "Issue 01, 02..." number
  const all = useMemo(() => {
    const safe = Array.isArray(data) ? data : [];
    return [...safe]
      .sort((a, b) => a.id - b.id)
      .map((item, i) => ({ ...item, issue: i + 1 }));
  }, [data]);

  const isSearching = query.trim() !== '' || year !== 'all';

  const years = useMemo(
    () =>
      Array.from(
        new Set(all.map((item) => getYear(item.created_at)).filter(Boolean))
      ).sort((a, b) => Number(b) - Number(a)),
    [all]
  );

  // newest issue gets the big "Latest Issue" card (hidden while searching)
  const featured = !isSearching && all.length > 0 ? all[all.length - 1] : null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = isSearching ? all : all.slice(0, -1);
    const pool = base.filter(
      (item) =>
        (!q || item.title?.toLowerCase().includes(q)) &&
        (year === 'all' || getYear(item.created_at) === year)
    );
    return order === 'newest' ? [...pool].reverse() : pool;
  }, [all, query, order, year, isSearching]);

  const poolSize = isSearching ? all.length : Math.max(all.length - 1, 0);

  const showTools = all.length >= SHOW_TOOLS_FROM;

  // back to the first page whenever search / sort / year changes
  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [query, order, year]);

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

      {showTools && years.length > 1 && (
        <div
          className={yearBar}
          role="group"
          aria-label="Filter newsletters by year"
        >
          {['all', ...years].map((y) => (
            <button
              key={y}
              type="button"
              className={`${yearChip} ${year === y ? yearChipActive : ''}`}
              onClick={() => setYear(y)}
              aria-pressed={year === y}
            >
              {y === 'all' ? 'All years' : y}
            </button>
          ))}
        </div>
      )}

      {showTools && (
        <p className={count} aria-live="polite">
          Showing <strong>{shown.length}</strong> of {poolSize} issues
        </p>
      )}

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
          {(query || year !== 'all') && (
            <button
              type="button"
              className={emptyBtn}
              onClick={() => {
                setQuery('');
                setYear('all');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default NewsletterSection;