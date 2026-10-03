'use client';

import InnerBanner from '../common-components/InnerBanner';
import data from '../../../JSON/medp.json';
import SliderContent from '../Components/SliderContent';
import Breadcrumb from '../common-components/BreadCrumb';
import ImageLink from '../Components/ImageLink';
import AddContentCard from '../Components/AddContentCard';


const Medp = () => {
  const Academic = data;
  const Campus = data;
  const Training = data;

  const breadcrumbItems = [
    {
      label: 'MEDP',
    },
  ];

  return (
    <>
      <InnerBanner data={Campus?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />

      <main className='section-wid d-flex section-bg1 '>
        <div className='rbt-course-details-area w-100'>
          <div className='row g-5'>
            <div className='col-lg-12'>
              <section>
                <ImageLink data={Campus?.overview} firstParaSplit={9999} />
              </section>
            </div>
            <div className='col-lg-12'>
              {/* <h3 className="decor-ti">
                {FirstLetterUp(Training?.placementContact?.title)}
              </h3> */}
              <AddContentCard data={Training?.placementContact} />
            </div>

            {/* <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
              <div className="course-sidebar sticky-top">
                <div className="inner">
                  <div className="content-item-content">
                    <Sidebar subMenu={CampusLife} />
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </main>
    </>
  );
};

export default Medp;
