import React from 'react';
import { resolveAssetUrl } from '../../utils/assets';
import { sanitizeExternalUrl } from '../../utils/sanitize';

const Footer = ({ personal, footer, onDownloadResume, onSectionClick, onOpenAdmin }) => {
  const handleLogoClick = (e) => {
    e.preventDefault();
    onSectionClick('#home');
  };

  const email = personal?.email || 'naveds3@gmail.com';
  const linkedinUrl = sanitizeExternalUrl(personal?.linkedinUrl || 'https://www.linkedin.com/in/naved-siddiqui-16b8981a/') || '#';
  const cvUrl = resolveAssetUrl(personal?.cvUrl) || 'assets/Naved%20Siddiqui%20-%20Product%20Lead_Business%20Analyst.pdf';

  return (
    <footer>
      <div className="footer-container">
        <a href="#home" className="footer-logo" onClick={handleLogoClick}>
          <span>{footer?.logoHighlight || 'N'}</span>{footer?.logoRest || 'S.'}
        </a>
        <div className="footer-socials">
          <a href={`mailto:${email}`} className="social-link" title={`Email ${personal?.name || 'Naved'}`}>
            <i className="fa-solid fa-envelope"></i>
          </a>
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="social-link" title="LinkedIn Profile">
            <i className="fa-brands fa-linkedin"></i>
          </a>
          <a
            href={cvUrl}
            onClick={(e) => {
              e.preventDefault();
              onDownloadResume();
            }}
            className="social-link"
            title="Download Resume"
          >
            <i className="fa-solid fa-file-pdf"></i>
          </a>
          {onOpenAdmin && (
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onOpenAdmin();
              }}
              className="social-link"
              title="Admin Portal"
              aria-label="Admin Portal"
              style={{ opacity: 0.55 }}
            >
              <i className="fa-solid fa-lock"></i>
            </a>
          )}
        </div>
        <div className="footer-copy">
          &copy; {new Date().getFullYear()} {footer?.copyrightName || personal?.name || 'Naved Siddiqui'}. {footer?.copyrightSuffix || 'All rights & information reserved.'}<br />
          {footer?.tagline || 'Built from concept to deployment using AI. As a Product Lead, I focus on vision and execution—leveraging cutting-edge technology to turn ideas into reality without needing to write a single line of code.'}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
