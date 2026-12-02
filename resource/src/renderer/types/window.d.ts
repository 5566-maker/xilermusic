export {};

declare global {
  interface Window {
    api: {
      lxMusicHttpRequest: (request: { url: string; options: any; requestId: string }) => Promise<any>;
      lxMusicHttpCancel: (requestId: string) => Promise<void>;
      importMusicSourcePlugin: () => Promise<{ name: string; content: string; path?: string } | null>;
      importCustomApiPlugin: () => Promise<{ name: string; content: string } | null>;
      fetchMusicSourcePlugin: (url: string) => Promise<{ name: string; content: string; url: string }>;
    };
    // naive-ui 全局组件实例（main.ts 挂载后可用）
    $message: any;
    $dialog: any;
    $notification: any;
    $loadingBar: any;
  }
}
