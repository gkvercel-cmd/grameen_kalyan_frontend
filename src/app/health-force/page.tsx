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

const HealthForce = async () => {
  // healthforce-content API (flat object ba { data: {...} } dui-ta-i handle kore)
  const contentRes = await useFetchLaravelData({ url: '/healthforce-content' });
  const content =
    contentRes && typeof contentRes === 'object'
      ? contentRes.data ?? contentRes
      : undefined;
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
        heroFor="healthcare"
        backgroundImage={content?.banner_image}
        title={content?.banner_title}
        subtitle={content?.banner_sub_title}
      />
      <AboutSection description={content?.about_description} />
      <TeamGroup
        headingTextOne={content?.team_group_heading_one}
        headingTextTwo={content?.team_group_heading_two}
      />
      <TeamGrid datas={filterRegionalManagersData} />
      <TeamGroup
        headingTextOne={content?.team_group_heading_three}
        headingTextTwo={content?.team_group_heading_four}
      />
      <TeamGrid datas={filterDoctorsData} />
      <TeamGroup headingTextTwo={content?.team_group_heading_seven} marginTop />
      <TeamGrid datas={filterDMFsData} />
      <TeamGroup
        headingTextOne={content?.team_group_heading_five}
        headingTextTwo={content?.team_group_heading_six}
        marginTop
      />
      <TeamGrid datas={filterCommunityHealthAssistantsData} />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default HealthForce;