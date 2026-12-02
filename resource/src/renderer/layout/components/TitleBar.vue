<template>
  <header id="title-bar">
    <div class="title-bar__leading">
      <span class="title-bar__brand">Xiler Music</span>
    </div>

    <div class="title-bar__spacer" />

    <div class="title-bar__trailing" />
  </header>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
#title-bar {
  @apply relative z-[3000] flex select-none items-center justify-between;
  min-height: 40px;
  padding: 0 10px;
  color: var(--text-color);
}

.title-bar__leading,
.title-bar__trailing {
  @apply flex min-w-0 items-center;
}

.title-bar__trailing {
  justify-content: flex-end;
}

.title-bar__spacer {
  @apply flex-1 h-full min-w-4;
}

.title-bar__brand {
  @apply truncate text-xs font-medium tracking-wide text-neutral-600 dark:text-neutral-300;
  pointer-events: none;
}
</style>
