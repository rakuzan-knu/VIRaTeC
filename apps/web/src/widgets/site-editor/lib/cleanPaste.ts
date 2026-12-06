const REMOVED_SELECTOR =
  'style, script, meta, link, title, xml, iframe, object, embed, svg, math, form, input, textarea, select, button, template, base';
const NORMAL_WEIGHT = /font-weight:\s*(normal|[1-4]00)/i;
const BOLD_WEIGHT = /font-weight:\s*(bold|[6-9]00)/i;
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const URL_ATTRS = [
  'href',
  'src',
  'action',
  'formaction',
  'xlink:href',
  'srcdoc',
  'poster',
  'data',
  'ping',
];

const isSafeUrl = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed, 'https://example.invalid');
    return SAFE_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
};

const unwrap = (element: Element) => element.replaceWith(...element.childNodes);

export const cleanPastedHtml = (html: string) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll(REMOVED_SELECTOR).forEach((element) => element.remove());

  const comments = doc.createTreeWalker(doc.body, NodeFilter.SHOW_COMMENT);
  const found: Node[] = [];
  for (let node = comments.nextNode(); node; node = comments.nextNode()) found.push(node);
  found.forEach((node) => node.parentNode?.removeChild(node));

  doc.querySelectorAll('b, strong').forEach((element) => {
    const isDocsWrapper = element.id.startsWith('docs-internal-guid');
    if (isDocsWrapper || NORMAL_WEIGHT.test(element.getAttribute('style') ?? '')) unwrap(element);
  });
  doc.querySelectorAll('span').forEach((element) => {
    if (!BOLD_WEIGHT.test(element.getAttribute('style') ?? '')) return;
    const strong = doc.createElement('strong');
    strong.append(...element.childNodes);
    element.replaceWith(strong);
  });
  doc.querySelectorAll('[style], [class], [id], [lang], [dir], [srcset]').forEach((element) => {
    for (const name of ['style', 'class', 'id', 'lang', 'dir', 'srcset']) {
      element.removeAttribute(name);
    }
  });
  doc.body.querySelectorAll('*').forEach((element) => {
    for (const attr of Array.from(element.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) {
        element.removeAttribute(attr.name);
      } else if (URL_ATTRS.includes(attr.name.toLowerCase()) && !isSafeUrl(attr.value)) {
        element.removeAttribute(attr.name);
      }
    }
  });
  return doc.body.innerHTML;
};
