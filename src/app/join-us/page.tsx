import React from 'react';

import { HeroSection, WorkTogether } from '@/shared/components';
import { CareerForm, CulturalPriorities } from '@/components/JoinUs';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

const JoinUs = async () => {
  const departmentsData = await useFetchLaravelData({ url: '/departments' });

  // join-us-content API (flat object ba { data: {...} } dui-ta-i handle kore)
  const joinUsRes = await useFetchLaravelData({ url: '/join-us-content' });
  const joinUsContent =
    joinUsRes && typeof joinUsRes === 'object'
      ? joinUsRes.data ?? joinUsRes
      : undefined;

  // cultural-priorities API
  const prioritiesRes = await useFetchLaravelData({
    url: '/cultural-priorities',
  });
  const priorities = Array.isArray(prioritiesRes?.data)
    ? prioritiesRes.data
    : Array.isArray(prioritiesRes)
      ? prioritiesRes
      : [];
  const homePageContentData = await useFetchLaravelData({ url: '/home-contents' });

  const departments = Array.isArray(departmentsData?.data)
    ? departmentsData.data
    : [];
  const workTogetherImage = homePageContentData?.work_together_image;
  const workTogetherContent = {
    title: homePageContentData?.work_together_title,
    titleTwo: homePageContentData?.work_together_title_two,
    description: homePageContentData?.work_together_description,
  };

  return (
    <>
      <HeroSection
        heroFor="join-us"
        backgroundImage={joinUsContent?.banner_image}
        title={joinUsContent?.banner_title}
        subtitle={joinUsContent?.banner_sub_title}
      />
      <CulturalPriorities content={joinUsContent} priorities={priorities} />
      <CareerForm departmentsData={departments} content={joinUsContent} />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default JoinUs;