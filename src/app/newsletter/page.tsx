import React from 'react';
import { NewsletterSection } from '@/components/Newsletter';
import { HeroSection, WorkTogether } from '@/shared/components';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

const Newsletter = async () => {
  const [contentRes, newsletters, homePageContentData] = await Promise.all([
    useFetchLaravelData({ url: '/newsletter-content' }),
    useFetchLaravelData({ url: '/newsletter' }),
    useFetchLaravelData({ url: '/home-contents' }),
  ]);
  // newsletter-content API (flat object ba { data: {...} } dui-ta-i handle kore)
  const content =
    contentRes && typeof contentRes === 'object'
      ? contentRes.data ?? contentRes
      : undefined;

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
        imagePosition="center 25%"
      />
      <NewsletterSection
        data={newsletters?.data}
        heading={content?.newsletter_section_heading}
        titleOne={content?.newsletter_section_title_one}
        titleTwo={content?.newsletter_section_title_two}
        description={content?.newsletter_section_description}
      />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default Newsletter;
