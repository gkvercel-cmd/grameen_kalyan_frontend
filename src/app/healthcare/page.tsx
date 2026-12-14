import React from 'react';

import { HeroSection, WorkTogether } from '@/shared/components';
import {
  HealthcareService,
  MapSection,
  MedicalCare,
  MedicalCareList,
} from '@/components/Healthcare';
import { IMedicalCare } from '@/shared/types/medicalCare';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

const Healthcare = async () => {
  // healthcare-content API (flat object ba { data: {...} } dui-ta-i handle kore)
  const contentRes = await useFetchLaravelData({ url: '/healthcare-content' });
  const content =
    contentRes && typeof contentRes === 'object'
      ? contentRes.data ?? contentRes
      : undefined;
  const healthcareService = await useFetchLaravelData({ url: '/healthcare-services' });
  const medicalCare = await useFetchLaravelData({ url: '/disease-specific-medicare' });
  const homePageContentData = await useFetchLaravelData({ url: '/home-contents' });

  const medicalCareCategoryData = medicalCare?.data?.map(
    (data: IMedicalCare) => ({
      id: data.id,
      name: data.title,
      banner_image: data.thumb_image,
      dataType: 'medical',
    })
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
        subtitle={content?.banner_subtitle}
      />
      <HealthcareService
        servicesData={healthcareService?.data}
        heading={content?.service_heading}
        titleOne={content?.service_title_one}
        titleTwo={content?.service_title_two}
      />
      <MapSection />
      <MedicalCare
        medicalCareCategory={medicalCareCategoryData}
        heading={content?.medical_care_heading}
        titleOne={content?.medical_care_title_one}
        titleTwo={content?.medical_care_title_two}
        description={content?.medical_care_description}
      />
      <MedicalCareList medicalCareCategory={medicalCareCategoryData} />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default Healthcare;