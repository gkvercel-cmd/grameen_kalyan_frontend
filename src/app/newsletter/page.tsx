import React from 'react';
import { NewsletterSection } from '@/components/Newsletter';
import { HeroSection, WorkTogether } from '@/shared/components';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

// shown when the API has no newsletter banner
const fallbackHeroImage =
  'https://res.cloudinary.com/dboyf6lad/image/upload/v1693724184/IMG_9582_q2mf8c.jpg';

const Newsletter = async () => {
  const [bannerData, newsletters, homePageContentData] = await Promise.all([
    useFetchLaravelData({ url: '/banners/newsletter' }),
    useFetchLaravelData({ url: '/newsletter' }),
    useFetchLaravelData({ url: '/home-contents' }),
  ]);
  const workTogetherImage = homePageContentData?.work_together_image;
  const workTogetherContent = {
    title: homePageContentData?.work_together_title,
    titleTwo: homePageContentData?.work_together_title_two,
    description: homePageContentData?.work_together_description,
  };
  
  return (
    <>
      <HeroSection
        titleOne="Grameen Kalyan"
        titleTwo="Newsletters"
        backgroundImage={bannerData?.data?.banner || fallbackHeroImage}
        imagePosition="center 25%"
      />
      <NewsletterSection data={newsletters.data} />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default Newsletter;
