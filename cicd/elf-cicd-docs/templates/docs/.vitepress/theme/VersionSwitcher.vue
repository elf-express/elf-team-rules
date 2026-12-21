<script setup lang="ts">
import { onMounted, ref } from 'vue'

const versions = ref<string[]>([])
const current = import.meta.env.BASE_URL.split('/').at(-2)

// 與發布腳本的版號規則一致。清單只能提供單一版號，不能指定導向網址。
const tag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/
const displayVersion = current && tag.test(current) ? current : ''

onMounted(async () => {
  const url = new URL('../versions.json', location.origin + import.meta.env.BASE_URL)
  try {
    const response = await fetch(url, { mode: 'same-origin', redirect: 'error' })
    if (!response.ok) return
    const data = await response.json()
    if (!Array.isArray(data?.versions)) return
    versions.value = data.versions
      .map((item: unknown) => item && typeof item === 'object' && 'version' in item ? item.version : null)
      .filter((value: unknown) => typeof value === 'string' && tag.test(value))
  } catch {
    // 本機預覽可能尚未發布任何版本。
  }
})

function switchVersion(event: Event) {
  const version = (event.target as HTMLSelectElement).value
  if (!versions.value.includes(version)) return
  const base = location.origin + import.meta.env.BASE_URL
  location.assign(new URL(`../${version}/`, base).href)
}
</script>

<template>
  <div v-if="versions.length" class="version-switcher">
    <div class="version-display" aria-hidden="true">
      <div class="version-label">
        <span class="version-number">{{ displayVersion }}</span>
        <span v-if="displayVersion.includes('-')" class="prerelease">預發布</span>
      </div>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
    <select aria-label="切換文件版本" :value="current" @change="switchVersion">
      <option v-for="version in versions" :key="version" :value="version">
        {{ version }}{{ version.includes('-') ? '（預發布）' : '' }}{{ version === current ? '（目前版本）' : '' }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.version-switcher {
  display: flex;
  align-items: center;
  margin-inline-start: 0.75rem;
}
.version-display {
  display: none;
}
select {
  max-width: min(32vw, 18rem);
  min-height: 2.5rem;
  padding-inline: 0.5rem;
  appearance: auto;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border-radius: 6px;
  font-size: 0.875rem;
  cursor: pointer;
}
@media (width < 960px) {
  .version-switcher {
    position: relative;
    flex: none;
    height: 2.5rem;
    max-width: 9rem;
    padding-inline: 0.5rem;
    border-radius: 6px;
    background: var(--vp-c-bg-soft);
    overflow: hidden;
  }
  .version-switcher:has(select:focus-visible) {
    outline: 2px solid var(--vp-c-brand-1);
    outline-offset: 2px;
  }
  .version-display {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    white-space: nowrap;
  }
  .version-label {
    min-width: 0;
  }
  .version-number {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 0.875rem;
    line-height: 17px;
    color: var(--vp-c-text-1);
  }
  .prerelease {
    display: block;
    font-size: 0.75rem;
    line-height: 14px;
    color: var(--vp-c-brand-1);
  }
  .version-display svg {
    flex: none;
    color: var(--vp-c-text-2);
  }
  /* 原生選單覆蓋文字與箭頭，保留手機選單與鍵盤操作。 */
  select {
    position: absolute;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    appearance: none;
    opacity: 0;
  }
}
@media (width < 768px) {
  :global(.VPNavBar .container > .content) {
    flex: none;
  }
  :global(.VPNavBar .container > .title) {
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
  }
  :global(.VPNavBarTitle .title) {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    line-height: var(--vp-nav-height);
  }
  .version-switcher {
    margin-inline-start: 0;
  }
}
</style>
