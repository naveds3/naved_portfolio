import React, { useState, useEffect, useRef } from 'react';
import { resolveAssetUrl } from '../../utils/assets';
import { sanitizeExternalUrl } from '../../utils/sanitize';

/**
 * ANIMATION CONSTANTS
 * ANIM_THRESHOLD  – virtual scroll px to complete the entrance animation
 * POST_LOCK_COUNT – extra downward scroll events to absorb after animation before unlocking
 */
const ANIM_THRESHOLD  = 600;
const POST_LOCK_COUNT = 2;

// Detect mobile/touch devices — skip the scroll-lock animation on small/tablet screens
const isMobile = () => window.innerWidth <= 1024;

const Hero = ({ personal, onEmailCta, onDownloadResume }) => {
  const heroRef  = useRef(null);
  const imageRef = useRef(null);

  const shouldSkipAnimation = () => {
    return isMobile() || (window.location.hash && window.location.hash !== '#home');
  };

  // On mobile/deep-link: start at progress = 1 (animation already complete) to skip scroll lock
  const [virtualScroll, setVirtualScroll] = useState(() => shouldSkipAnimation() ? ANIM_THRESHOLD : 0);
  const [offsets, setOffsets]             = useState({ dx: 0, dy: 0 });
  const [isInitialized, setIsInitialized] = useState(false);

  // Mutable refs used inside event handlers to avoid stale-closure issues
  const virtualScrollRef = useRef(shouldSkipAnimation() ? ANIM_THRESHOLD : 0);
  const isLockedRef      = useRef(!shouldSkipAnimation());
  const postLockCount    = useRef(0);
  const touchStartY      = useRef(0);

  // ─── 1. Measure image offsets to know how far to translate it ──────────
  useEffect(() => {
    const calculateOffsets = () => {
      if (!imageRef.current || !heroRef.current) return;

      // Temporarily clear transform so getBoundingClientRect returns layout pos
      const saved = imageRef.current.style.transform;
      imageRef.current.style.transform = 'none';
      const rect = imageRef.current.getBoundingClientRect();
      imageRef.current.style.transform = saved;

      const imageCenterX = rect.left + rect.width  / 2;
      const imageCenterY = rect.top  + rect.height / 2;

      const rootStyle = window.getComputedStyle(document.documentElement);
      const mainPaddingTop = parseInt(rootStyle.getPropertyValue('--main-padding-top')) || 0;

      const viewportWidth  = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // In the stacked mobile layout, translation is disabled
      if (isMobile()) {
        setOffsets({ dx: 0, dy: 0 });
        setVirtualScroll(ANIM_THRESHOLD);
        setIsInitialized(true);
        return;
      }

      const dx = (viewportWidth / 2) - imageCenterX;
      const dy = ((viewportHeight - mainPaddingTop) / 2) - (imageCenterY - mainPaddingTop);

      setOffsets({ dx, dy });
      setIsInitialized(true);
    };

    const timer = setTimeout(calculateOffsets, 100);
    window.addEventListener('resize', calculateOffsets);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculateOffsets);
    };
  }, []);

  // ─── 2. Virtual-scroll engine + page-lock ─────────────────────────────
  useEffect(() => {
    // Skip scroll lock on mobile or when hash requires it — no virtual scroll needed
    if (shouldSkipAnimation()) return;

    const unlock = () => {
      isLockedRef.current = false;
      document.documentElement.style.overflow = '';
      document.body.style.overflow             = '';
      // Wait one frame for the overflow change to take effect, then sync scroll position
      requestAnimationFrame(() => {
        window.scrollTo({ top: ANIM_THRESHOLD, behavior: 'instant' });
      });
    };

    const onWheel = (e) => {
      if (!isLockedRef.current) return;
      e.preventDefault();

      const currentProgress = virtualScrollRef.current / ANIM_THRESHOLD;

      if (currentProgress < 1) {
        // Drive animation forward (or back if user scrolls up)
        virtualScrollRef.current = Math.max(0, virtualScrollRef.current + e.deltaY);
        setVirtualScroll(virtualScrollRef.current);
      } else {
        // Animation done — count extra downward events then unlock
        if (e.deltaY > 0) {
          postLockCount.current += 1;
          if (postLockCount.current >= POST_LOCK_COUNT) unlock();
        }
      }
    };

    const onTouchStart = (e) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (!isLockedRef.current) return;
      e.preventDefault();

      const deltaY = touchStartY.current - e.touches[0].clientY;
      touchStartY.current = e.touches[0].clientY;

      const currentProgress = virtualScrollRef.current / ANIM_THRESHOLD;

      if (currentProgress < 1) {
        virtualScrollRef.current = Math.max(0, virtualScrollRef.current + deltaY);
        setVirtualScroll(virtualScrollRef.current);
      } else {
        if (deltaY > 5) {
          postLockCount.current += 1;
          if (postLockCount.current >= POST_LOCK_COUNT) unlock();
        }
      }
    };

    // Unlock dynamically if screen is resized below tablet threshold
    const handleResize = () => {
      if (isMobile()) {
        unlock();
      }
    };

    // Lock the page immediately on mount
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow             = 'hidden';

    window.addEventListener('wheel',      onWheel,      { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true  });
    window.addEventListener('touchmove',  onTouchMove,  { passive: false });
    window.addEventListener('resize',     handleResize);

    return () => {
      window.removeEventListener('wheel',      onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove',  onTouchMove);
      window.removeEventListener('resize',     handleResize);
      document.documentElement.style.overflow = '';
      document.body.style.overflow             = '';
    };
  }, []);

  // ─── 3. Derived animation values ──────────────────────────────────────
  const progress = Math.min(virtualScroll / ANIM_THRESHOLD, 1);

  // Image: scale 1.6→1.0, translate from screen-centre to final layout pos
  const scale      = 1 + 0.6 * (1 - progress);
  const translateX = offsets.dx * (1 - progress);
  const translateY = offsets.dy * (1 - progress);

  const imageStyle = {
    transform : `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
    animation : 'none',
    transition: 'none',
  };

  // Text: fade in + slide up from below
  const contentStyle = {
    opacity      : progress,
    transform    : `translate3d(0, ${50 * (1 - progress)}px, 0)`,
    pointerEvents: progress < 0.2 ? 'none' : 'auto',
    animation    : 'none',
    transition   : 'none',
  };

  // Scroll indicator fades out as animation starts
  const indicatorOpacity = Math.max(1 - progress * 4, 0);

  if (!personal) return null;

  return (
    /* Wrapper gives the sticky section room inside the scroll container */
    <div
      className="hero-scroll-wrapper"
      style={{ height: isMobile() ? 'auto' : `calc(${ANIM_THRESHOLD}px + 100vh)`, position: 'relative', zIndex: 10 }}
    >
      <section
        id="home"
        className="hero"
        ref={heroRef}
        style={{
          opacity   : isInitialized ? 1 : 0,
          transition: 'opacity 0.4s ease-in-out',
          position  : 'sticky',
          top       : 'var(--main-padding-top)',
          height    : 'calc(100vh - var(--main-padding-top))',
          maxHeight : 'calc(100vh - var(--main-padding-top))',
          minHeight : 'auto',
          overflow  : 'hidden',
          zIndex    : 10,
        }}
      >
        {/* ── Hero Text ── */}
        <div className="hero-content" style={contentStyle}>
          <span className="hero-intro">{personal.intro || 'Welcome to my Portfolio'}</span>
          <h1 className="hero-name">{personal.name}</h1>
          <div className="hero-title">
            {(personal.title || '').split('|').map((part, idx, arr) => (
              <React.Fragment key={idx}>
                {part.trim()}
                {idx < arr.length - 1 && <> <span>|</span> </>}
              </React.Fragment>
            ))}
          </div>

          <div className="hero-location">
            <i className="fa-solid fa-location-dot" style={{ color: 'var(--accent)' }}></i> {personal.location}
          </div>

          <div className="badge-container">
            {(personal.badges || []).map((badge, idx) => (
              <div className="badge" key={idx}>
                <i className={badge.icon}></i> {badge.text}
              </div>
            ))}
          </div>

          <p className="hero-desc">
            {(personal.bio || '').split('\n').filter(Boolean).map((para, idx, arr) => (
              <React.Fragment key={idx}>
                {para}
                {idx < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </p>

          <div className="hero-cta">
            <a
              href={`mailto:${personal.email}`}
              onClick={onEmailCta}
              className="btn btn-primary"
              id="email-cta"
            >
              <i className="fa-solid fa-envelope"></i> {personal.email}
            </a>
            <a
              href={sanitizeExternalUrl(personal.linkedinUrl) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              id="linkedin-cta"
            >
              <i className="fa-brands fa-linkedin"></i> LinkedIn
            </a>
            <a
              href={resolveAssetUrl(personal.cvUrl)}
              onClick={(e) => { e.preventDefault(); onDownloadResume(); }}
              className="btn btn-secondary"
              id="cv-cta"
            >
              <i className="fa-solid fa-file-pdf"></i> Download Resume
            </a>
          </div>

          {/* Info Bar */}
          <div className="hero-infobar">
            {(personal.stats || []).map((stat, statIdx) => {
              const id = stat.id || `stat-${statIdx}`;
              const isExperience = id === 'experience';
              const isProjects = id === 'projects';
              const inlineClass = isExperience
                ? 'experience-inline'
                : isProjects
                ? 'projects-inline'
                : 'domains-inline';
              const defaultIcons = isExperience
                ? ['fa-solid fa-briefcase']
                : isProjects
                ? ['fa-solid fa-warehouse', 'fa-solid fa-gem', 'fa-solid fa-store', 'fa-solid fa-file-medical', 'fa-solid fa-landmark']
                : ['fa-solid fa-truck-ramp-box', 'fa-solid fa-cart-shopping', 'fa-solid fa-landmark'];

              return (
                <div className="info-item" id={`${id}-stat`} tabIndex={0} key={id}>
                  <span className="info-val">{stat.value}</span>
                  <span className="info-label">
                    {stat.label}{' '}
                    <i className="fa-solid fa-chevron-down" style={{ fontSize: '0.7rem', marginLeft: '2px', opacity: 0.7 }}></i>
                  </span>
                  <div className={inlineClass}>
                    {(stat.details || []).map((detail, dIdx) => {
                      const iconClass = defaultIcons[dIdx] || defaultIcons[0];
                      const btnClass = isExperience
                        ? `experience-btn ${dIdx === 0 ? 'tarento-btn' : 'grey-btn'}`
                        : isProjects
                        ? 'project-btn'
                        : 'domain-btn';
                      return (
                        <span className={btnClass} key={dIdx}>
                          <i className={iconClass}></i> {detail}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Profile Image ── */}
        <div className="hero-image-container" ref={imageRef} style={imageStyle}>
          <div className="profile-glow"></div>
          <div className="profile-frame">
            <img
              src={resolveAssetUrl(personal.avatar)}
              alt={`${personal.name} portrait`}
              id="profile-img"
              decoding="async"
              fetchpriority="high"
            />
          </div>
        </div>

        {/* ── Scroll Indicator ── */}
        <div
          className="hero-scroll-indicator"
          style={{
            opacity      : indicatorOpacity,
            pointerEvents: indicatorOpacity < 0.1 ? 'none' : 'auto',
            transition   : 'opacity 0.2s ease-out',
          }}
        >
          <span className="scroll-indicator-text">Scroll Down to Explore</span>
          <div className="scroll-indicator-mouse">
            <div className="mouse-wheel"></div>
          </div>
          <i className="fa-solid fa-chevron-down scroll-indicator-chevron"></i>
        </div>
      </section>
    </div>
  );
};

export default Hero;
