'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { INewsletter } from '@/shared/types/newsletter';

const remoteCovers = [
  'https://globalhealthcaremagazine.com/wp-content/uploads/2026/12/Boyd-A.-Lowry_Cover-Page.jpg',
  'https://worldhealthleadersmag.com/wp-content/uploads/2025/12/Top-Cardiologists-Shaping-the-Future-of-Heart-Health.jpg',
  'https://thumbs.dreamstime.com/b/health-medical-icons-hand-drawn-illustration-layout-magazine-35193883.jpg',
  'https://healthtechmagazine.net/sites/healthtechmagazine.net/files/mag_covers/HLTECH_Q126_C1.jpg',
  'https://alpepllc.com/wp-content/uploads/2025/07/Global-Healthcare-Magazine-Cover-July-2025-1-e1755628067776.png',
  'https://xray.ufl.edu/files/2024/08/Magazine-Cover-Dr.-Forghani.jpg',
  'https://globalhealthcaremagazine.com/wp-content/uploads/2026/12/Amina-Lasbahani_Web_Cover-Page.jpg',
];

// shown when a cover in remoteCovers fails to load
const dummyImg =
  'https://res.cloudinary.com/dboyf6lad/image/upload/v1693472682/MicrosoftTeams-image_80_wmqvsd.png';

import style from './newsletterCard.module.scss';

const {
  card,
  media,
  cover: coverFrame,
  img,
  spine,
  overlay,
  body,
  kicker,
  title,
  metaRow,
  viewBtn,
  viewIcon,
  cta,
  ctaArrow,
  featuredCard,
  featuredLabel,
  liveDot,
  desc,
  dateTag,
} = style;

const formatDate = (value?: string) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

// "December 2025" style date for the card body
const formatMonth = (value?: string) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

interface INewsletterCardProps {
  data: INewsletter;
  issue?: number;
  featured?: boolean;
}

const NewsletterCard = ({
  data,
  issue,
  featured = false,
}: INewsletterCardProps) => {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // cover by issue number -> dummy image if it fails to load
  const idx = issue ? (issue - 1) % remoteCovers.length : -1;
  const remoteCover = idx >= 0 ? remoteCovers[idx] : undefined;
  const cover = failed ? dummyImg : remoteCover || dummyImg;
  const published = formatDate(data.created_at);
  const month = formatMonth(data.created_at);

  // catches images that already failed before React attached onError
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <Link
      className={`${card} ${featured ? featuredCard : ''}`}
      href={data.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Read newsletter: ${data.title}`}
    >
      <div className={media}>
        <div className={coverFrame}>
          <Image
            ref={imgRef}
            className={img}
            src={cover}
            alt=""
            width={600}
            height={800}
            priority={featured}
            unoptimized={!failed}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            placeholder="empty"
            sizes={
              featured
                ? '(max-width: 900px) 70vw, 320px'
                : '(max-width: 600px) 100vw, (max-width: 900px) 50vw, (max-width: 1280px) 33vw, 420px'
            }
          />
          {featured && <span className={spine} aria-hidden="true" />}
          <span className={overlay} aria-hidden="true" />
          {featured && published && (
            <time className={dateTag} dateTime={data.created_at}>
              {published}
            </time>
          )}
        </div>
      </div>

      <div className={body}>
        {featured ? (
          <>
            <span className={featuredLabel}>
              <i className={liveDot} aria-hidden="true" />
              Latest Issue
            </span>
            <h3 className={title}>{data.title}</h3>
            <p className={desc}>
              Stories, milestones and community updates from Grameen Kalyan. Open
              the full issue to read it online.
            </p>
            <span className={cta}>
              Read Newsletter
              <svg
                className={ctaArrow}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </>
        ) : (
          <>
            <span className={kicker}>Newsletter</span>
            <h3 className={title}>{data.title}</h3>
            {month && (
              <time className={metaRow} dateTime={data.created_at}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
                {month}
              </time>
            )}
            <span className={viewBtn}>
              <svg
                className={viewIcon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              View Newsletter
              <svg
                className={ctaArrow}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </>
        )}
      </div>
    </Link>
  );
};

export default NewsletterCard;