import React from 'react';
import Image from 'next/image';

import sevenPrincipleImage from '@/assets/images/home/seven-principle.png';
import SevenPrincipleCard from './SevenPrincipleCard/SevenPrincipleCard';
import {
  TargetIcon,
  CoinsIcon,
  InvestorIcon,
  GrowthIcon,
  TeamIcon,
  WorkerIcon,
  JoyIcon,
} from './SevenPrincipleIcons';

import style from './sevenPrinciple.module.scss';

const {
  sevenPrinciple,
  header,
  eyebrow,
  heading,
  highlight,
  subtitle,
  body,
  noteWrap,
  blob,
  note,
  img,
  list,
} = style;

// API er icon string ke component e map kore
const ICON_MAP: Record<string, React.ReactElement> = {
  target: <TargetIcon />,
  coins: <CoinsIcon />,
  investor: <InvestorIcon />,
  growth: <GrowthIcon />,
  team: <TeamIcon />,
  worker: <WorkerIcon />,
  joy: <JoyIcon />,
};

const FALLBACK_ICON = <TargetIcon />;

// API theke data na ashle ei fallback dekhabe
const FALLBACK_PRINCIPLES: IPrinciple[] = [
  {
    id: 1,
    number: 1,
    icon: 'target',
    title: 'Business objective',
    description:
      'To overcome poverty, or one or more problems (such as education, health, technology access, and environment) which threaten people and society; not profit maximization.',
  },
  {
    id: 2,
    number: 2,
    icon: 'coins',
    title: 'Financial and economic sustainability.',
    description: null,
  },
  {
    id: 3,
    number: 3,
    icon: 'investor',
    title: 'Investors get back',
    description:
      'Investors get back their investment amount only. No dividend is given beyond investment money.',
  },
  {
    id: 4,
    number: 4,
    icon: 'growth',
    title: 'When investment amount is paid back',
    description:
      'Company profit stays with the company for expansion and improvement.',
  },
  {
    id: 5,
    number: 5,
    icon: 'team',
    title: 'Gender sensitive and environmentally conscious.',
    description: null,
  },
  {
    id: 6,
    number: 6,
    icon: 'worker',
    title: 'Workforce get market wage',
    description: 'Workforce gets market wage with better working conditions.',
  },
  {
    id: 7,
    number: 7,
    icon: 'joy',
    title: 'Do it with joy.',
    description: null,
  },
];

interface IPrinciple {
  id: number;
  number: number;
  title: string;
  description?: string | null;
  icon?: string | null;
}

interface ISevenPrincipleContent {
  heading?: string;
  title?: string;
  titleTwo?: string;
  description?: string;
}

interface ISevenPrincipleProps {
  content?: ISevenPrincipleContent;
  principles?: IPrinciple[];
}

const SevenPrinciple = ({ content, principles }: ISevenPrincipleProps) => {
  const items =
    principles && principles.length > 0 ? principles : FALLBACK_PRINCIPLES;

  return (
    <section className={sevenPrinciple}>
      <div className={header}>
        <span className={eyebrow}>{content?.heading || '7 Principles'}</span>
        <h2 className={heading}>
          {content?.title || '7 Principles of'}{' '}
          <span className={highlight}>
            {content?.titleTwo || 'Social Business'}
          </span>
        </h2>
        <p className={subtitle}>
          {content?.description ||
            'Guiding our work towards a more equitable and self-reliant society.'}
        </p>
      </div>

      <div className={body}>
        <div className={noteWrap}>
          <div className={blob} />
          <div className={note}>
            <Image
              className={img}
              src={sevenPrincipleImage}
              width={1000}
              height={1000}
              alt="seven principle"
            />
          </div>
        </div>

        <div className={list}>
          {items.map((data) => (
            <SevenPrincipleCard
              key={data.id}
              num={data.number}
              icon={ICON_MAP[data.icon ?? ''] ?? FALLBACK_ICON}
              title={data.title}
              desc={data.description ?? undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SevenPrinciple;