import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isMfaRequired, type SignInResponseDto } from '@viratec/contracts';
import { ROUTES } from '@/shared/config/routes';
import { getAuthReturnPath, readAuthNavigationState } from '../lib/authNavigation';
import { useSessionStore } from './store';
import { useStartSession } from './useStartSession';

export function useCompleteSignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const startSession = useStartSession();
  const requireSecondFactor = useSessionStore((state) => state.requireSecondFactor);

  return useCallback(
    (response: SignInResponseDto) => {
      const { addAccount } = readAuthNavigationState(location.state);
      const returnTo = getAuthReturnPath(location.state);
      if (isMfaRequired(response)) {
        requireSecondFactor();
        if (location.pathname !== ROUTES.LOGIN) {
          navigate(ROUTES.LOGIN, { replace: true, state: { from: returnTo, addAccount } });
        }
        return;
      }
      startSession(response.user);
      navigate(returnTo, { replace: true });
    },
    [location.pathname, location.state, navigate, requireSecondFactor, startSession],
  );
}
