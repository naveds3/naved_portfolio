import React, { useEffect } from 'react';
import DashboardTemplate from './DashboardTemplate';
import Hero from '../organisms/Hero';
import Expertise from '../organisms/Expertise';
import Summary from '../organisms/Summary';
import Career from '../organisms/Career';
import Projects from '../organisms/Projects';
import Skills from '../organisms/Skills';
import Education from '../organisms/Education';
import Contact from '../organisms/Contact';

const PortfolioPage = ({
  portfolioData,
  themeMode,
  onToggleTheme,
  activeSection,
  setActiveSection,
  onSectionClick,
  onEmailCta,
  onDownloadResume,
  onViewCaseStudy,
  onPreview,
  onOpenAdmin,
}) => {
  // Scroll Spy runs cleanly AFTER all portfolio sections are mounted in the DOM
  useEffect(() => {
    if (!portfolioData) return;

    const sections = document.querySelectorAll('section');

    const handleScroll = () => {
      const isAtTop = window.scrollY < 50;
      const isAtBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;

      if (isAtTop) {
        setActiveSection('#home');
        return;
      }

      if (isAtBottom) {
        setActiveSection('#contact');
        return;
      }

      const focusPoint = window.innerHeight * 0.7;
      let currentActive = null;

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= focusPoint && rect.bottom >= focusPoint) {
          currentActive = `#${section.getAttribute('id')}`;
        }
      });

      if (currentActive) {
        setActiveSection(currentActive);
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [portfolioData, setActiveSection]);

  return (
    <DashboardTemplate
      view="portfolio"
      personal={portfolioData?.personal}
      footer={portfolioData?.footer}
      themeMode={themeMode}
      onToggleTheme={onToggleTheme}
      activeSection={activeSection}
      onSectionClick={onSectionClick}
      onDownloadResume={onDownloadResume}
      onOpenAdmin={onOpenAdmin}
      portfolioContent={
        <>
          <Hero
            personal={portfolioData?.personal}
            onEmailCta={onEmailCta}
            onDownloadResume={onDownloadResume}
          />
          <Expertise
            expertise={portfolioData?.expertise}
            sectionMeta={portfolioData?.expertiseSection}
          />
          <Summary summary={portfolioData?.summary} />
          <Career career={portfolioData?.career} onPreview={onPreview} />
          <Projects
            mainProjects={portfolioData?.mainProjects}
            notableProjects={portfolioData?.notableProjects}
            sectionMeta={portfolioData?.projectsSection}
            onViewCaseStudy={onViewCaseStudy}
          />
          <Skills skills={portfolioData?.skills} />
          <Education
            education={portfolioData?.education}
            certifications={portfolioData?.certifications}
            sectionMeta={portfolioData?.educationSection}
            onPreview={onPreview}
          />
          <Contact
            personal={portfolioData?.personal}
            contact={portfolioData?.contact}
            onEmailCta={onEmailCta}
          />
        </>
      }
    />
  );
};

export default PortfolioPage;
