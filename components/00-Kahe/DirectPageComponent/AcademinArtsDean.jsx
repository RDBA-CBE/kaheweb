'use client';

import InnerBanner from '../common-components/InnerBanner';
import StickyBreadcrumb from '../common-components/StickyNavBan';
import { Provider } from 'react-redux';
import Context from '@/context/Context';
import Store from '@/redux/store';
import Sidebar2 from '../common-components/Sidebar2';
import { subMenu } from '@/JSON/ACADEMIC/Overview';
import ImageLink from '../Components/ImageLink';
import data from '../../../JSON/ACADEMIC/Arts/dean.json';

const AcademinArtsDean = (props) => {
  const {
    engineering = false,
    architecture = false,
    pharmacy = false,
    performingArts = false,
  } = props;

  const InterAdmin = data;

  const breadcrumbItems = [
    {
      label: 'Academics',
      href: '/academics/',
    },
    {
      label: 'Arts, Science, Commerce and Management',
      href: '',
    },
  ];

  const breadcrumbItemsEngineering = [
    {
      label: 'Academics',
      href: '/academics/',
    },
    {
      label: 'Engineering',
      href: '',
    },
  ];

  const breadcrumbItemsArchitecture = [
    {
      label: 'Academics',
      href: '/academics/',
    },
    {
      label: 'Faculty of Architecture, Design and Planning',
      href: '',
    },
  ];

  const breadcrumbItemsPharmacy = [
    {
      label: 'Academics',
      href: '/academics/',
    },
    {
      label: 'Pharmacy',
      href: '',
    },
  ];

  const breadcrumbItemsPerformingArts = [
    {
      label: 'Academics',
      href: '/academics/',
    },
    {
      label: 'Performing Arts',
      href: '',
    },
  ];

  return (
    <Provider store={Store}>
      <Context>
        <InnerBanner
          data={
            engineering
              ? InterAdmin?.EnginerringDean?.bannerCon
              : architecture
                ? InterAdmin?.ArchitectureDean?.bannerCon
                : pharmacy
                  ? InterAdmin?.PharmacyDean?.bannerCon
                  : performingArts
                    ? InterAdmin?.PerformingArtsDean?.bannerCon
                    : InterAdmin?.ArtsDean?.bannerCon
          }
        />

        <section className='bg-white breadcrumb sticky-top'>
          <StickyBreadcrumb
            items={
              engineering
                ? breadcrumbItemsEngineering
                : architecture
                  ? breadcrumbItemsArchitecture
                  : pharmacy
                    ? breadcrumbItemsPharmacy
                    : performingArts
                      ? breadcrumbItemsPerformingArts
                      : breadcrumbItems
            }
          />
        </section>

        <div className='section-wid'>
          <ImageLink
            firstParaLimit={9999}
            firstParaSplit={9999}
            data={
              engineering
                ? InterAdmin?.EnginerringDean
                : architecture
                  ? InterAdmin?.ArchitectureDean
                  : pharmacy
                    ? InterAdmin?.PharmacyDean
                    : performingArts
                      ? InterAdmin?.PerformingArtsDean
                      : InterAdmin?.ArtsDean
            }
          />
        </div>

        <Sidebar2 subMenu={subMenu} />
      </Context>
    </Provider>
  );
};

export default AcademinArtsDean;
