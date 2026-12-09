'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { INewsletter } from '@/shared/types/newsletter';

import cover01 from '@/assets/images/newsleatter/07.webp';
import cover02 from '@/assets/images/newsleatter/02.webp';
import cover03 from '@/assets/images/newsleatter/03.webp';
import cover04 from '@/assets/images/newsleatter/04.jpg';
import cover05 from '@/assets/images/newsleatter/05.webp';
import cover06 from '@/assets/images/newsleatter/06.jpg';
import cover07 from '@/assets/images/newsleatter/01.jpg';

// local book covers, Issue 01 uses the first image, Issue 02 the second...
const localCovers = [
  cover01,
  cover02,
  cover03,
  cover04,
  cover05,
  cover06,
  cover07,
];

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
  title,
  cta,
  ctaArrow,
  featuredCard,
  featuredLabel,
  liveDot,
  desc,
  brand,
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
  // local cover by issue number, falls back to the API image, then the dummy image
  const localCover = issue ? localCovers[(issue - 1) % localCovers.length] : undefined;
  const cover =
    localCover || (data.image?.startsWith('http') ? data.image : dummyImg);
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
        <div className={coverFrame}>
          <Image
            className={img}
            src={cover}
            alt=""
            width={600}
            height={800}
            priority={featured}
            placeholder={typeof cover === 'string' ? 'empty' : 'blur'}
            sizes={
              featured
                ? '(max-width: 900px) 70vw, 320px'
                : '(max-width: 560px) 40vw, (max-width: 900px) 45vw, (max-width: 1280px) 30vw, 22vw'
            }
          />
          <span className={spine} aria-hidden="true" />
          <span className={overlay} aria-hidden="true" />
          <span className={brand} aria-hidden="true">
            Grameen Kalyan
          </span>
          {published && (
            <time className={dateTag} dateTime={data.created_at}>
              {published}
            </time>
          )}
        </div>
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
        {featured && (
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
        )}
      </div>
    </Link>
  );
};

export default NewsletterCard;