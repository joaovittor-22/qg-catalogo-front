<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'

defineProps<{ tabs: Array<{ label: string; value: string }>; defaultValue: string }>()
</script>

<template>
  <TabsRoot :default-value="defaultValue">
    <TabsList class="flex gap-1 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-1">
      <TabsTrigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        class="min-h-11 flex-1 rounded-[var(--radius-sm)] px-3 text-sm font-semibold data-[state=active]:bg-[var(--color-surface)] data-[state=active]:shadow-[var(--shadow-sm)]"
      >
        {{ tab.label }}
      </TabsTrigger>
    </TabsList>
    <TabsContent v-for="tab in tabs" :key="tab.value" :value="tab.value" class="mt-4">
      <slot :name="tab.value" />
    </TabsContent>
  </TabsRoot>
</template>
