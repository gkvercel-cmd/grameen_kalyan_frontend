import React from 'react';

import {
  HeroSection,
  TeamGrid,
  TeamGroup,
  WorkTogether,
} from '@/shared/components';
import { PeopleCulture } from '@/components/Corporate';
import { filterDataByDepartment } from '@/shared/utils/pageHelpers/filterData.helper';
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

const Corporate = async () => {
  // corporate-contents API (flat object ba { data: {...} } dui-ta-i handle kore)
  const contentRes = await useFetchLaravelData({ url: '/corporate-contents' });
  const content =
    contentRes && typeof contentRes === 'object'
      ? contentRes.data ?? contentRes
      : undefined;
  const corporate = await useFetchLaravelData({ url: '/peoples' });
  const homePageContentData = await useFetchLaravelData({ url: '/home-contents' });

  const filterManagementData = filterDataByDepartment(
    corporate?.data,
    'Management'
  );
  const filterAccountAndFinanceData = filterDataByDepartment(
    corporate?.data,
    'Account & Finance'
  );
  const filterHumanResourceData = filterDataByDepartment(
    corporate?.data,
    'Human Resources'
  );
  const filterAdministration = filterDataByDepartment(
    corporate?.data,
    'Administration'
  );
  const filterServicesAndProcurementData = filterDataByDepartment(
    corporate?.data,
    'Services & Procurement'
  );
  const filterAuditData = filterDataByDepartment(
    corporate?.data,
    'Audit & Internal Compliance'
  );
  const filterBrandingAndSecretariatData = filterDataByDepartment(
    corporate?.data,
    'Secretariat Research & Communications'
  );
  const filterMarketingOperationsAndMonitoringData = filterDataByDepartment(
    corporate?.data,
    'Marketing, Operations & Monitoring'
  );
  const filterTrainingData = filterDataByDepartment(
    corporate?.data,
    'Training'
  );
  const filterTechnologyData = filterDataByDepartment(
    corporate?.data,
    'Information Technology (IT)'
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
        subtitle={content?.banner_description}
      />
      <PeopleCulture content={content} />
      <TeamGroup headingTextOne="Management" headingTextTwo="Leadership" />
      <TeamGrid datas={filterManagementData} />
      <TeamGroup headingTextOne="Accounts & Finance" marginTop />
      <TeamGrid datas={filterAccountAndFinanceData} />
      <TeamGroup headingTextOne="Human Resources" marginTop />
      <TeamGrid datas={filterHumanResourceData} />
      <TeamGroup headingTextOne="Administration" marginTop />
      <TeamGrid datas={filterAdministration} />
      <TeamGroup headingTextOne="Services & Procurement" marginTop />
      <TeamGrid datas={filterServicesAndProcurementData} />
      <TeamGroup headingTextTwo="Audit & Internal Compliance" marginTop />
      <TeamGrid datas={filterAuditData} />
      <TeamGroup
        headingTextOne="Marketing, Operations & Monitoring"
        marginTop
      />
      <TeamGrid datas={filterMarketingOperationsAndMonitoringData} />
      <TeamGroup
        headingTextOne="Secretariat, Research and Communications"
        marginTop
      />
      <TeamGrid datas={filterBrandingAndSecretariatData} />
      <TeamGroup headingTextTwo="Training" marginTop />
      <TeamGrid datas={filterTrainingData} />
      <TeamGroup headingTextTwo="Information Technology (IT)" marginTop />
      <TeamGrid datas={filterTechnologyData} />
      <WorkTogether image={workTogetherImage} content={workTogetherContent} />
    </>
  );
};

export default Corporate;