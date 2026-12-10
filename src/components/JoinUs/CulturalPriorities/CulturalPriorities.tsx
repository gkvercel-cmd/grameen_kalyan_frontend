'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

import CulturalPrioritiesCard from '../CulturalPrioritiesCard/CulturalPrioritiesCard';
import { ICulturalPrioritiesCard } from '../CulturalPrioritiesCard/CulturalPrioritiesCard.type';

import style from './culturalPriorities.module.scss';

const {
  culturalPriorities,
  show,
  intro,
  eyebrow,
  heading,
  highlight,
  subText,
  cards,
  noIntro,
} = style;

interface ICulturalPrioritiesProps {
  content?: {
    culturalpriorities_heading_one?: string;
    culturalpriorities_heading_two?: string;
  };
  priorities?: ICulturalPrioritiesCard[];
}

const CulturalPriorities = ({
  content,
  priorities = [],
}: ICulturalPrioritiesProps) => {
  const [inView, setInView] = useState(false);

  const headingText = content?.culturalpriorities_heading_one?.trim();
  const subText_ = content?.culturalpriorities_heading_two?.trim();
  const hasIntro = Boolean(headingText || subText_);
  const hasCards = priorities.length > 0;

  // API te kichu na thakle pura section hide
  if (!hasIntro && !hasCards) return null;

  const rootClass = [
    culturalPriorities,
    inView ? show : '',
    hasIntro ? '' : noIntro,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.div
      className={rootClass}
      onViewportEnter={() => setInView(true)}
      viewport={{ once: true, amount: 0.2 }}
    >
      {hasIntro && (
        <div className={intro}>
          {headingText && <h2 className={heading}>{headingText}</h2>}
          {subText_ && <p className={subText}>{subText_}</p>}
        </div>
      )}
      {hasCards && (
        <div className={cards}>
          {priorities.map((data, index) => (
            <CulturalPrioritiesCard
              key={data.id ?? index}
              data={data}
              index={index}
              reverse={index % 2 === 1}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default CulturalPriorities;
