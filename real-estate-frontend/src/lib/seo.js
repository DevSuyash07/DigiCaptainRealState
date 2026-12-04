// ---------------------------------------------------------------------------
// Document head for a single-page app.
//
// index.html ships one static title and no description, so every route looked
// identical to a crawler or a shared link. This hook writes the title, meta
// description, canonical URL, Open Graph / Twitter tags and optional JSON-LD
// for whichever route is on screen, and puts the defaults back when the route
// changes. Tags it creates are marked data-seo="1" so it only ever touches its
// own.
// ---------------------------------------------------------------------------

import { useEffect } from 'react';

export const DEFAULT_TITLE = 'NCRBRIX | Buy, Rent, Sell Real Estate & Properties in India';
export const DEFAULT_DESCRIPTION =
  'NCRBRIX is Delhi NCR’s property marketplace — buy, rent or sell flats, villas, plots and offices in Delhi, Noida, Greater Noida, Gurugram, Faridabad and Ghaziabad.';

const setNamedMeta = (name, content) => {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    tag.setAttribute('data-seo', '1');
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const setPropertyMeta = (property, content) => {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector(`meta[property="${property}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    tag.setAttribute('data-seo', '1');
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const setCanonical = (href) => {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    if (tag && tag.getAttribute('data-seo') === '1') tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', 'canonical');
    tag.setAttribute('data-seo', '1');
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
};

const setJsonLd = (data) => {
  if (typeof document === 'undefined') return;
  const existing = document.head.querySelector('script[data-seo-jsonld="1"]');
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const tag = existing || document.createElement('script');
  tag.setAttribute('type', 'application/ld+json');
  tag.setAttribute('data-seo-jsonld', '1');
  tag.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(tag);
};

const absoluteUrl = (path) => {
  if (typeof window === 'undefined' || !window.location) return '';
  if (!path) return '';
  try {
    return new URL(path, window.location.origin).toString();
  } catch (e) {
    return '';
  }
};

/**
 * @param {{title?: string, description?: string, canonicalPath?: string, jsonLd?: object}} seo
 */
export function useDocumentMeta(seo) {
  const title = (seo && seo.title) || DEFAULT_TITLE;
  const description = (seo && seo.description) || DEFAULT_DESCRIPTION;
  const canonicalPath = (seo && seo.canonicalPath) || '';
  const jsonLd = (seo && seo.jsonLd) || null;
  // Serialised so a fresh object literal on every render does not re-run this.
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = title;
    setNamedMeta('description', description);
    setPropertyMeta('og:title', title);
    setPropertyMeta('og:description', description);
    setPropertyMeta('og:type', 'website');
    setPropertyMeta('og:site_name', 'NCRBRIX');
    setNamedMeta('twitter:card', 'summary_large_image');
    setNamedMeta('twitter:title', title);
    setNamedMeta('twitter:description', description);

    const canonical = absoluteUrl(canonicalPath);
    setCanonical(canonical);
    if (canonical) setPropertyMeta('og:url', canonical);

    setJsonLd(jsonLdKey ? JSON.parse(jsonLdKey) : null);
  }, [title, description, canonicalPath, jsonLdKey]);
}

export default useDocumentMeta;
