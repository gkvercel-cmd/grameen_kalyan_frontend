import { IBoardMember } from '@/shared/types/boardMember';

export interface IBoardMemberSectionProps {
  boardMembersData: IBoardMember[];
  headingText?: string | null;
}