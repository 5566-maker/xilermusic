import { isElectron } from '@/utils';

export const installWebApiShim = (): void => {
  if (isElectron || typeof window.api?.lxMusicHttpRequest === 'function') return;

  const controllers = new Map<string, AbortController>();
  const lxMusicHttpRequest = async (request: { url: string; options: any; requestId: string }) => {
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
  };
  // Web 版文件选择：替代桌面版的系统文件对话框，返回 { name, content }，取消返回 null
  const pickTextFile = (
    accept: string
  ): Promise<{ name: string; content: string } | null> =>
    new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept;
      input.style.display = 'none';
      let settled = false;
      const done = (value: { name: string; content: string } | null) => {
        if (settled) return;
        settled = true;
        input.remove();
        resolve(value);
      };
      input.addEventListener('cancel', () => done(null));
      input.addEventListener('change', async () => {
        const file = input.files?.[0];
        if (!file) return done(null);
        try {
          done({ name: file.name, content: await file.text() });
        } catch {
          done(null);
        }
      });
      document.body.appendChild(input);
      input.click();
    });
  const api = {
    ...window.api,
    lxMusicHttpRequest,
    lxMusicHttpCancel: async (requestId: string): Promise<void> => {
      controllers.get(requestId)?.abort();
      controllers.delete(requestId);
    },
    importMusicSourcePlugin: async () => pickTextFile('.js,.txt,text/javascript,text/plain'),
    importCustomApiPlugin: async () => pickTextFile('.json,application/json'),
    fetchMusicSourcePlugin: async (url: string) => {
      const result = await lxMusicHttpRequest({
        url,
        options: { method: 'GET' },
        requestId: `fetch-plugin-${Date.now()}`
      });
      if (result.statusCode < 200 || result.statusCode >= 300) {
        throw new Error(`HTTP ${result.statusCode}`);
      }
      const content =
        typeof result.body === 'string' ? result.body : JSON.stringify(result.body);
      let name = 'remote-source.js';
      try {
        name =
          decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop() || '') ||
          name;
      } catch {}
      return { name, content, url };
    }
  };
  window.api = api as typeof window.api;
};
