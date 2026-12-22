import { useLocation, type To } from 'react-router-dom';
import { hasEnglishPage, isEnglishPath, toEnglishPath } from '@/shared/config/routes';

const localizePath = (path: string) =>
  path.startsWith('/') && !isEnglishPath(path) && hasEnglishPage(path) ? toEnglishPath(path) : path;

export function useLocalizedTo(to: To): To {
  const { pathname } = useLocation();
  if (!isEnglishPath(pathname)) return to;
  if (typeof to !== 'string') {
    return to.pathname ? { ...to, pathname: localizePath(to.pathname) } : to;
  }
  const suffixStart = to.search(/[?#]/);
  if (suffixStart === -1) return localizePath(to);
  return `${localizePath(to.slice(0, suffixStart))}${to.slice(suffixStart)}`;
}
