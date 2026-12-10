import React from 'react';
import {
  FaHeartbeat,
  FaUsers,
  FaHandshake,
  FaHandHoldingHeart,
} from 'react-icons/fa';

import style from './culturalPrioritiesCard.module.scss';
import { ICulturalPrioritiesCard } from './CulturalPrioritiesCard.type';

const {
  culturalPrioritiesCard,
  numberBox,
  number,
  text,
  culturalPrioritiesCardReverse,
  numberBoxReverse,
  cardHeader,
  cardTitle,
} = style;

const icons = [FaHeartbeat, FaUsers, FaHandshake, FaHandHoldingHeart];


interface ICulturalPrioritiesCardProps {
  data: ICulturalPrioritiesCard;
  reverse?: boolean;
  index?: number;
}

const CulturalPrioritiesCard = ({
  reverse,
  data,
  index = 0,
}: ICulturalPrioritiesCardProps) => {
  const Icon = icons[index % icons.length];
  const title = data.title?.trim();
  const description = data.description?.trim();

  return (
    <div
      className={
        reverse
          ? `${culturalPrioritiesCard} ${culturalPrioritiesCardReverse}`
          : `${culturalPrioritiesCard}`
      }
    >
      <div className={cardHeader}>
        <div
          aria-hidden="true"
          className={
            reverse ? `${numberBox} ${numberBoxReverse}` : `${numberBox}`
          }
        >
          <span className={number}>
            <Icon />
          </span>
        </div>
        {title && <h3 className={cardTitle}>{title}</h3>}
      </div>
      {description && <p className={text}>{description}</p>}
    </div>
  );
};

export default CulturalPrioritiesCard;
