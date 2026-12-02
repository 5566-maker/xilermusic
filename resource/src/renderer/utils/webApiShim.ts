import { isElectron } from '@/utils';

export const installWebApiShim = (): void => {
  if (isElectron || typeof window.api?.lxMusicHttpRequest === 'function') return;

  const controllers = new Map<string, AbortController>();
  const api = {
    ...window.api,
    lxMusicHttpRequest: async (request: { url: string; options: any; requestId: string }) => {
      const controller = new AbortController();
      controllers.set(request.requestId, controller);
      try {
        const response = await fetch('/lx-http', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
          signal: controller.signal
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.code === 502) {
          throw new Error(result?.msg || String(response.status));
        }
        if (result === null) throw new Error('Invalid LX HTTP response');
        return result;
      } finally {
        if (controllers.get(request.requestId) === controller) controllers.delete(request.requestId);
      }
    },
    lxMusicHttpCancel: async (requestId: string): Promise<void> => {
      controllers.get(requestId)?.abort();
      controllers.delete(requestId);
    }
  };
  window.api = api as typeof window.api;
};
