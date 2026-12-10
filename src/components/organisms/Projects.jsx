import React from 'react';
import { Box, Typography } from '@mui/material';
import ProjectCard from '../molecules/ProjectCard';
import NotableProjectCard from '../molecules/NotableProjectCard';

const Projects = ({ mainProjects = [], notableProjects, sectionMeta, onViewCaseStudy }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <section id="projects" className="projects-section reveal active">
        <Box className="section-header" sx={{ textAlign: 'left', mb: '2.5rem' }}>
          <Typography variant="h2" className="section-title" sx={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
            {sectionMeta?.title || 'Key Projects'}
          </Typography>
        </Box>

        {mainProjects.map((project, idx) => (
          <ProjectCard
            key={project.id || idx}
            id={project.id}
            title={project.title}
            category={project.category}
            date={project.date}
            banner={project.banner}
            logo={project.logo}
            illustration={project.illustration}
            description={project.description}
            bullets={project.bullets}
            initiatives={project.initiatives}
            onViewCaseStudy={onViewCaseStudy}
          />
        ))}
      </section>

      {/* Section: Other Notable Projects */}
      {notableProjects && (
        <section id="other-projects" className="projects-section reveal active">
          <Box className="section-header" sx={{ textAlign: 'left', mb: '2.5rem' }}>
            <Typography variant="h2" className="section-title" sx={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
              {sectionMeta?.notableTitle || 'Other Notable Projects'}
            </Typography>
          </Box>

          <Box className="additional-projects-section" sx={{ mt: '3rem' }}>
            {/* E-Commerce Group */}
            <Box className="project-group-container" sx={{ mb: '4.5rem' }}>
              <Typography
                variant="h4"
                sx={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  color: 'var(--accent)',
                  mb: '2rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  textAlign: 'left'
                }}
              >
                <i className="fa-solid fa-cart-shopping"></i> {sectionMeta?.ecommerceTitle || 'E-Commerce Engagements'}
              </Typography>
              <Box className="contributions-grid" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: '1.25rem' }}>
                {(notableProjects.ecommerce || []).map((project, idx) => (
                  <NotableProjectCard
                    key={idx}
                    icon={project.icon}
                    title={project.title}
                    date={project.date}
                    desc={project.desc}
                  />
                ))}
              </Box>
            </Box>

            {/* Enterprise / Gov Group */}
            <Box className="project-group-container">
              <Typography
                variant="h4"
                sx={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  color: 'var(--accent)',
                  mb: '2rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  textAlign: 'left'
                }}
              >
                <i className="fa-solid fa-folder-open"></i> {sectionMeta?.enterpriseTitle || 'Enterprise & Public Sector Initiatives'}
              </Typography>
              <Box className="contributions-grid" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: '1.25rem' }}>
                {(notableProjects.enterprise || []).map((project, idx) => (
                  <NotableProjectCard
                    key={idx}
                    icon={project.icon}
                    title={project.title}
                    date={project.date}
                    desc={project.desc}
                    tags={project.tags}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </section>
      )}
    </Box>
  );
};

export default Projects;
