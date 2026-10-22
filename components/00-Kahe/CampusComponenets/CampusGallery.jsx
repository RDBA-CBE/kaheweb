'use client';

import { CampusLife } from '@/JSON/ACADEMIC/Overview';
import data from '../../../JSON/campus/campusGallery.json';
import InnerBanner from '@/components/00-Kahe/common-components/InnerBanner';
import Sidebar from '../common-components/Sidebar';
import ImageGrid from '../common-components/ImageGrid';
import Breadcrumb from '../common-components/BreadCrumb';

export const metadata = {
  title: 'Karpagam Academy of Higher Education - Deemed to be University',
  description:
    'Karpagam Academy of Higher Education (KAHE) offers a wide range of UG, PG &amp; research programs in Engineering, Arts &amp; Science, Management, Architecture, and Pharmacy.',
};

const CampusGallery = () => {
  const Campus = data;
  const breadcrumbItems = [
    { label: 'Campus Life', href: 'campus-life' },
    { label: 'Gallery' },
  ];

  return (
    <>
      <InnerBanner data={Campus?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />

      <main className='section-wid d-flex section-bg1 '>
        <div className='rbt-course-details-area w-100'>
          <div className='row g-5'>
            <div className='col-lg-9'>
              <section className='section-bg1'>
                <ImageGrid data={Campus?.convocationGal} />
              </section>
              <section>
                <ImageGrid data={Campus?.campusGal} />
              </section>

              <section className='section-bg1'>
                <ImageGrid data={Campus?.campusLifeGal} />
              </section>
            </div>

            <div className='col-lg-3 px-0 d-none d-lg-block sidebar-pg'>
              <div className='course-sidebar sticky-top'>
                <div className='inner'>
                  <div className='content-item-content'>
                    <Sidebar subMenu={CampusLife} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default CampusGallery;
