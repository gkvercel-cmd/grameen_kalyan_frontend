import React from 'react';
import Image from 'next/image';

import layoutLT from '@/assets/layout/grid-top-leaf.svg';
import layoutRB from '@/assets/layout/grid-bottom-leaf.svg';

import style from './aboutSection.module.scss';

const { aboutSection, text, layoutLeft, layoutRight, img } = style;

interface IAboutSectionProps {
  description?: string | null;
}

const AboutSection = ({ description }: IAboutSectionProps) => {
  const aboutText = description?.trim();

  // API te description na thakle pura section hide
  if (!aboutText) return null;

  return (
    <div className={aboutSection}>
      <div className={layoutLeft}>
        <Image className={img} src={layoutLT} alt="layout" />
      </div>
      <div className={layoutRight}>
        <Image className={img} src={layoutRB} alt="layout" />
      </div>
      <p className={text}>{aboutText}</p>
    </div>
  );
};

export default AboutSection;
