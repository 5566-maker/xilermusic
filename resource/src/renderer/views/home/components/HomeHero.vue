<template>
  <div class="hero-section mb-6 md:mb-10">
    <!-- Skeleton Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="hero-grid grid gap-3">
        <div class="skeleton-shimmer rounded-2xl" style="height: 160px" />
        <div class="skeleton-shimmer rounded-2xl" style="height: 160px" />
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="space-y-4">
      <!-- Hero Cards -->
      <div class="hero-grid grid gap-3">
        <!-- ===== 每日推荐 (Left - Large Card) ===== -->
        <div class="hero-card" :style="{ animationDelay: '0.12s' }">
          <!-- Card -->
          <div
            class="daily-card group relative cursor-pointer overflow-hidden rounded-2xl shadow-sm transition-all duration-300 ease-out hover:shadow-xl"
            :style="{ background: dailyCardBg }"
            @click="showDayRecommend"
          >
            <!-- Background Image -->
            <img
              v-if="dayRecommendCover"
              ref="dailyCoverRef"
              :src="getImgUrl(dayRecommendCover, '512y512')"
              alt=""
              class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              crossorigin="anonymous"
              @load="extractDailyColor"
            />
            <!-- Gradient Overlay -->
            <div class="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20" />

            <!-- Content -->
            <div class="relative flex h-full flex-col justify-between p-5 md:p-6">
              <!-- Top: Title + Badge -->
              <div>
                <h3 class="text-2xl font-black leading-tight tracking-wider text-white md:text-3xl">
                  {{ t('comp.homeHero.dailyRecommend') }}
                </h3>
                <span
                  class="mt-1.5 inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold text-white/80 backdrop-blur-sm"
                >
                  <i class="ri-calendar-check-fill" />
                  {{ dayRecommendSongs.length }} {{ t('comp.homeHero.songs') }}
                </span>
              </div>
              <!-- Bottom: Song List + Play -->
              <div class="flex items-end justify-between gap-4">
                <!-- Song Preview List (bottom-left) -->
                <div
                  v-if="dayRecommendSongs.length > 0"
                  class="hidden min-w-0 flex-1 flex-col gap-0.5 md:flex"
                >
                  <div
                    v-for="(song, idx) in dayRecommendSongs.slice(0, 3)"
                    :key="song.id"
                    class="flex items-center gap-2 py-0.5"
                  >
                    <span class="w-4 flex-shrink-0 text-center text-xs tabular-nums text-white/40">
                      {{ idx + 1 }}
                    </span>
                    <span class="min-w-0 flex-1 truncate text-sm font-medium text-white/90">
                      {{ song.name }}
                    </span>
                    <span class="flex-shrink-0 truncate text-xs text-white/40">
                      {{ song.ar?.[0]?.name }}
                    </span>
                  </div>
                </div>
                <button
                  class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white active:scale-95"
                  @click.stop="playDayRecommend"
                >
                  <i class="ri-play-fill ml-0.5 text-xl" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== 推荐歌单 (Right Card) ===== -->
        <div
          class="hero-card group cursor-pointer"
          :style="{ animationDelay: '0.22s' }"
          @click="router.push('/list')"
        >
          <div
            class="fm-card relative overflow-hidden rounded-2xl bg-neutral-100 shadow-sm transition-all duration-300 ease-out group-hover:shadow-xl dark:bg-neutral-800"
          >
            <!-- 2x2 Cover Grid -->
            <div class="absolute inset-0 grid grid-cols-2 grid-rows-2">
              <template v-if="hotPlaylists.length > 0">
                <div
                  v-for="(pl, idx) in hotPlaylists.slice(0, 4)"
                  :key="idx"
                  class="overflow-hidden"
                >
                  <img
                    :src="getImgUrl(pl.picUrl, '256y256')"
                    alt=""
                    class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </template>
              <template v-else>
                <div
                  v-for="i in 4"
                  :key="`empty-${i}`"
                  class="flex items-center justify-center bg-neutral-200/80 dark:bg-neutral-700/50"
                >
                  <i class="ri-play-list-2-line text-lg text-neutral-300 dark:text-neutral-600" />
                </div>
              </template>
            </div>
            <!-- Overlay -->
            <div class="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />
            <!-- Content -->
            <div class="relative flex h-full flex-col justify-between p-5">
              <span
                class="inline-flex w-fit items-center gap-1 rounded-md bg-black/30 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm"
              >
                <i class="ri-play-list-2-line" />
                {{ t('comp.homeHero.hotPlaylists') }}
              </span>
              <div class="flex items-end justify-between gap-4">
                <div>
                  <h3 class="text-lg font-bold text-white">
                    {{ t('comp.homeHero.hotPlaylists') }}
                  </h3>
                  <p class="mt-0.5 text-sm text-white/70">
                    {{ t('comp.homeHero.discoverNewReleases') }}
                  </p>
                </div>
                <div
                  class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/30"
                >
                  <i class="ri-arrow-right-s-line text-xl" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onActivated, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

import { getHotSinger, getPersonalizedPlaylist } from '@/api/home';
import { navigateToMusicList } from '@/components/common/MusicListNavigator';
import { useRecommendStore } from '@/store';
import { getImgUrl } from '@/utils';
import { getImageBackground } from '@/utils/linearColor';

const { t } = useI18n();
const router = useRouter();
const recommendStore = useRecommendStore();

const loading = ref(false);

const hotPlaylists = ref<any[]>([]);
const hotArtistsList = ref<any[]>([]);
const dailyCoverRef = ref<HTMLImageElement | null>(null);
const dailyCardBg = ref('linear-gradient(135deg, #4facfe 0%, #38bdf8 100%)');

const dayRecommendSongs = computed(() => recommendStore.dailyRecommendSongs);
const dayRecommendCover = computed(() => dayRecommendSongs.value[0]?.al?.picUrl || '');

// ==================== Color extraction ====================

const extractDailyColor = async () => {
  const img = dailyCoverRef.value;
  if (!img) return;
  try {
    const { primaryColor } = await getImageBackground(img);
    if (primaryColor) {
      const tinycolor = (await import('tinycolor2')).default;
      const base = tinycolor(primaryColor);
      const hsl = base.toHsl();
      const c1 = tinycolor({ h: hsl.h, s: Math.min(hsl.s * 1.2, 1), l: 0.35 });
      const c2 = tinycolor({ h: (hsl.h + 30) % 360, s: Math.min(hsl.s * 1.1, 1), l: 0.25 });
      dailyCardBg.value = `linear-gradient(135deg, ${c1.toHexString()} 0%, ${c2.toHexString()} 100%)`;
    }
  } catch {
    // keep default gradient
  }
};

// ==================== Data fetching ====================

const fetchHeroData = async () => {
  try {
    loading.value = true;
    const promises: Promise<any>[] = [];

    promises.push(recommendStore.refreshIfStale());

    promises.push(
      getPersonalizedPlaylist(8)
        .then((res: any) => {
          const list = res.result || res.data;
          if (list) hotPlaylists.value = list;
        })
        .catch(() => {})
    );

    promises.push(
      getHotSinger({ offset: 0, limit: 6 })
        .then((res: any) => {
          if (res.artists) hotArtistsList.value = res.artists;
        })
        .catch(() => {})
    );

    await Promise.all(promises);
  } catch (error) {
    console.error('Failed to fetch hero data:', error);
  } finally {
    loading.value = false;
  }
};

// ==================== Daily recommend actions ====================

const showDayRecommend = () => {
  if (dayRecommendSongs.value.length === 0) return;
  navigateToMusicList(router, {
    type: 'dailyRecommend',
    name: t('comp.recommendSinger.songlist'),
    songList: dayRecommendSongs.value,
    canRemove: false
  });
};

const playDayRecommend = async () => {
  if (dayRecommendSongs.value.length === 0) return;
  try {
    const { usePlaylistStore } = await import('@/store/modules/playlist');
    const playlistStore = usePlaylistStore();
    const songs = dayRecommendSongs.value.map((s: any) => ({
      id: s.id,
      name: s.name,
      picUrl: s.al?.picUrl,
      source: 'netease',
      song: s,
      ...s,
      playLoading: false
    }));
    playlistStore.setPlayList(songs, false, false);
    const { playTrack } = await import('@/services/playbackController');
    await playTrack(songs[0], true);
  } catch (error) {
    console.error('Failed to play daily recommend:', error);
  }
};

// ==================== Lifecycle ====================

onMounted(() => {
  fetchHeroData();
});

onActivated(() => {
  recommendStore.refreshIfStale();
});
</script>

<style scoped>
/* Scrollbar hide */
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* Nav chip animation */
.nav-chip {
  animation: chipIn 0.4s ease both;
}
@keyframes chipIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Hero grid — left wider, right narrower, equal row height */
.hero-grid {
  grid-template-columns: 3fr 2fr;
}

/* Cards fill grid row height equally */
.hero-grid > .hero-card {
  height: 100%;
}
.hero-grid > .hero-card > .daily-card,
.hero-grid > .hero-card > .fm-card {
  height: 100%;
  min-height: 140px;
  max-height: 180px;
}

/* Card animation */
.hero-card {
  animation: cardUp 0.5s ease both;
}
@keyframes cardUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Skeleton shimmer */
.skeleton-shimmer {
  background: linear-gradient(
    90deg,
    theme('colors.neutral.200') 25%,
    theme('colors.neutral.100') 50%,
    theme('colors.neutral.200') 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
:deep(.dark) .skeleton-shimmer,
.dark .skeleton-shimmer {
  background: linear-gradient(
    90deg,
    theme('colors.neutral.800') 25%,
    theme('colors.neutral.700') 50%,
    theme('colors.neutral.800') 75%
  );
  background-size: 200% 100%;
}
@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
