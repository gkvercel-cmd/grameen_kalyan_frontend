import React from 'react';

import { MissionVision } from '@/components/About/MissionVision';
import { AboutUs } from '@/components/About/AboutUs';
import { EmpoweringSection } from '@/components/About/EmpoweringSection';
import { OurProudSection } from '@/components/About/OurProudSection';
import { AboutGrameenKalyan } from '@/components/About/AboutGrameenKalyan';
import { AchievementSection } from '@/components/About/AchievementSection';
import { BoardMemberSection } from '@/components/About/BoardMemberSection';
import { ParallaxHero } from '@/components/About/ParallaxHero';
import { ImpactAreas } from '@/components/About/ImpactAreas';
import WorkTogether from '@/shared/components/WorkTogether/WorkTogether';
import MotionProvider from '@/components/About/Motion/MotionProvider';
import { StoryOfInceptionSection } from '@/components/About/StoryOfInceptionSection';
import { asArray, htmlToText } from '@/components/About/Shared/aboutHelpers';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';
import { reverseFilterDataByKey } from '@/shared/utils/pageHelpers/filterData.helper';
import { IAnnuallyServe } from '@/shared/types/annuallyServe';

const About = async () => {
  // all endpoints are independent -> fetch them in parallelsssss
  const [
    aboutUsData,
    summeryReportData,
    ourProudPresenceData,
    achievementData,
    boardMemberData,
    serviceContent,
    homePageContentData,
  ] = await Promise.all([
    useFetchLaravelData({ url: '/about-us-contents' }),
    useFetchLaravelData({ url: '/summary-report-settings/basic' }),
    useFetchLaravelData({ url: '/summary-report-settings/healthcare' }),
    useFetchLaravelData({ url: '/timeline' }),
    useFetchLaravelData({ url: '/members' }),
    useFetchLaravelData({ url: '/service-contents/home' }),
    useFetchLaravelData({ url: '/home-contents' }),
  ]);

  const mission = aboutUsData?.mission;
  const vision = aboutUsData?.vision;
  const missionVisionTitle = aboutUsData?.mission_vision_title;
  const missionVisionSubtitle = aboutUsData?.mission_vision_subtitle;

  const heroImage = aboutUsData?.banner_image;
  const heroTitle = htmlToText(aboutUsData?.title);

  const aboutSectionData = {
    heading: aboutUsData?.company_intro_title,
    description: aboutUsData?.company_intro_description,
  };

  const annuallyReportData = reverseFilterDataByKey(
    asArray<IAnnuallyServe>(summeryReportData?.data),
    'annually_we_serve'
  );

  const empoweringSectionData = {
    title: aboutUsData?.inception_title,
    details: aboutUsData?.inception_details,
  };

  const aboutGrameenKalyanSectionData = aboutUsData?.presence_details;

  const workTogetherImage = homePageContentData?.work_together_image;
  const workTogetherContent = {
    title: homePageContentData?.work_together_title,
    titleTwo: homePageContentData?.work_together_title_two,
    description: homePageContentData?.work_together_description,
  };

  return (
    <MotionProvider>
      <main>
        {(heroImage || heroTitle) && (
          <ParallaxHero title={heroTitle} backgroundImage={heroImage} />
        )}
        <MissionVision
          title={missionVisionTitle}
          subtitle={missionVisionSubtitle}
          mission={mission}
          vision={vision}
        />
        <ImpactAreas
          serviceData={serviceContent?.data}
          titleOne={aboutUsData?.impact_areas_title_one}
          titleTwo={aboutUsData?.impact_areas_title_two}
          titleThree={aboutUsData?.impact_areas_title_three}
        />
        <AboutUs data={aboutSectionData} />
        <StoryOfInceptionSection
          data={annuallyReportData}
          image={aboutUsData?.inception_banner_image}
          headingText={aboutUsData?.story_of_inception_title}
        />
        <EmpoweringSection empoweringData={empoweringSectionData} />
        <OurProudSection
          proudPresenceData={ourProudPresenceData?.data}
          headingText={
            aboutUsData?.presence_title || aboutUsData?.our_production_title
          }
          subHeadingText={
            aboutUsData?.presence_sub_title ||
            aboutUsData?.our_production_subtitle
          }
          image={aboutUsData?.presence_banner_image}
        />
        <AboutGrameenKalyan aboutGkData={aboutGrameenKalyanSectionData} />
        <AchievementSection achievementData={achievementData?.data} />
        <BoardMemberSection
          boardMembersData={boardMemberData?.data}
          headingText={aboutUsData?.board_members_title}
        />
        <WorkTogether image={workTogetherImage} content={workTogetherContent} />
      </main>
    </MotionProvider>
  );
};

export default About;