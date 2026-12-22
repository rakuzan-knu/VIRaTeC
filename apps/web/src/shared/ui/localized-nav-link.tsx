import { NavLink as RouterNavLink, type NavLinkProps } from 'react-router-dom';
import { useLocalizedTo } from './use-localized-to';

export function NavLink({ to, ...props }: NavLinkProps) {
  return <RouterNavLink to={useLocalizedTo(to)} {...props} />;
}
