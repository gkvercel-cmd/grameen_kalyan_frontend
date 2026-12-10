import React from 'react';
import Image from 'next/image';

import bgImage from '@/assets/images/home/annual-section-bg.webp';

import style from './teamGroup.module.scss';
import { ITeamGroup } from './teamGroup.type';

const {
  annualSection,
  heading,
  container,
  bgContainer,
  img,
  annualSectionT,
  headingSingle,
} = style;

const TeamGroup = ({
  headingTextOne,
  headingTextTwo,
  marginTop,
  image,
}: ITeamGroup) => {
  const textOne = headingTextOne?.trim();
  const textTwo = headingTextTwo?.trim();

  // heading na thakle (API te data nai) kichu render hobe na
  if (!textOne && !textTwo) return null;

  return (
    <div
      className={
        marginTop ? `${annualSection} ${annualSectionT}` : `${annualSection}`
      }
    >
      <h1
        className={
          textOne && textTwo
            ? `${heading}`
            : `${heading} ${headingSingle}`
        }
      >
        {textOne && <span>{textOne}</span>}
        {textTwo && <span>{textTwo}</span>}
      </h1>
      {/* <div className={container}>
        <div className={bgContainer}>
          <Image className={img} src={image || bgImage} alt='bg-img' width={3000} height={3000}/>
        </div>
      </div> */}
    </div>
  );
};

export default TeamGroup;
