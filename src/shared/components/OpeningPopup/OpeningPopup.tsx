'use client';

import { usePathname } from 'next/navigation';
import { preload } from 'react-dom';
import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
} from 'lucide-react';

import styles from './OpeningPopup.module.scss';
import {
  POPUP_SIZES,
  popupImageUrl,
  popupSrcSet,
} from '@/shared/utils/popupImage';

type Promotion = {
  id: number;
  image: string;
};

type PopupApiItem = {
  id: number;
  serial_no?: string | number;
  image?: string;
};

const POPUP_API_URL = 'https://admin.grameenkalyan.com/api/popup-images';
const dismissalStorageKey = 'opening-popup-dismissed';
const AUTO_CLOSE_DELAY = 7000; // 7 seconds

const NO_PROMOTIONS: Promotion[] = [];

// sessionStorage block/error hole-o popup jeno close hoy
const isDismissed = () => {
  if (document.documentElement.hasAttribute('data-popup-dismissed')) return true;
  try {
    return Boolean(window.sessionStorage.getItem(dismissalStorageKey));
  } catch {
    return false;
  }
};

const markDismissed = () => {
  document.documentElement.setAttribute('data-popup-dismissed', '');
  try {
    window.sessionStorage.setItem(dismissalStorageKey, 'true');
  } catch {
    // storage blocked: attribute ta diyei popup hide hobe
  }
};

const OpeningPopup = ({
  initialPromotions = NO_PROMOTIONS,
}: {
  initialPromotions?: Promotion[];
}) => {
  const pathname = usePathname();
  // on "/" the popup is part of the server HTML, so the image starts loading immediately
  const openOnServer = pathname === '/' && initialPromotions.length > 0;

  // popup image ta <head> theke shuru-i dhora porbe (body-r shesh porjonto wait korbe na)
  if (openOnServer && typeof window === 'undefined') {
    preload(popupImageUrl(initialPromotions[0].image, 828), {
      as: 'image',
      imageSrcSet: popupSrcSet(initialPromotions[0].image),
      imageSizes: POPUP_SIZES,
      fetchPriority: 'high',
    });
  }

  const [isOpen, setIsOpen] = useState(openOnServer);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [promotions, setPromotions] = useState<Promotion[]>(
    openOnServer ? initialPromotions : NO_PROMOTIONS
  );
  const hasMultiplePromotions = promotions.length > 1;
  const touchStartX = useRef<number | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pathname !== '/' || isDismissed()) {
      setIsOpen(false);
      return undefined;
    }

    // popup data came with the page from the server -> open instantly
    if (initialPromotions.length > 0) {
      setPromotions(initialPromotions);
      setActiveSlide(0);
      setIsOpen(true);

      // baki slide gulo pore load hobe, jate prothom image er sathe bandwidth niye lorai na kore
      const warmTimer = window.setTimeout(() => {
        initialPromotions.slice(1).forEach((item) => {
          const img = new window.Image();
          img.srcset = popupSrcSet(item.image);
          img.sizes = POPUP_SIZES;
          img.src = popupImageUrl(item.image, 828);
        });
      }, 3000);

      return () => window.clearTimeout(warmTimer);
    }

    // fallback (server could not load popup data): fetch here, still no delay
    const controller = new AbortController();

    const loadPromotions = async () => {
      try {
        const response = await fetch(POPUP_API_URL, { signal: controller.signal });
        if (!response.ok) return;

        const result = await response.json();
        const items: Promotion[] = (Array.isArray(result?.data) ? (result.data as PopupApiItem[]) : [])
          .filter((item) => Boolean(item?.image))
          .sort((a, b) => Number(a.serial_no ?? 0) - Number(b.serial_no ?? 0))
          .map((item) => ({ id: item.id, image: item.image as string }));

        if (!items.length) return;

        setPromotions(items);
        setActiveSlide(0);
        setIsOpen(true);
      } catch {
        // API error or aborted: popup stays hidden
      }
    };

    loadPromotions();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Auto close popup after 7 seconds if user does not close it manually
  useEffect(() => {
    if (!isOpen) return undefined;

    const autoCloseTimer = window.setTimeout(() => {
      markDismissed();
      setIsOpen(false);
    }, AUTO_CLOSE_DELAY);

    return () => window.clearTimeout(autoCloseTimer);
  }, [isOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      if (mediaQuery.matches) setIsPaused(true);
    };

    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);

    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (!isOpen || isPaused || !hasMultiplePromotions) return undefined;

    const interval = window.setInterval(() => {
      setActiveSlide((currentSlide) => (currentSlide + 1) % promotions.length);
    }, 5500);

    return () => window.clearInterval(interval);
  }, [isOpen, isPaused, hasMultiplePromotions, promotions.length]);

  if (!isOpen || promotions.length === 0) return null;

  const closePopup = () => {
    markDismissed();
    setIsOpen(false);
  };

  const showPreviousSlide = () => {
    if (!hasMultiplePromotions) return;
    setActiveSlide((currentSlide) => (currentSlide - 1 + promotions.length) % promotions.length);
    setIsPaused(true);
  };

  const showNextSlide = () => {
    if (!hasMultiplePromotions) return;
    setActiveSlide((currentSlide) => (currentSlide + 1) % promotions.length);
    setIsPaused(true);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || !hasMultiplePromotions) return;

    const distance = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) < 40) return;

    if (distance > 0) {
      showPreviousSlide();
    } else {
      showNextSlide();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      closePopup();
      return;
    }

    if (hasMultiplePromotions && event.key === 'ArrowLeft') {
      event.preventDefault();
      showPreviousSlide();
      return;
    }

    if (hasMultiplePromotions && event.key === 'ArrowRight') {
      event.preventDefault();
      showNextSlide();
      return;
    }

    if (event.key === 'Tab') {
      const focusableElements = dialogRef.current?.querySelectorAll<HTMLButtonElement>(
        'button:not(:disabled)'
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  };

  return (
    <div
      className={styles.backdrop}
      data-popup-backdrop=""
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePopup();
      }}
    >
      <section
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Featured promotions"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className={`${styles.iconButton} ${styles.closeButton}`}
          data-popup-close=""
          onClick={closePopup}
          aria-label="Close promotions"
        >
          <X aria-hidden="true" />
        </button>

        <div
          className={styles.imageFrame}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={promotions[activeSlide].id}
            className={styles.promotionImage}
            src={popupImageUrl(promotions[activeSlide].image, 828)}
            srcSet={popupSrcSet(promotions[activeSlide].image)}
            sizes={POPUP_SIZES}
            alt={`Featured health promotion ${activeSlide + 1} of ${promotions.length}`}
            draggable={false}
            fetchPriority="high"
            decoding="async"
            onError={(event) => {
              const el = event.currentTarget;
              // optimized copy failed -> try the original image once
              if (!el.dataset.raw) {
                el.dataset.raw = '1';
                el.removeAttribute('srcset');
                el.src = promotions[activeSlide].image;
                return;
              }
              setPromotions((current) => current.filter((_, index) => index !== activeSlide));
              setActiveSlide(0);
            }}
          />

          {hasMultiplePromotions && (
            <>
              <button
                type="button"
                className={`${styles.iconButton} ${styles.previousButton}`}
                onClick={showPreviousSlide}
                aria-label="Previous promotion"
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.iconButton} ${styles.nextButton}`}
                onClick={showNextSlide}
                aria-label="Next promotion"
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {hasMultiplePromotions && (
          <div className={styles.controls}>
            <button
              type="button"
              className={`${styles.iconButton} ${styles.playButton}`}
              onClick={() => setIsPaused((paused) => !paused)}
              aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
            >
              {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </button>

            <div
              className={styles.pagination}
              role="group"
              aria-label="Choose a promotion"
            >
              {promotions.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`${styles.dot} ${index === activeSlide ? styles.activeDot : ''}`}
                  onClick={() => {
                    setActiveSlide(index);
                    setIsPaused(true);
                  }}
                  aria-label={`Show promotion ${index + 1}`}
                  aria-current={index === activeSlide ? 'true' : undefined}
                />
              ))}
            </div>

            <span className={styles.slideCount} aria-live="polite">
              {activeSlide + 1} / {promotions.length}
            </span>
          </div>
        )}

        <span
          className={styles.timer}
          style={{ animationDuration: `${AUTO_CLOSE_DELAY}ms` }}
          aria-hidden="true"
        />
      </section>
    </div>
  );
};

export default OpeningPopup;
