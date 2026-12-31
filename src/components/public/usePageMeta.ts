import { useEffect } from 'react';

export const SITE_ORIGIN = 'https://www.getlumora.in';

const tag = <T extends HTMLElement>(selector: string, create: () => T) => {
  const found = document.head.querySelector<T>(selector);
  if (found) return found;
  const element = create();
  document.head.appendChild(element);
  return element;
};
const meta = (attribute: 'name' | 'property', key: string) =>
  tag(`meta[${attribute}="${key}"]`, () => {
    const element = document.createElement('meta');
    element.setAttribute(attribute, key);
    return element;
  });

/**
 * Title, description, canonical URL and share tags for one public route. Leaving the page puts index.html's
 * own values back, so signed-in screens never inherit them. A `null` path marks the page noindex instead.
 */
export function usePageMeta(title: string, description: string, path: string | null) {
  useEffect(() => {
    const fields = [
      [meta('name', 'description'), description],
      [meta('property', 'og:title'), title],
      [meta('property', 'og:description'), description],
      [meta('property', 'og:url'), `${SITE_ORIGIN}${path ?? '/'}`],
    ] as const;
    const previous = fields.map(([element]) => element.getAttribute('content'));
    const previousTitle = document.title;
    document.title = title;
    fields.forEach(([element, value]) => element.setAttribute('content', value));

    let extra: HTMLElement;
    if (path === null) {
      extra = meta('name', 'robots');
      extra.setAttribute('content', 'noindex');
    } else {
      extra = tag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }));
      extra.setAttribute('href', `${SITE_ORIGIN}${path}`);
    }

    return () => {
      document.title = previousTitle;
      fields.forEach(([element], index) => element.setAttribute('content', previous[index] ?? ''));
      extra.remove();
    };
  }, [title, description, path]);
}
