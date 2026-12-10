/* eslint-disable react-hooks/rules-of-hooks */
import useFetchLaravelData from '@/shared/hook/useFetchData/useFetchData';

export async function getAllComments(contentId: number) {
  const data = await useFetchLaravelData({ url: `/comments?content_id=${contentId}` });

  return data;
}