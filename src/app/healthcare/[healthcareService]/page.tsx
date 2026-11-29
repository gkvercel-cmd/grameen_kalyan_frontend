/* eslint-disable comma-dangle */
import React from 'react';


import {
  HeroSection,
  DetailSection,
} from '@/components/HealthcareServiceDetail';
import { IHealthcareService } from '@/shared/types/healthcareService';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

const ServiceDetails = async ({
  params,
}: {
  params: Promise<{ healthcareService: string }>;
}) => {
  const { healthcareService: healthcareServiceId } = await params;
  const id = parseInt(healthcareServiceId, 10);

  const services = await useFetchLaravelData({ url: '/healthcare-services' });

  const detailData = services?.data?.find(
    (data: IHealthcareService) => data.id === id
  );

  const heroSectionData = {
    title: detailData?.title,
    SubTitle: detailData?.sub_title,
    image: detailData?.banner_image,
  };
  const serviceDescription = detailData?.description;

  return (
    <>
      <HeroSection data={heroSectionData} />
      <DetailSection detail={serviceDescription} />
    </>
  );
};

export default ServiceDetails;
