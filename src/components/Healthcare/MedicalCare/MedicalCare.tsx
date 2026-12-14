import React from 'react';
import Image from 'next/image';
import { FaLeaf } from 'react-icons/fa';

import CategoryShowcase from '@/shared/components/CategoryShowcase/CategoryShowcase';
import { ICategory } from '@/shared/types/category';
import layoutL from '@/assets/layout/healthcare/GK_website_OPT_01_Healthcare-04.svg';
import layoutR from '@/assets/layout/healthcare/GK_website_OPT_01_Locator-04.svg';

import style from './medicalCare.module.scss';

const {
  page,
  medicalSection,
  eyebrow,
  eyebrowLine,
  heading,
  highlight,
  parag,
  divider,
  // dividerLine,
  dividerIcon,
  showcaseWrap,
  layoutLeft,
  layoutRight,
  img,
} = style;

interface IMedicalCareProps {
  medicalCareCategory: ICategory[];
  heading?: string | null;
  titleOne?: string | null;
  titleTwo?: string | null;
  description?: string | null;
}

const MedicalCare = ({
  medicalCareCategory,
  heading: headingProp,
  titleOne,
  titleTwo,
  description,
}: IMedicalCareProps) => {
  const eyebrowText = headingProp?.trim();
  const partOne = titleOne?.trim();
  const partTwo = titleTwo?.trim();
  const descriptionText = description?.trim();

  // API te kono text na thakle pura header section hide
  if (!eyebrowText && !partOne && !partTwo && !descriptionText) return null;
  // Links need a dataType; default to "medical" when the API data has none.
  const showcaseData = medicalCareCategory?.map((category) => ({
    ...category,
    dataType: (category as { dataType?: string }).dataType ?? 'medical',
  }));

  return (
    <div className={page}>
      <div className={layoutLeft}>
        <Image className={img} src={layoutL} alt="" />
      </div>
      <div className={layoutRight}>
        <Image className={img} src={layoutR} alt="" />
      </div>

      <div className={medicalSection}>
        {eyebrowText && (
          <p className={eyebrow}>
            <span className={eyebrowLine} />
            {eyebrowText}
            <span className={eyebrowLine} />
          </p>
        )}

        {(partOne || partTwo) && (
          <h2 className={heading}>
            {partOne && <span>{partOne}</span>}
            {partTwo && <span className={highlight}>{partTwo}</span>}
          </h2>
        )}

        {descriptionText && <p className={parag}>{descriptionText}</p>}

        {/* <div className={divider} aria-hidden="true">
          <span className={dividerLine} />
          <FaLeaf className={dividerIcon} />
          <span className={dividerLine} />
        </div> */}
      </div>

    </div>
  );
};

export default MedicalCare;