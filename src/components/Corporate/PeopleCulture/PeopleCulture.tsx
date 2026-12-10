'use client';

import React from 'react';
import Image from 'next/image';
import { motion, MotionConfig } from 'framer-motion';

import layoutLT from '@/assets/layout/grid-top-leaf.svg';
import layoutRB from '@/assets/layout/grid-bottom-leaf.svg';

import style from './peopleCulture.module.scss';

const {
  peopleCulture,
  layoutLeft,
  layoutRight,
  img,
  container,
  header,
  heading,
  highlight,
  lead,
  grid,
  card,
  badge,
  text,
} = style;


interface IPeopleCultureContent {
  people_culture_title_one?: string | null;
  people_culture_title_two?: string | null;
  people_culture_description?: string | null;
  people_culture_point_one?: string | null;
  people_culture_point_two?: string | null;
  people_culture_point_three?: string | null;
  people_culture_point_four?: string | null;
}

interface IPeopleCultureProps {
  content?: IPeopleCultureContent;
}

const PeopleCulture = ({ content }: IPeopleCultureProps) => {
  const titleOne = content?.people_culture_title_one?.trim();
  const titleTwo = content?.people_culture_title_two?.trim();
  const lead_ = content?.people_culture_description?.trim();
  const points = [
    content?.people_culture_point_one,
    content?.people_culture_point_two,
    content?.people_culture_point_three,
    content?.people_culture_point_four,
  ]
    .map((point) => point?.trim())
    .filter((point): point is string => Boolean(point));

  const hasHeader = Boolean(titleOne || titleTwo || lead_);

  // API te kichu na thakle pura section hide
  if (!hasHeader && points.length === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
    <section className={peopleCulture}>
      <div className={layoutLeft} aria-hidden="true">
        <Image className={img} src={layoutLT} alt="" />
      </div>
      <div className={layoutRight} aria-hidden="true">
        <Image className={img} src={layoutRB} alt="" />
      </div>

      <div className={container}>
        {hasHeader && (
          <motion.header
            className={header}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            {(titleOne || titleTwo) && (
              <h2 className={heading}>
                {titleOne}
                {titleOne && titleTwo ? ' ' : ''}
                {titleTwo && <span className={highlight}>{titleTwo}</span>}
              </h2>
            )}
            {lead_ && <p className={lead}>{lead_}</p>}
          </motion.header>
        )}

        {points.length > 0 && (
          <div className={grid}>
            {points.map((point, i) => (
              <motion.article
                key={i}
                className={card}
                data-tone={i % 2 === 0 ? 'green' : 'gold'}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.5, delay: 0.1 * (i % 2) },
                }}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                viewport={{ once: true, amount: 0.15 }}
              >
                <span className={badge}>{String(i + 1).padStart(2, '0')}</span>
                <p className={text}>{point}</p>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
    </MotionConfig>
  );
};

export default PeopleCulture;
