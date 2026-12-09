'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { INewsletter } from '@/shared/types/newsletter';
const dummyImg =
  'https://res.cloudinary.com/dboyf6lad/image/upload/v1693472682/MicrosoftTeams-image_80_wmqvsd.png';

import style from './newsletterCard.module.scss';

const {
  card,
  media,
  img,
  overlay,
  badge,
  issueTag,
  body,
  title,
  cta,
  ctaArrow,
  featuredCard,
  featuredLabel,
  liveDot,
  meta,
  desc,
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
  const cover = data.image?.startsWith('http') ? data.image : dummyImg;
  const issueLabel = issue ? `Issue ${String(issue).padStart(2, '0')}` : '';
  const published = formatDate(data.created_at);

  return (
    <Link
      className={`${card} ${featured ? featuredCard : ''}`}
      href={data.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Read newsletter: ${data.title}`}
    >
      <div className={media}>
        <Image
          className={img}
          src={cover}
          alt=""
          width={featured ? 1200 : 800}
          height={featured ? 800 : 550}
          sizes={
            featured
              ? '(max-width: 900px) 100vw, 55vw'
              : '(max-width: 560px) 100vw, (max-width: 900px) 50vw, (max-width: 1280px) 33vw, 25vw'
          }
        />
        <span className={overlay} aria-hidden="true" />
        <span className={badge}>Newsletter</span>
        {issueLabel && <span className={issueTag}>{issueLabel}</span>}
      </div>

      <div className={body}>
        {featured && (
          <span className={featuredLabel}>
            <i className={liveDot} aria-hidden="true" />
            Latest Issue
          </span>
        )}
        <h3 className={title}>{data.title}</h3>
        {featured && (
          <p className={desc}>
            Stories, milestones and community updates from Grameen Kalyan. Open
            the full issue to read it online.
          </p>
        )}
        {published && <span className={meta}>{published}</span>}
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
      </div>
    </Link>
  );
};

export default NewsletterCard;