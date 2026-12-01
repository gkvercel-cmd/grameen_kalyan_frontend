import React from 'react';

import { IbuttonProps } from './button.type';

import style from './button.module.scss';
import Link from 'next/link';

const { btn, btnSecond } = style;

const Button = ({ text, url, btnSecondary, srText }: IbuttonProps) => {
  return (
    <Link
      className={btnSecondary ? `${btn} ${btnSecond}` : `${btn}`}
      href={url}
    >
      {text}
      {srText && <span className="srOnly"> {srText}</span>}
    </Link>
  );
};

export default Button;
