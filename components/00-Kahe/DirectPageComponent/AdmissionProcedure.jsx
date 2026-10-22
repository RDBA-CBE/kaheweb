'use client';

import { Admissions } from '@/JSON/ACADEMIC/Overview';
import data from '../../../JSON/Admission/admissionPro.json';
import InnerBanner from '@/components/00-Kahe/common-components/InnerBanner';
import StickyBreadcrumb from '../common-components/StickyNavBan';
import { Provider } from 'react-redux';
import Context from '@/context/Context';
import Store from '@/redux/store';
import Sidebar2 from '../common-components/Sidebar2';
import ArrowImageContent from '../Components/ArrowImageContent.';
import AboutOverview from '../Components/AboutOverview';
import RowContent from '../Components/RowContent';

const AdmissionProcedure = () => {
  const admissionPro = data;

  const breadcrumbItems = [
    { label: 'Admissions', href: 'admissions' },
    { label: 'Admission Details', href: 'admissions/admission-details' },
    { label: 'Admissions Procedure', href: 'admission-procedure' },
  ];

  return (
    <Provider store={Store}>
      <Context>
        <InnerBanner data={admissionPro?.bannerCon} />

        <section className='bg-white breadcrumb sticky-top'>
          <StickyBreadcrumb items={breadcrumbItems} />
        </section>

        {/* Arts, Science, Commerce and Management */}
        <section className='d-flex section-bg1'>
          <ArrowImageContent
            data={admissionPro.programmes}
            className='image-content'
          />
        </section>

        {/* Engineering */}
        <section className='d-flex section-bg1'>
          <ArrowImageContent
            data={admissionPro.Engineering}
            className='content-image'
          />
        </section>

        {/* Architecture */}
        <section className='d-flex section-bg1'>
          <ArrowImageContent
            data={admissionPro.architecture}
            className='image-content'
          />
        </section>

        {/* Pharmacy */}
        <section className='d-flex section-bg1'>
          <ArrowImageContent
            data={admissionPro.pharmacy}
            className='content-image'
          />
        </section>

        {/* Performing Arts */}
        <section className='d-flex section-bg1'>
          <ArrowImageContent
            data={admissionPro.performingArts}
            className='image-content'
          />
        </section>

        {/* Contact Information */}
        <AboutOverview data={admissionPro?.contact} />

        {/* Phone Numbers */}
        <div className='section-wid section-bg1'>
          <RowContent data={admissionPro?.phone} />
        </div>

        <Sidebar2 subMenu={Admissions} />
      </Context>
    </Provider>
  );
};

export default AdmissionProcedure;
