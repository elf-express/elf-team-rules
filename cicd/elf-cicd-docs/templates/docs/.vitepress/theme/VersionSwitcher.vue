<script setup lang="ts">
import { onMounted, ref } from 'vue'

const versions = ref<string[]>([])
const current = import.meta.env.BASE_URL.split('/').at(-2)

// 與發布腳本的版號規則一致。清單只能提供單一版號，不能指定導向網址。
const tag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/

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
  <select v-if="versions.length" aria-label="切換文件版本" :value="current" @change="switchVersion">
    <option v-for="version in versions" :key="version" :value="version">
      {{ version }}{{ version.includes('-') ? '（預發布）' : '' }}{{ version === current ? '（目前版本）' : '' }}
    </option>
  </select>
</template>

<style scoped>
select {
  margin-inline-start: 0.75rem;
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
@media (max-width: 767px) {
  :global(.VPNavBar .container > .title) {
    flex: 0 1 auto;
    max-width: calc(68vw - 146px);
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
  select {
    margin-inline-start: 0;
  }
}
</style>
