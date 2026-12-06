import type { Directive } from 'vue'

/**
 * v-reveal — o elemento aparece (desvanece a subir) quando entra no ecrã.
 *
 *   <section v-reveal>              aparece sozinho
 *   <li v-for="(x, i) in xs" v-reveal="i">   cascata: cada item espera i × 80 ms
 *
 * Regras para não haver "piscar":
 * - O servidor envia tudo visível (sem JavaScript, nada fica escondido).
 * - Só se escondem elementos que ainda estão abaixo do ecrã quando a página aparece;
 *   o que já está à vista fica como está.
 * - Com movimento reduzido não se faz nada.
 * Os estilos (.reveal-pending, .reveal-in) estão em assets/css/main.css.
 */

interface RevealState {
  delay: number
  seen: boolean
}

type RevealElement = HTMLElement & { __reveal?: RevealState }

const STAGGER_MS = 80
const MAX_STAGGER_STEPS = 6

export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | undefined

  function finish(el: RevealElement) {
    el.classList.remove('reveal-in')
    el.style.removeProperty('--reveal-delay')
  }

  function onIntersect(entries: IntersectionObserverEntry[]) {
    for (const entry of entries) {
      const el = entry.target as RevealElement
      const state = el.__reveal
      if (!state) continue

      // Primeira observação: decide se o elemento fica visível ou espera pelo scroll.
      if (!state.seen) {
        state.seen = true
        if (entry.boundingClientRect.top < window.innerHeight) {
          observer?.unobserve(el)
          delete el.__reveal
        } else {
          el.classList.add('reveal-pending')
        }
        continue
      }

      if (!entry.isIntersecting) continue

      observer?.unobserve(el)
      delete el.__reveal
      el.style.setProperty('--reveal-delay', `${state.delay}ms`)
      el.classList.replace('reveal-pending', 'reveal-in')

      // Depois da entrada, retira as classes para não interferir com hovers e afins.
      const onEnd = (event: AnimationEvent) => {
        if (event.target !== el) return
        el.removeEventListener('animationend', onEnd)
        finish(el)
      }
      el.addEventListener('animationend', onEnd)
    }
  }

  const reveal: Directive<RevealElement, number | undefined> = {
    getSSRProps: () => ({}),

    mounted(el, binding) {
      if (
        !('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return
      }
      const step = Math.min(Math.max(binding.value ?? 0, 0), MAX_STAGGER_STEPS)
      el.__reveal = { delay: step * STAGGER_MS, seen: false }
      // A margem de 8 % em baixo faz o elemento aparecer já um pouco dentro do ecrã.
      observer ??= new IntersectionObserver(onIntersect, { rootMargin: '0px 0px -8% 0px' })
      observer.observe(el)
    },

    unmounted(el) {
      observer?.unobserve(el)
      delete el.__reveal
    },
  }

  nuxtApp.vueApp.directive('reveal', reveal)
})

declare module 'vue' {
  interface GlobalDirectives {
    vReveal: Directive<HTMLElement, number | undefined>
  }
}
