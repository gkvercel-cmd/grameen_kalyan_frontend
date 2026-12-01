'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiShield, FiHeart, FiUsers, FiArrowRight } from 'react-icons/fi';
import { FaLeaf } from 'react-icons/fa';
import { IMAGE_BASE_URL } from '@/config';
import style from './microHealthSection.module.scss';

const {
  microHealthSection,
  bgContainer,
  img,
  content: contentClass,
  title,
  subtitle,
  cta,
  features: featuresClass,
  featureItem,
  iconWrap,
} = style;

interface IMicroHealthContent {
  title?: string;
  subTitle?: string;
  subTitleOne?: string;
  subTitleTwo?: string;
  buttonText?: string;
  featureOne?: string;
  featureTwo?: string;
  featureThree?: string;
  featureFour?: string;
}

interface IMicroHealthSectionProps {
  image: string;
  content?: IMicroHealthContent;
}

const MicroHealthSection = ({ image, content }: IMicroHealthSectionProps) => {
  // icon gulo fixed, shudhu label API theke ashbe
  const features = [
    { label: content?.featureOne || 'Health security', Icon: FiShield },
    { label: content?.featureTwo || 'Better Healthcare', Icon: FiHeart },
    { label: content?.featureThree || 'Community Wellbeing', Icon: FiUsers },
    { label: content?.featureFour || 'Sustainable Future', Icon: FaLeaf },
  ];

  return (
    <section className={microHealthSection}>
      <div className={bgContainer}>
        <Image
          className={img}
          src={IMAGE_BASE_URL + image} // production: IMAGE_BASE_URL + image
          alt={content?.title || 'Micro Health Insurance'}
          width={1920}
          height={600}
          sizes="100vw"
        />
      </div>

      <div className={contentClass}>
        <h2 className={title}>
          {content?.title || 'Micro Health Insurance'}
        </h2>
        <p className={subtitle}>
          {content?.subTitle || 'Affordable healthcare.'}{' '}
          {content?.subTitleOne || 'Stronger communities.'}
          <br />
          {content?.subTitleTwo || 'A sustainable future.'}
        </p>
        <Link href="/healthcare/4" className={cta}>
          {content?.buttonText || 'Learn More'}
          <span className="srOnly"> about {content?.title || 'Micro Health Insurance'}</span>{' '}
          <FiArrowRight />
        </Link>
      </div>

      <div className={featuresClass}>
        {features.map(({ label, Icon }, index) => (
          <div key={index} className={featureItem}>
            <span className={iconWrap}>
              <Icon />
            </span>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MicroHealthSection;