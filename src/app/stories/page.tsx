import React from 'react';

import { HeroSection, WorkTogether } from '@/shared/components';
import { StorySection } from '@/components/Stories';
import { ICategory } from '@/shared/types/category';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

  const bannerData = await useFetchLaravelData({ url: '/banners/stories' });

const Stories = async () => {
  const bannerData = await useFetchLaravelData({ url: '/banners/stories' });
  const storyCategories = await useFetchLaravelData({ url: '/story-categories' });
  const homePageContentData = await useFetchLaravelData({ url: '/home-contents' });

  // stories-content API (flat object ba { data: {...} } dui-ta-i handle kore)
  const storiesContentRes = await useFetchLaravelData({ url: '/stories-content' });
  const storiesContent =
    storiesContentRes && typeof storiesContentRes === 'object'
      ? storiesContentRes.data ?? storiesContentRes
      : undefined;

  const storyCategoriesData = storyCategories?.data?.map((data: ICategory) => ({
    id: data.id,
    name: data.name,
    banner_image: data.banner_image,
    dataType: 'story',
  }));

  const workTogetherImage = homePageContentData?.work_together_image;
  const workTogetherContent = {
    title: homePageContentData?.work_together_title,
    titleTwo: homePageContentData?.work_together_title_two,
    description: homePageContentData?.work_together_description,
  };

  return (
    <>
      <HeroSection
        heroFor="story"
        backgroundImage={storiesContent?.banner_image}
        title={storiesContent?.banner_title}
        subtitle={storiesContent?.banner_sub_title}
      />
      <StorySection
        stroyCategories={storyCategoriesData}
        content={storiesContent}
      />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default Stories;