import { createRouter, createWebHashHistory } from 'vue-router';

import AppLayout from '@/layout/AppLayout.vue';
import homeRouter from '@/router/home';
import otherRouter from '@/router/other';

const routes = [
  {
    path: '/',
    component: AppLayout,
    children: [...homeRouter, ...otherRouter]
  }
];

const router = createRouter({
  routes,
  history: createWebHashHistory()
});

// 添加全局前置守卫
router.beforeEach((_to, _from, next) => {
  next();
});

// 添加全局后置钩子，记录页面访问
router.afterEach((to) => {
  const pageName = to.name?.toString() || to.path;
  // 使用setTimeout避免阻塞路由导航
  setTimeout(() => {
    console.log('pageName', pageName);
  }, 100);
});

export default router;
