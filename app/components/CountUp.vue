<script setup lang="ts">
// <CountUp :value="18350" /> — número que conta de 0 até ao valor quando aparece no ecrã.
// O servidor envia já o valor final (funciona sem JavaScript e para motores de busca);
// os leitores de ecrã lêem sempre o valor final, nunca os números intermédios.
const props = withDefaults(defineProps<{ value: number; duration?: number; decimals?: number }>(), {
  duration: 1600,
  decimals: 0,
})

const nuxtApp = useNuxtApp()
const root = ref<HTMLElement>()
const shown = ref(props.value)
const running = ref(false)
const formatter = computed(
  () =>
    new Intl.NumberFormat('pt-AO', {
      minimumFractionDigits: props.decimals,
      maximumFractionDigits: props.decimals,
    }),
)
const text = computed(() => formatter.value.format(shown.value))
const finalText = computed(() => formatter.value.format(props.value))

let frame = 0
let observer: IntersectionObserver | undefined

// Arranca depressa e abranda no fim (ease-out exponencial).
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

function play() {
  const target = props.value
  const start = performance.now()
  running.value = true
  const tick = (now: number) => {
    const t = Math.min((now - start) / props.duration, 1)
    shown.value = target * easeOutExpo(t)
    if (t < 1) frame = requestAnimationFrame(tick)
    else running.value = false
  }
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  const el = root.value
  if (!el || !('IntersectionObserver' in window)) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // No primeiro carregamento o número já está à vista. Só recomeça do zero se a página
  // acabou de abrir (a faixa de números ainda está a entrar); senão fica o valor final,
  // para não se ver o número saltar para 0 num dispositivo lento.
  const rect = el.getBoundingClientRect()
  const inView = rect.top < window.innerHeight && rect.bottom > 0
  if (nuxtApp.isHydrating && inView && performance.now() > 800) return

  shown.value = 0
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      observer?.disconnect()
      play()
    },
    { threshold: 0.5 },
  )
  observer.observe(el)
})

watch(
  () => props.value,
  (value) => {
    cancelAnimationFrame(frame)
    shown.value = value
  },
)

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
})
</script>

<template>
  <span ref="root" class="count-up" :class="{ 'count-up--running': running }">
    <span aria-hidden="true">{{ text }}</span>
    <span class="sr-only">{{ finalText }}</span>
  </span>
</template>

<style scoped>
/* Só enquanto conta: algarismos com a mesma largura, para o número não "tremer".
   Parado, volta aos algarismos proporcionais, que ficam melhor em números grandes. */
.count-up--running {
  font-variant-numeric: tabular-nums;
}
</style>
