'use client';

/* eslint-disable comma-dangle */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import layoutImg from '@/assets/layout/layout-tr-small.svg';
import arrowIcon from '@/assets/icons/arrow-left.svg';
import { useSetting, getMapUrl } from '@/shared/context/SettingContext';

import style from './map.module.scss';

const {
  heroSection,
  bgImageContainer,
  openMapsBtn,
  content,
  heading,
  layoutContainer,
  layoutImage,
  hoursTabs,
  hoursTab,
  hoursTabActive,
  hoursPanel,
  hoursTitle,
  hoursDays,
  hoursTime,
  hoursIcon,
  hoursInfo,
  taglineFooter,
  dragHandle,
  resetBtn,
  dragging: draggingClass,
  settling: settlingClass,
} = style;

type Schedule = {
  id: string | number;
  tabLabel: string;
  title: string;
  days: string;
  time: string;
};

const SCHEDULES_API = 'https://admin.grameenkalyan.com/api/schedules';

// Shown only until the API responds (or if it fails)
const fallbackSchedules: Schedule[] = [
  {
    id: 'head',
    tabLabel: 'Head Office',
    title: 'Head Office',
    days: 'Sunday - Thursday',
    time: '10:00 AM - 5:00 PM',
  },
  {
    id: 'regional',
    tabLabel: 'Regional Sat-Wed',
    title: 'Regional Office And Health Centers',
    days: 'Saturday - Wednesday',
    time: '9:00 AM - 5:00 PM',
  },
  {
    id: 'regionalThu',
    tabLabel: 'Regional Thu',
    title: 'Regional Office And Health Centers',
    days: 'Thursday',
    time: '9:00 AM - 2:00 PM',
  },
];

// "Regional Sat-Wed" -> { main: 'Regional', sub: 'Sat-Wed' }
// "Head Office"      -> { main: 'Head Office', sub: '' }
const splitLabel = (label: string) => {
  if (label.includes(' · ')) {
    const [main, sub] = label.split(' · ');
    return { main, sub };
  }
  const match = label.match(/^(Regional)\s+(.+)$/);
  return match
    ? { main: match[1], sub: match[2] }
    : { main: label, sub: '' };
};

// Draggable Opening Hours card
const POS_KEY = 'gk-hours-card-pos';
const DRAG_THRESHOLD = 6; // px moved before a press becomes a drag (keeps tab clicks working)
const EDGE_GAP = 8; // px the card always keeps from the map edges

const Map = () => {
  const setting = useSetting();
  const [schedules, setSchedules] = useState<Schedule[]>(fallbackSchedules);
  const [activeId, setActiveId] = useState<string | number>(
    fallbackSchedules[0].id
  );
  const activeSchedule =
    schedules.find((item) => item.id === activeId) ?? schedules[0];

  // ---------- Draggable card ----------
  const heroRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({
    active: false,
    moved: false,
    id: 0,
    sx: 0,
    sy: 0,
    ox: 0,
    oy: 0,
  });
  const blockClickRef = useRef(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isSettling, setIsSettling] = useState(false);

  // keeps the card fully inside the map section
  const clampPos = useCallback((x: number, y: number) => {
    const hero = heroRef.current;
    const card = cardRef.current;
    if (!hero || !card) return { x, y };

    const minX = EDGE_GAP - card.offsetLeft;
    const maxX = hero.clientWidth - EDGE_GAP - card.offsetLeft - card.offsetWidth;
    const minY = EDGE_GAP - card.offsetTop;
    const maxY = hero.clientHeight - EDGE_GAP - card.offsetTop - card.offsetHeight;

    return {
      x: Math.min(Math.max(x, minX), Math.max(minX, maxX)),
      y: Math.min(Math.max(y, minY), Math.max(minY, maxY)),
    };
  }, []);

  const applyPos = useCallback(
    (x: number, y: number) => {
      const next = clampPos(x, y);
      posRef.current = next;
      setPos(next);
      return next;
    },
    [clampPos]
  );

  // saved as a ratio of the map size, so it also fits other screen sizes
  const savePos = (p: { x: number; y: number }) => {
    const hero = heroRef.current;
    if (!hero) return;
    try {
      localStorage.setItem(
        POS_KEY,
        JSON.stringify({
          rx: p.x / hero.clientWidth,
          ry: p.y / hero.clientHeight,
        })
      );
    } catch {
      /* storage blocked: card still works, just won't persist */
    }
  };

  // restore after reload + keep inside the map on resize / rotate
  useEffect(() => {
    const restore = () => {
      const hero = heroRef.current;
      if (!hero || dragRef.current.moved) return;
      try {
        const saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
        if (saved && Number.isFinite(saved.rx) && Number.isFinite(saved.ry)) {
          applyPos(saved.rx * hero.clientWidth, saved.ry * hero.clientHeight);
        }
      } catch {
        /* ignore corrupted value */
      }
    };

    restore();
    window.addEventListener('resize', restore);
    return () => window.removeEventListener('resize', restore);
  }, [applyPos]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      active: true,
      moved: false,
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: posRef.current.x,
      oy: posRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.id) return;

    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;

    if (!d.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      d.moved = true;
      setIsSettling(false);
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    applyPos(d.ox + dx, d.oy + dy);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.id) return;
    d.active = false;

    if (d.moved) {
      // swallow the click that follows a drag (so a tab is not selected by mistake)
      blockClickRef.current = true;
      setTimeout(() => {
        blockClickRef.current = false;
      }, 0);
      setIsDragging(false);
      savePos(posRef.current);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      // allow the next press to start fresh
      setTimeout(() => {
        d.moved = false;
      }, 0);
    }
  };

  // keyboard: arrow keys move the card (Shift = bigger step)
  const handleGripKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 48 : 16;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    savePos(applyPos(posRef.current.x + move[0], posRef.current.y + move[1]));
  };

  const resetPos = () => {
    setIsSettling(true);
    applyPos(0, 0);
    try {
      localStorage.removeItem(POS_KEY);
    } catch {
      /* ignore */
    }
    setTimeout(() => setIsSettling(false), 450);
  };

  useEffect(() => {
    const controller = new AbortController();

    fetch(SCHEDULES_API, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const list = Array.isArray(json) ? json : json?.data;
        if (Array.isArray(list) && list.length) {
          setSchedules(list);
          setActiveId(list[0].id);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Failed to load schedules:', err);
        }
      });

    return () => controller.abort();
  }, []);

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const last = schedules.length - 1;
    let next = index;

    if (e.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (e.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else return;

    e.preventDefault();
    setActiveId(schedules[next].id);
    document.getElementById(`hours-tab-${schedules[next].id}`)?.focus();
  };

  return (
    <div className={heroSection} ref={heroRef}>
      <div className={bgImageContainer}>
        {/* <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3650.286476263072!2d90.34785941118281!3d23.808409986457153!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c134aa8c4db7%3A0x9c24803a1413f9a9!2sGrameen%20Telecom%20Trust!5e0!3m2!1sen!2sbd!4v1690104837934!5m2!1sen!2sbd"></iframe> */}
        <iframe src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d456.28681477838296!2d90.3503437!3d23.8081239!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c108eabc683b%3A0x3f4df94c55d19627!2sGrameen%20Kalyan!5e0!3m2!1sen!2sbd!4v1775020631634!5m2!1sen!2sbd" title="Grameen Kalyan head office" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
        <a
          className={openMapsBtn}
          href={getMapUrl(setting.map_link)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Grameen Kalyan in Google Maps"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          Open in Maps
        </a>
      </div>
      <div
        ref={cardRef}
        className={[
          content,
          isDragging ? draggingClass : '',
          isSettling ? settlingClass : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={
          {
            '--drag-x': `${pos.x}px`,
            '--drag-y': `${pos.y}px`,
          } as React.CSSProperties
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={(e) => {
          if (blockClickRef.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <button
          type="button"
          className={dragHandle}
          aria-label="Move opening hours card. Drag it, or use the arrow keys."
          title="Drag to move"
          onKeyDown={handleGripKeyDown}
        />
        {(pos.x !== 0 || pos.y !== 0) && (
          <button
            type="button"
            className={resetBtn}
            onClick={resetPos}
            aria-label="Reset card position"
            title="Reset position"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
          </button>
        )}
        <h2 className={heading}>Opening Hours</h2>
        <div
          className={hoursTabs}
          role="tablist"
          aria-label="Select office type"
        >
          {schedules.map((item, index) => (
            <button
              key={item.id}
              id={`hours-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={item.id === activeId}
              aria-controls="hours-panel"
              tabIndex={item.id === activeId ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={
                item.id === activeId
                  ? `${hoursTab} ${hoursTabActive}`
                  : hoursTab
              }
              onClick={() => setActiveId(item.id)}
            >
              {splitLabel(item.tabLabel).main}
              {splitLabel(item.tabLabel).sub && (
                <small>{splitLabel(item.tabLabel).sub}</small>
              )}
            </button>
          ))}
        </div>
        <div
          key={activeSchedule.id}
          id="hours-panel"
          className={hoursPanel}
          role="tabpanel"
          aria-labelledby={`hours-tab-${activeSchedule.id}`}
          aria-live="polite"
        >
          <span className={hoursIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 14" />
            </svg>
          </span>
          <div className={hoursInfo}>
            <p className={hoursTitle}>{activeSchedule.title}</p>
            <p className={hoursDays}>{activeSchedule.days}</p>
            <p className={hoursTime}>
              {activeSchedule.time.split(' - ').map((part, i, arr) => (
                <React.Fragment key={part}>
                  <span>{i < arr.length - 1 ? `${part} -` : part}</span>{' '}
                </React.Fragment>
              ))}
            </p>
          </div>
        </div>
        <div className={layoutContainer}>
          <Image className={layoutImage} src={layoutImg} alt="layout" />
        </div>
        {/* <div className={taglineFooter}>
          <Link href="#regional-locations">
            <Image src={arrowIcon} alt="" />
            See our regional locations on the map
          </Link>
        </div> */}
      </div>
    </div>
  );
};

export default Map;
