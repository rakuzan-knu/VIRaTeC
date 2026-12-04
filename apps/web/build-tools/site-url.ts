const CANONICAL_SITE_URL = 'https://viratec.knu.ua';

export const resolveSiteUrl = (explicitUrl: string | undefined) => {
  const siteUrl = explicitUrl || CANONICAL_SITE_URL;
  return new URL(siteUrl).origin;
};
