import React from 'react';

import {
  filterDataByKey,
  reverseFilterDataByKey,
} from '@/shared/utils/pageHelpers/filterData.helper';

import {
  HeroSection,
  AboutSection,
  BoardMember,
  AnnuallyServe,
  MicroHealthSection,
  StoriesSection,
  SevenPrinciple,
} from '@/components/Home';

import {
  ServiceSection,
  WorkTogether,
  AnnualReportSection,
} from '@/shared/components';
import VideoSection from '@/components/Home/videoSection/index.blade';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';
import NewsEventSection from '@/components/Home/newsEventSection/NewsEventSection';
import JourneySection from '@/components/Home/journeySection/JourneySection';
import AnnualImpactSection from '@/components/Home/AnnualImpactSection/AnnualImpactSection';

const Home = async () => {
  const [
    homePageContentData,
    summeryReportData,
    sliderImages,
    storyCategory,
    serviceContent,
    newsEventsRes,
    videosRes,
    principlesRes,
  ] = await Promise.all([
    useFetchLaravelData({ url: '/home-contents' }),
    useFetchLaravelData({ url: '/summary-report-settings/basic' }),
    useFetchLaravelData({ url: '/home-slider-contents' }),
    useFetchLaravelData({ url: '/story-categories' }),
    useFetchLaravelData({ url: '/service-contents/home' }),
    useFetchLaravelData({ url: '/news-events/slider?limit=10' }),
    useFetchLaravelData({ url: '/recommended-video-galleries' }),
    useFetchLaravelData({ url: '/principles' }),
  ]);
  const homeNewPageContentData = homePageContentData;

  const heroSliderImages = sliderImages?.data;
  const badgeImage = homePageContentData?.badge_image;
  const workTogetherImage = homePageContentData?.work_together_image;
  const annuallyServeImage = homePageContentData?.annually_serve;
  const annualReportText = homePageContentData?.annual_report_text;
  const aboutSectionData = {
    title: homePageContentData?.intro_title,
    subTitleOne: homePageContentData?.intro_sub_title_one,
    subTitleTwo: homePageContentData?.intro_sub_title_two,
    journeyTitle: homePageContentData?.journey_title,
    statement: homePageContentData?.intro_sub_title_three,
  };

  // const boardMemberArray = [
  //   {
  //     id: 1,
  //     name: homePageContentData?.chairman_name,
  //     description: homePageContentData?.chairman_speech,
  //     designation: homePageContentData?.chairman_designation,
  //     image: homePageContentData?.chairman_thumb_image,
  //     reverse: false,
  //   },
  //   {
  //     id: 2,
  //     name: homePageContentData?.md_name,
  //     description: homePageContentData?.md_speech,
  //     designation: homePageContentData?.md_designation,
  //     image: homePageContentData?.md_thumb_image,
  //     reverse: true,
  //   },
  // ];
  const boardMemberArray = [
    {
      id: 1,
      name: homeNewPageContentData?.chairman_name,
      description: homeNewPageContentData?.chairman_speech,
      designation: homeNewPageContentData?.chairman_designation,
      image: homeNewPageContentData?.chairman_thumb_image,
      reverse: false,
    },
    {
      id: 2,
      name: homeNewPageContentData?.md_name,
      description: homeNewPageContentData?.md_speech,
      designation: homeNewPageContentData?.md_designation,
      image: homeNewPageContentData?.md_thumb_image,
      reverse: true,
    },
  ];

  const annuallyWeServeData = filterDataByKey(
    summeryReportData?.data,
    'annually_we_serve'
  );
  const annuallyReportData = reverseFilterDataByKey(
    summeryReportData?.data,
    'annually_we_serve'
  );

  const microHealthData = homePageContentData?.mhi_banner_image;
  const microHealthContent = {
    title: homePageContentData?.micro_health_title,
    subTitle: homePageContentData?.micro_health_sub_title,
    subTitleOne: homePageContentData?.micro_sub_title_one,
    subTitleTwo: homePageContentData?.micro_sub_title_two,
    buttonText: homePageContentData?.micro_button_text,
    featureOne: homePageContentData?.micro_feature_one,
    featureTwo: homePageContentData?.micro_feature_two,
    featureThree: homePageContentData?.micro_feature_three,
    featureFour: homePageContentData?.micro_feature_four,
  };
  const sevenPrincipleContent = {
    heading: homePageContentData?.seven_principles_heading,
    title: homePageContentData?.seven_principles_title,
    titleTwo: homePageContentData?.seven_principles_title_two,
    description: homePageContentData?.seven_principles_description,
  };

  const storiesContent = {
    heading: homePageContentData?.stories_heading,
    titleOne: homePageContentData?.stories_title_one,
    titleTwo: homePageContentData?.stories_title_two,
    description: homePageContentData?.stories_description,
  };

  const workTogetherContent = {
    title: homePageContentData?.work_together_title,
    titleTwo: homePageContentData?.work_together_title_two,
    description: homePageContentData?.work_together_description,
  };

  const newsEventsContent = {
    heading: homePageContentData?.news_events_heading,
    title: homePageContentData?.news_events_title,
    description: homePageContentData?.news_events_description,
    buttonText: homePageContentData?.news_events_button_text,
  };

  const videosContent = {
    heading: homePageContentData?.videos_heading,
    title: homePageContentData?.videos_title,
    description: homePageContentData?.videos_description,
    buttonText: homePageContentData?.videos_button_text,
  };
  return (
    <>
      <h1 className="srOnly">Grameen Kalyan: transforming healthcare in Bangladesh</h1>
      <HeroSection badgeImage={badgeImage} sliderImages={heroSliderImages} />
      <NewsEventSection
        initialItems={newsEventsRes?.data}
        content={newsEventsContent}
      />
      <VideoSection initialVideos={videosRes?.data} content={videosContent} />
      <JourneySection about={aboutSectionData} serviceData={serviceContent.data} />


      {/* <AboutSection data={aboutSectionData} />
      <ServiceSection serviceData={serviceContent.data} /> */}

      <BoardMember memberData={boardMemberArray} />
      <AnnualImpactSection
        serveData={annuallyWeServeData}
        data={annuallyReportData}
        image={annuallyServeImage}
        text={annualReportText}
      />
      {/* <AnnuallyServe data={annuallyWeServeData} />
      <AnnualReportSection data={annuallyReportData} headingText="Annual" /> */}
      <MicroHealthSection image={microHealthData} content={microHealthContent} />
      <SevenPrinciple content={sevenPrincipleContent} principles={principlesRes?.data} />
      <StoriesSection storyCategory={storyCategory.data} content={storiesContent} />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default Home;
