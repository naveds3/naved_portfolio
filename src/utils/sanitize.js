const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'UL',
  'OL',
  'LI',
  'DIV',
  'SPAN',
  'A',
]);

const FORBIDDEN_CONTAINER_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'SVG',
  'MATH',
  'TEMPLATE',
  'NOSCRIPT',
  'FORM',
  'TEXTAREA',
  'TITLE',
]);

const SAFE_CLASS_REGEX = /^[a-zA-Z0-9_\-\s]+$/;

export function sanitizeExternalUrl(url, { allowMailto = true, allowTel = false } = {}) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  // Strip control chars and whitespace tricks before protocol check
  const normalized = trimmed.replace(/[\u0000-\u0020]+/g, '').toLowerCase();

  if (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:')
  ) {
    return '';
  }

  if (normalized.startsWith('https://') || normalized.startsWith('http://')) {
    return trimmed;
  }
  if (allowMailto && normalized.startsWith('mailto:')) {
    return trimmed;
  }
  if (allowTel && normalized.startsWith('tel:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (!trimmed.includes(':')) {
    return trimmed;
  }
  return '';
}

function cleanNode(node, doc) {
  if (node.nodeType === Node.TEXT_NODE) {
    return doc.createTextNode(node.textContent || '');
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const tagName = node.tagName.toUpperCase();
  if (FORBIDDEN_CONTAINER_TAGS.has(tagName)) {
    return null;
  }

  if (!ALLOWED_TAGS.has(tagName)) {
    // Unwrap disallowed non-executable tags into a safe fragment of their children
    const frag = doc.createDocumentFragment();
    for (const child of Array.from(node.childNodes)) {
      const cleaned = cleanNode(child, doc);
      if (cleaned) frag.appendChild(cleaned);
    }
    return frag;
  }

  const el = doc.createElement(tagName.toLowerCase());

  // Copy only safe class attribute
  const cls = node.getAttribute('class');
  if (cls && SAFE_CLASS_REGEX.test(cls)) {
    el.setAttribute('class', cls.trim());
  }

  // Copy safe href on <a> tags
  if (tagName === 'A') {
    const safeHref = sanitizeExternalUrl(node.getAttribute('href') || '', { allowMailto: true });
    if (safeHref) {
      el.setAttribute('href', safeHref);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  }

  for (const child of Array.from(node.childNodes)) {
    const cleaned = cleanNode(child, doc);
    if (cleaned) el.appendChild(cleaned);
  }

  return el;
}

export function sanitizeHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    // Safe fallback if executed outside browser
    return dirtyHtml.replace(/[<>]/g, '');
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(dirtyHtml, 'text/html');
  const container = parsed.createElement('div');

  for (const child of Array.from(parsed.body.childNodes)) {
    const cleaned = cleanNode(child, parsed);
    if (cleaned) container.appendChild(cleaned);
  }

  return container.innerHTML;
}
