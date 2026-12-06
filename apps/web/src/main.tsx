import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { hydrate, type DehydratedState } from '@tanstack/react-query';
import { App, queryClient } from './app/App';
import { AppRouter, createAppRouter } from './app/providers/router';
import {
  CLIENT_RENDER_ATTRIBUTE,
  PRERENDERED_PATH_ATTRIBUTE,
  QUERY_STATE_ELEMENT_ID,
} from './shared/config/prerender';
import { beginHydration, endHydration, isStaleChunkError, reloadForStaleChunk } from './shared/lib';
import './app/styles/index.css';

const container = document.getElementById('root')!;
const documentElement = document.documentElement;
const queryState = document.getElementById(QUERY_STATE_ELEMENT_ID)?.textContent;
if (queryState) {
  try {
    hydrate(queryClient, JSON.parse(queryState) as DehydratedState);
  } catch {
    // Ignore malformed dehydrated state and let queries fetch on the client.
  }
}
const canHydrate =
  container.getAttribute(PRERENDERED_PATH_ATTRIBUTE) === window.location.pathname &&
  !documentElement.hasAttribute(CLIENT_RENDER_ATTRIBUTE);

if (canHydrate) {
  beginHydration();
} else {
  container.replaceChildren();
  documentElement.removeAttribute(CLIENT_RENDER_ATTRIBUTE);
}

async function start() {
  try {
    const router = await createAppRouter({ hydrate: canHydrate });
    const app = (
      <StrictMode>
        <App>
          <AppRouter router={router} />
        </App>
      </StrictMode>
    );

    if (canHydrate) {
      hydrateRoot(container, app);
    } else {
      createRoot(container).render(app);
    }
  } catch (error) {
    endHydration();
    if (isStaleChunkError(error) && reloadForStaleChunk()) return;
    if (!canHydrate) return;
    container.replaceChildren();
    const fallbackRouter = await createAppRouter({ hydrate: false });
    createRoot(container).render(
      <StrictMode>
        <App>
          <AppRouter router={fallbackRouter} />
        </App>
      </StrictMode>,
    );
  }
}

start().catch(() => undefined);
