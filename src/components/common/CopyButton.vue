<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { Check, Copy } from 'lucide-vue-next'

interface Props {
  text: string
  label?: string
  copiedLabel?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'md' | 'sm'
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: 'コピー',
  copiedLabel: 'コピー済',
  variant: 'primary',
  size: 'md',
  disabled: false,
})

const emit = defineEmits<{
  copied: [text: string]
}>()

const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | null = null

const handleCopy = async () => {
  if (props.disabled || !props.text) return
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    emit('copied', props.text)
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copied.value = false
      resetTimer = null
    }, 1800)
  } catch (err) {
    console.error('クリップボードコピーに失敗しました:', err)
  }
}

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
})
</script>

<template>
  <button
    type="button"
    :disabled="disabled || !text"
    :class="[
      'ap-btn',
      copied ? 'ap-btn-success' : `ap-btn-${variant}`,
      size === 'sm' ? 'ap-btn-sm' : '',
    ]"
    @click="handleCopy"
  >
    <Check v-if="copied" :size="size === 'sm' ? 14 : 15" />
    <Copy v-else :size="size === 'sm' ? 14 : 15" />
    <span>{{ copied ? copiedLabel : label }}</span>
  </button>
</template>
