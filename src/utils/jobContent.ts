const RESPONSIBILITY_MARKER = '\n\n### Trách nhiệm công việc\n';
const QUILL_HTML_TAG =
  /<(?:p|br|h[1-6]|ul|ol|li|strong|b|em|i|u|s|strike|a|blockquote|span)\b/i;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const plainTextToHtml = (value: string) => {
  const lines = value.split(/\r?\n/);
  const blocks: string[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push(`<ul>${listItems.join('')}</ul>`);
      listItems = [];
    }
  };

  for (const line of lines) {
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    if (bullet) {
      listItems.push(`<li>${escapeHtml(bullet[1])}</li>`);
      continue;
    }

    flushList();
    blocks.push(line.trim() ? `<p>${escapeHtml(line)}</p>` : '<p><br></p>');
  }

  flushList();
  return blocks.join('');
};

const normalizeContentPart = (value: string) =>
  QUILL_HTML_TAG.test(value) ? value : plainTextToHtml(value);

export const jobContentToHtml = (content?: string) => {
  if (!content) return '';

  const markerIndex = content.indexOf(RESPONSIBILITY_MARKER);
  if (markerIndex < 0) return normalizeContentPart(content);

  const overview = content.slice(0, markerIndex);
  const responsibilities = content.slice(markerIndex + RESPONSIBILITY_MARKER.length);
  return `${normalizeContentPart(overview)}<h2>Trách nhiệm công việc</h2>${normalizeContentPart(responsibilities)}`;
};

export const jobContentToPlainText = (content?: string) => {
  if (!content) return '';

  return content
    .replace(RESPONSIBILITY_MARKER, '\n\nTrách nhiệm công việc\n')
    .replace(/<li\b[^>]*>/gi, '• ')
    .replace(/<\/li\s*>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h[1-6]|ul|ol)\s*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};
