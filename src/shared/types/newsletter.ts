export interface INewsletter {
  id: number;
  title: string;
  link: string;
  pdf?: string | null;
  image?: string;
  created_at?: string;
}
