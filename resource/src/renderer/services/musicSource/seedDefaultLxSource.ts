import { useSettingsStore } from '@/store';
import type { MusicSourcePlugin } from '@/types/musicSourcePlugin';
import { isElectron } from '@/utils';
import { hashMusicSource, parseMusicSourcePluginMeta } from '@/utils/musicSourcePlugin';

import source from './defaultSources/huibq.js?raw';

export const seedDefaultLxSource = (): void => {
  if (isElectron) return;
  const settingsStore = useSettingsStore();
  const data = settingsStore.setData;
  if (data.lxDefaultSourceSeeded) return;

  const id = hashMusicSource(source);
  const plugins = (data.musicSourcePlugins || []) as MusicSourcePlugin[];
  if (plugins.some((plugin) => plugin.id === id)) {
    settingsStore.setSetData({ lxDefaultSourceSeeded: true });
    return;
  }

  const meta = parseMusicSourcePluginMeta(source);
  const now = Date.now();
  const plugin: MusicSourcePlugin = {
    id,
    dialect: 'lxmusic',
    source,
    name: meta.name,
    platform: meta.platform || '',
    ...(meta.version ? { version: meta.version } : {}),
    ...(meta.author ? { author: meta.author } : {}),
    vars: [],
    userVars: {},
    enabled: true,
    order: plugins.length,
    createdAt: now,
    updatedAt: now
  };
  const key = `plugin:${id}`;
  const enabledSources = [...new Set([...(data.enabledMusicSources || []) as string[], key])];
  const order = [...(data.musicSourceOrder || []) as string[]].filter((item) => item !== key);
  const neteaseIndex = order.indexOf('netease');
  order.splice(neteaseIndex < 0 ? order.length : neteaseIndex + 1, 0, key);
  settingsStore.setSetData({
    musicSourcePlugins: [...plugins, plugin],
    enabledMusicSources: enabledSources,
    musicSourceOrder: order,
    lxDefaultSourceSeeded: true
  });
};
