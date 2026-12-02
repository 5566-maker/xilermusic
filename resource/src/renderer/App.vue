<template>
  <div class="app-container h-full w-full" :class="{ mobile: isMobile, noElectron: !isElectron }">
    <n-config-provider
      :theme="theme === 'dark' ? darkTheme : lightTheme"
      :theme-overrides="themeOverrides"
    >
      <n-dialog-provider>
        <n-message-provider>
          <router-view></router-view>
        </n-message-provider>
      </n-dialog-provider>
    </n-config-provider>
  </div>
</template>

<script setup lang="ts">
import { darkTheme, lightTheme } from 'naive-ui';
import { computed, nextTick, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { usePlayerStore } from '@/store/modules/player';
import { usePlayerCoreStore } from '@/store/modules/playerCore';
import { useSettingsStore } from '@/store/modules/settings';
import { useUserStore } from '@/store/modules/user';
import { isElectron, isLyricWindow } from '@/utils';
import { checkLoginStatus } from '@/utils/auth';

import { initAudioListeners, initMusicHook } from './hooks/MusicHook';
import { audioService } from './services/audioService';
import { isMobile } from './utils';

const { locale } = useI18n();
const settingsStore = useSettingsStore();
const playerStore = usePlayerStore();
const playerCoreStore = usePlayerCoreStore();
const userStore = useUserStore();

// 监听语言变化
watch(
  () => settingsStore.setData.language,
  (newLanguage) => {
    if (newLanguage && newLanguage !== locale.value) {
      locale.value = newLanguage;
    }
  },
  { immediate: true }
);

const theme = computed(() => {
  return settingsStore.theme;
});

/**
 * Apple Liquid Glass 主题：naive-ui 面板用半透明底色，
 * 配合 glass.css 的 backdrop-filter 实现磨砂玻璃；
 * 强调色为 Apple Music 红 #38bdf8。
 */
const themeOverrides = computed(() => {
  const isDark = theme.value === 'dark';
  const panel = isDark ? 'rgba(34, 34, 40, 0.72)' : 'rgba(255, 255, 255, 0.72)';
  const panelSoft = isDark ? 'rgba(30, 30, 36, 0.6)' : 'rgba(255, 255, 255, 0.55)';
  const inputBg = isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(255, 255, 255, 0.45)';
  const border = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)';

  return {
    common: {
      primaryColor: '#38bdf8',
      primaryColorHover: '#7dd3fc',
      primaryColorPressed: '#0071e3',
      primaryColorSuppl: '#38bdf8',
      borderColor: border,
      borderRadius: '16px',
      borderRadiusSmall: '10px'
    },
    Card: { color: panelSoft, borderRadius: '20px' },
    Modal: { color: panel, borderRadius: '24px' },
    Dialog: { color: panel, borderRadius: '24px' },
    Drawer: { color: panel, borderRadius: '24px' },
    Popover: { color: panel, borderRadius: '16px' },
    Popconfirm: { color: panel, borderRadius: '16px' },
    Dropdown: { color: panel, borderRadius: '16px' },
    Input: { color: inputBg, borderRadius: '12px' },
    InternalSelection: { color: inputBg, borderRadius: '12px' },
    Tag: { borderRadius: '8px' },
    Button: { borderRadiusMedium: '12px', borderRadiusSmall: '10px' },
    Tooltip: { borderRadius: '10px' }
  };
});

// 监听字体变化并应用
watch(
  () => [settingsStore.setData.fontFamily, settingsStore.setData.fontScope],
  ([newFont, fontScope]) => {
    const appElement = document.body;
    if (newFont && fontScope === 'global') {
      appElement.style.fontFamily = newFont;
    } else {
      appElement.style.fontFamily = '';
    }
  }
);

const handleSetLanguage = (value: string) => {
  console.log('应用语言变更:', value);
  if (value) {
    locale.value = value;
  }
};

if (!isLyricWindow.value) {
  settingsStore.initializeSettings();
  settingsStore.initializeTheme();

  // 初始化登录状态 - 从 localStorage 恢复用户信息和登录类型
  const loginInfo = checkLoginStatus();
  if (loginInfo.isLoggedIn) {
    if (loginInfo.user && !userStore.user) {
      userStore.setUser(loginInfo.user);
    }
    if (loginInfo.loginType && !userStore.loginType) {
      userStore.setLoginType(loginInfo.loginType);
    }
  }
}

handleSetLanguage(settingsStore.setData.language);

onMounted(async () => {
  playerStore.setIsPlay(false);
  if (isLyricWindow.value) {
    return;
  }

  // 初始化 MusicHook，注入 playerStore
  initMusicHook(playerStore);
  // 设置 URL 过期自动续播处理器
  const { setupUrlExpiredHandler } = await import('@/services/playbackController');
  setupUrlExpiredHandler();
  // 初始化播放状态
  await playerStore.initializePlayState();

  // 初始化音频设备变化监听器
  playerCoreStore.initAudioDeviceListener();

  // 音源体系统一迁移（幂等：LX 脚本入库、旧 key remap、初始化用户排序）
  // 插件沙箱按需懒加载，无需启动预热
  try {
    const { migrateLegacyMusicSources } = await import('@/services/musicSource/migration');
    migrateLegacyMusicSources();
  } catch (error) {
    console.error('[App] 音源迁移失败:', error);
  }

  // 如果有正在播放的音乐，则初始化音频监听器
  if (playerStore.playMusic && playerStore.playMusic.id) {
    // 使用 nextTick 确保 DOM 更新后再初始化
    await nextTick();
    initAudioListeners();
  }

  audioService.releaseOperationLock();
});
</script>

<style lang="scss" scoped>
.app-container {
  user-select: none;
}

.mobile {
  .text-base {
    font-size: 14px !important;
  }
}

.html:has(.mobile) {
  font-size: 14px;
}
</style>
