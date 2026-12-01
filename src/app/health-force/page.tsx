/* eslint-disable comma-dangle */
/* eslint-disable operator-linebreak */
import React from 'react';

import { AboutSection } from '@/components/HealthForce';
import {
  HeroSection,
  TeamGrid,
  TeamGroup,
  WorkTogether,
} from '@/shared/components';
import { filterDataByDepartment } from '@/shared/utils/pageHelpers/filterData.helper';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

// API te banner na thakle ei fallback image dekhabe
const bgHero =
  'https://res.cloudinary.com/dboyf6lad/image/upload/v1692259177/IMG_1382_bhjrmk.jpg';
const doctorsImg =
  'https://res.cloudinary.com/dboyf6lad/image/upload/v1692609361/our-doctors-full_p5yajx.jpg';
const dmfsImg =
  'https://res.cloudinary.com/dboyf6lad/image/upload/v1692609361/dmfs-full_c7ihh5.jpg';
const communityImg =
  'https://res.cloudinary.com/dboyf6lad/image/upload/v1692609361/assistants-full_b5gaak.jpg';
const regionalManagersImg =
  'https://res.cloudinary.com/dd1yxy9yy/image/upload/v1709014836/alternative_of_RM_group_photo_fnq48m.jpg';

const HealthForce = async () => {
  const bannerData = await useFetchLaravelData({ url: '/banners/health-force' });
  const corporate = await useFetchLaravelData({ url: '/peoples' });
  const homePageContentData = await useFetchLaravelData({ url: '/home-contents' });

  const filterRegionalManagersData = filterDataByDepartment(
    corporate?.data,
    'Regional Manager'
  );
  const filterDoctorsData = filterDataByDepartment(corporate?.data, 'Doctors');
  const filterDMFsData = filterDataByDepartment(corporate?.data, 'DMFs');
  const filterCommunityHealthAssistantsData = filterDataByDepartment(
    corporate?.data,
    'Community Health Assistants'
  );

  const workTogetherImage = homePageContentData?.work_together_image;
  const workTogetherContent = {
    title: homePageContentData?.work_together_title,
    titleTwo: homePageContentData?.work_together_title_two,
    description: homePageContentData?.work_together_description,
  };

  return (
    <>
      <HeroSection
        titleOne="Serving Bottom of the"
        titleTwo="Pyramid with Utmost"
        titleThree="Care and Sincerity"
        backgroundImage={bannerData?.data?.banner || bgHero}
        title={bannerData?.data?.title}
        subtitle={bannerData?.data?.subtitle}
      />
      <AboutSection />
      <TeamGroup
        headingTextOne="Our Regional"
        headingTextTwo="Managers"
        image={regionalManagersImg}
      />
      <TeamGrid datas={filterRegionalManagersData} />
      <TeamGroup
        headingTextOne=""
        headingTextTwo="Our Doctors"
        image={doctorsImg}
      />
      <TeamGrid datas={filterDoctorsData} />
      <TeamGroup headingTextTwo="Our DMF's" marginTop image={dmfsImg} />
      <TeamGrid datas={filterDMFsData} />
      <TeamGroup
        headingTextOne="Our Community"
        headingTextTwo="Health Assistants"
        marginTop
        image={communityImg}
      />
      <TeamGrid datas={filterCommunityHealthAssistantsData} />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default HealthForce;