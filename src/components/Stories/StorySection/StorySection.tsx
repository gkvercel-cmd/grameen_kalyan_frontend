import React from 'react';
import Image from 'next/image';
import { FaLeaf } from 'react-icons/fa';

import CategoryShowcase from '@/shared/components/CategoryShowcase/CategoryShowcase';
import { ICategory } from '@/shared/types/category';
import layoutLT from '@/assets/layout/stories/GK_website_OPT_01_People_HealthForce-02.svg';
import layoutRB from '@/assets/layout/stories/GK_website_OPT_01-02.svg';

import style from './storySection.module.scss';
const {
  page,
  storySection,
  eyebrow,
  eyebrowLine,
  heading,
  highlight,
  parag,
  divider,
  // dividerLine,
  dividerIcon,
  storyDisplay,
  img,
  layoutLeftTop,
  layoutRightBottom,
} = style;

interface IStoriesContent {
  story_section_heading?: string;
  story_section_title_one?: string;
  story_section_title_two?: string;
  story_section_title_three?: string;
  story_section_description?: string;
}

interface IStorySectionProps {
  stroyCategories: ICategory[];
  content?: IStoriesContent;
}

const StorySection = ({ stroyCategories, content }: IStorySectionProps) => {
  // Links need a dataType; default to "story" when the API data has none.
  const showcaseData = stroyCategories?.map((category) => ({
    ...category,
    dataType: (category as { dataType?: string }).dataType ?? 'story',
  }));

  const eyebrowText = content?.story_section_heading?.trim();
  const titleOne = content?.story_section_title_one?.trim();
  const titleTwo = content?.story_section_title_two?.trim();
  const titleThree = content?.story_section_title_three?.trim();
  const description = content?.story_section_description?.trim();
  const hasIntro = Boolean(
    eyebrowText || titleOne || titleTwo || titleThree || description
  );

  return (
    <div className={page}>
      <div className={layoutLeftTop}>
        <Image
          src={layoutLT}
          className={img}
          alt=""
          width={100}
          height={100}
        />
      </div>
      <div className={layoutRightBottom}>
        <Image
          src={layoutRB}
          className={img}
          alt=""
          width={100}
          height={100}
        />
      </div>

      {hasIntro && (
        <div className={storySection}>
          {eyebrowText && (
            <p className={eyebrow}>
              <span className={eyebrowLine} />
              {eyebrowText}
              <span className={eyebrowLine} />
            </p>
          )}

          {(titleOne || titleTwo || titleThree) && (
            <h2 className={heading}>
              {titleOne && <span>{titleOne}</span>}
              {(titleTwo || titleThree) && (
                <span>
                  {titleTwo}
                  {titleTwo && titleThree ? ' ' : ''}
                  {titleThree && (
                    <span className={highlight}>{titleThree}</span>
                  )}
                </span>
              )}
            </h2>
          )}

          {description && <p className={parag}>{description}</p>}
        </div>
      )}

      <div className={storyDisplay}>
        <CategoryShowcase data={showcaseData} />
      </div>
    </div>
  );
};

export default StorySection;
