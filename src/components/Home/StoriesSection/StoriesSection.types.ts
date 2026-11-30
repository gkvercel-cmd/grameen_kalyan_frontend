import { ICategory } from '@/shared/types/category';
export interface IStoriesContent {
  heading?: string;
  titleOne?: string;
  titleTwo?: string;
  description?: string;
}
export interface IStoriesSectionProps {
  storyCategory?: ICategory[];
  content?: IStoriesContent;
}
