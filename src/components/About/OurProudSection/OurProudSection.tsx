import React from 'react';

import {
  CountUp,
  ParallaxImage,
  Reveal,
  RevealGroup,
  RevealItem,
  RevealText,
} from '../Motion';
import { asArray, toAbsoluteImageUrl } from '../Shared/aboutHelpers';

import style from './ourProudSection.module.scss';
import { IOurProudSection } from './ourProudSection.type';

const {
  annualSection,
  bgContainer,
  overlay,
  inner,
  header,
  heading,
  subHeading,
  bar,
  gridContainer,
  card,
  number,
  title,
} = style;

const OurProudSection = ({
  proudPresenceData,
  headingText,
  subHeadingText,
  image,
}: IOurProudSection) => {
  const stats =
    asArray<IOurProudSection['proudPresenceData'][number]>(proudPresenceData);
  const headingString = headingText?.trim();
  const subHeadingString = subHeadingText?.trim();
  const bgSrc = toAbsoluteImageUrl(image);
  const hasHeader = Boolean(headingString || subHeadingString);

  // API te heading ar stats kichui na thakle section hide
  if (!hasHeader && stats.length === 0) return null;

  return (
    <section className={annualSection}>
      {bgSrc && (
        <ParallaxImage
          className={bgContainer}
          src={bgSrc}
          alt=""
          depth={18}
          position="center top"
          sizes="100vw"
        />
      )}
      <div className={overlay} />

      <div className={inner}>
        {hasHeader && (
          <div className={header}>
            {headingString && (
              <RevealText
                as="h2"
                className={heading}
                lines={[{ text: headingString }]}
              />
            )}
            {subHeadingString && (
              <Reveal as="p" className={subHeading} delay={0.2} distance={20}>
                {subHeadingString}
              </Reveal>
            )}
            <Reveal className={bar} direction="none" delay={0.35} />
          </div>
        )}

        <RevealGroup className={gridContainer} stagger={0.12} amount={0.2}>
          {stats.map((data) => (
            <RevealItem className={card} key={data.id} distance={44}>
              <span className={number}>
                <CountUp value={data.value} duration={1.8} />
              </span>
              <span className={title}>{data.title}</span>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
};

export default OurProudSection;