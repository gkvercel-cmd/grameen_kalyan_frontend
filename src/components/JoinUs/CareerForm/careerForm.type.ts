export interface ICareerFormProps {
  departmentsData?: {
    id: number;
    name: string;
  }[];
  content?: {
    join_us_heading?: string;
    join_us_title?: string;
    join_us_subtitle?: string;
  };
}