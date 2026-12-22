import { Link as RouterLink, type LinkProps } from 'react-router-dom';
import { useLocalizedTo } from './use-localized-to';

export function Link({ to, ...props }: LinkProps) {
  return <RouterLink to={useLocalizedTo(to)} {...props} />;
}
