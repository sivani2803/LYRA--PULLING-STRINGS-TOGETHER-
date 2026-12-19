import communityResilienceImg from './images/community-resilience.webp';
import resourceLogisticsImg from './images/resource-logistics.webp';
import fieldCoordinationImg from './images/field-coordination.webp';
import partnerCollaborationImg from './images/partner-collaboration.webp';
import lyraEcosystemImg from './images/lyra-ecosystem.webp';
import categoryWaterImg from './images/category-water.webp';

export interface MediaAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  isAiIllustrative: boolean;
}

export const LYRA_MEDIA: Record<
  | 'communityResilience'
  | 'resourceLogistics'
  | 'fieldCoordination'
  | 'partnerCollaboration'
  | 'lyraEcosystem'
  | 'categoryWater',
  MediaAsset
> = {
  communityResilience: {
    src: communityResilienceImg,
    width: 864,
    height: 1080,
    alt: 'Indian community members and local relief coordinators organizing clean drinking water containers inside a sunlit school courtyard during flood recovery',
    caption: 'Illustrative AI-generated documentary scene — community-led recovery in Kerala.',
    isAiIllustrative: true,
  },
  resourceLogistics: {
    src: resourceLogisticsImg,
    width: 1344,
    height: 756,
    alt: 'Humanitarian logistics volunteers in forest-green vests reviewing supply manifests inside a sunlit regional warehouse stocked with ration cartons and water pallets',
    caption: 'Illustrative AI-generated documentary scene — regional supply staging depot.',
    isAiIllustrative: true,
  },
  fieldCoordination: {
    src: fieldCoordinationImg,
    width: 1344,
    height: 756,
    alt: 'Four Indian humanitarian field coordinators gathered around a wooden table inspecting a pinned topographical sector map with radios in a temporary operations center',
    caption: 'Illustrative AI-generated documentary scene — district field coordination desk.',
    isAiIllustrative: true,
  },
  partnerCollaboration: {
    src: partnerCollaborationImg,
    width: 1344,
    height: 756,
    alt: 'Partner organization logistics specialists preparing and stacking sealed emergency aid cartons onto wooden dispatch pallets in natural daylight',
    caption: 'Illustrative AI-generated documentary scene — partner NGO dispatch staging.',
    isAiIllustrative: true,
  },
  lyraEcosystem: {
    src: lyraEcosystemImg,
    width: 1344,
    height: 756,
    alt: 'Isometric editorial illustration depicting affected rural communities, a central coordination command hub, and regional relief warehouses linked by emerald and amber pathways',
    caption: 'Illustrative AI-generated architectural diagram — LYRA relief coordination network.',
    isAiIllustrative: true,
  },
  categoryWater: {
    src: categoryWaterImg,
    width: 960,
    height: 720,
    alt: 'Rows of sealed 20-litre translucent potable drinking water containers and relief supply crates staged under a shaded Indian distribution awning',
    caption: 'Illustrative AI-generated documentary scene — potable drinking water staging.',
    isAiIllustrative: true,
  },
};
