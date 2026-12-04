import { ROUTES } from '@/shared/config/routes';

export interface AuthNavigationState {
  from?: string;
  email?: string;
  addAccount?: boolean;
}

const AUTH_RETURN_STORAGE_KEY = 'viratec:authReturnTo';

const AUTH_PATHS = new Set<string>([
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.VERIFY_EMAIL,
]);

const isSafeInternalPath = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.startsWith('/') &&
  !value.startsWith('//') &&
  !value.startsWith('/\\');

const pathnameOf = (path: string) => path.split(/[?#]/, 1)[0] ?? path;

const isReturnablePath = (value: unknown): value is string =>
  isSafeInternalPath(value) && !AUTH_PATHS.has(pathnameOf(value));

export const readAuthNavigationState = (state: unknown): AuthNavigationState => {
  if (typeof state !== 'object' || state === null) return {};
  const record = state as Record<string, unknown>;
  return {
    from: isSafeInternalPath(record.from) ? record.from : undefined,
    email: typeof record.email === 'string' ? record.email : undefined,
    addAccount: record.addAccount === true ? true : undefined,
  };
};

export const rememberAuthReturnPath = (pathname: string, search = '', hash = '') => {
  if (AUTH_PATHS.has(pathname)) return;
  const fullPath = `${pathname}${search}${hash}`;
  if (!isReturnablePath(fullPath)) return;
  try {
    sessionStorage.setItem(AUTH_RETURN_STORAGE_KEY, fullPath);
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
};

export const getAuthReturnPath = (state?: unknown): string => {
  const { from } = readAuthNavigationState(state);
  if (isReturnablePath(from)) return from;
  try {
    const stored = sessionStorage.getItem(AUTH_RETURN_STORAGE_KEY);
    if (isReturnablePath(stored)) return stored;
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
  return ROUTES.HOME;
};
