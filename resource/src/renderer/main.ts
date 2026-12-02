import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-sans/700.css';
import '@fontsource/geist-mono/400.css';
import '@fontsource/geist-mono/500.css';
import './index.css';
import '@/assets/css/mobile.css';
import 'animate.css';
import 'remixicon/fonts/remixicon.css';
// Apple Liquid Glass 设计系统：放在所有基础样式之后，确保覆盖生效
import './styles/glass.css';

import { createApp } from 'vue';

import i18n from '@/../i18n/renderer';
import router from '@/router';
import pinia from '@/store';
import { seedDefaultLxSource } from '@/services/musicSource/seedDefaultLxSource';
import { installWebApiShim } from '@/utils/webApiShim';
import { isElectron } from '@/utils';

import App from './App.vue';
import directives from './directive';

// Web 端注册最小 Service Worker，使站点满足 PWA 可安装条件（#640/#382）
if (!isElectron && import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('[PWA] Service Worker 注册失败:', error);
    });
  });
}

installWebApiShim();

const app = createApp(App);

Object.keys(directives).forEach((key: string) => {
  app.directive(key, directives[key as keyof typeof directives]);
});

app.use(pinia);
seedDefaultLxSource();
app.use(router);
app.use(i18n as any);
app.mount('#app');
