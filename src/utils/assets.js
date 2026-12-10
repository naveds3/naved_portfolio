export function resolveAssetUrl(pathOrFile, prefix = '') {
  if (!pathOrFile || typeof pathOrFile !== 'string') return '';
  const trimmed = pathOrFile.trim();
  if (!trimmed) return '';

  // Block dangerous URI schemes (javascript:, vbscript:, data:, protocol-relative //)
  const normalized = trimmed.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
  if (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:') ||
    trimmed.startsWith('//')
  ) {
    return '';
  }

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  // Prevent directory traversal outside assets/
  if (trimmed.includes('..')) {
    return '';
  }

  if (prefix && !trimmed.startsWith(prefix)) {
    return `/${prefix}${trimmed}`;
  }
  if (trimmed.startsWith('assets/')) {
    return `/${trimmed}`;
  }
  return trimmed;
}
