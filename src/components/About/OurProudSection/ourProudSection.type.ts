import { IOurProudPresence } from '@/shared/types/ourProudPresence';

export interface IOurProudSection {
  proudPresenceData: IOurProudPresence[];
  headingText?: string | null;
  subHeadingText?: string | null;
  image?: string | null;
}