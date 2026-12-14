import { h, watch } from 'vue'
import { useData, EnhanceAppContext } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

import { createMediumZoomProvider } from './composables/useMediumZoom'

import MLayout from './components/MLayout.vue'

import './styles/index.scss'

let homePageStyle: HTMLStyleElement | undefined

export default {
  extends: DefaultTheme,
  Layout: () => {
    const props: Record<string, any> = {}
    // 获取 frontmatter
    const { frontmatter } = useData()

    /* 添加自定义 class */
    if (frontmatter.value?.layoutClass) {
      props.class = frontmatter.value.layoutClass
    }

    return h(MLayout, props)
  },
  enhanceApp({ app, router }: EnhanceAppContext) {
    createMediumZoomProvider(app, router)

    app.provide('DEV', process.env.NODE_ENV === 'development')

    if (typeof window !== 'undefined') {
      const avatarAnimations = new WeakMap<HTMLElement, { animation: Animation; frame: number }>()

      document.addEventListener('pointerover', (event) => {
        if (event.pointerType !== 'mouse') return
        const target = event.target
        if (!(target instanceof Element)) return
        const avatar = target.closest('.VPHero .image-src') as HTMLElement | null
        if (!avatar || (event.relatedTarget instanceof Node && avatar.contains(event.relatedTarget))) return
        if (avatarAnimations.has(avatar) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

        const startedAt = performance.now()
        const animation = avatar.animate(
          [
            { transform: 'translate(-50%, -50%) rotate(0deg)' },
            { transform: 'translate(-50%, -50%) rotate(360deg)' },
          ],
          { duration: 2400, iterations: Infinity, easing: 'linear' },
        )
        const updateSpeed = () => {
          const progress = Math.min((performance.now() - startedAt) / 900, 1)
          animation.playbackRate = 1 + 6 * progress
          if (progress < 1) {
            const frame = requestAnimationFrame(updateSpeed)
            avatarAnimations.set(avatar, { animation, frame })
          }
        }
        const frame = requestAnimationFrame(updateSpeed)
        avatarAnimations.set(avatar, { animation, frame })
      })

      document.addEventListener('pointerout', (event) => {
        const target = event.target
        if (!(target instanceof Element)) return
        const avatar = target.closest('.VPHero .image-src') as HTMLElement | null
        if (!avatar || (event.relatedTarget instanceof Node && avatar.contains(event.relatedTarget))) return

        const active = avatarAnimations.get(avatar)
        if (!active) return
        cancelAnimationFrame(active.frame)
        active.animation.cancel()
        avatarAnimations.delete(avatar)
      })

      watch(
        () => router.route.data.relativePath,
        () =>
          updateHomePageStyle(
            /* /vitepress-nav-template/ 是为了兼容 GitHub Pages */
            location.pathname === '/' || location.pathname === '/vitepress-nav-template/',
          ),
        { immediate: true },
      )
    }
  },
}

if (typeof window !== 'undefined') {
  // detect browser, add to class for conditional styling
  const browser = navigator.userAgent.toLowerCase()
  if (browser.includes('chrome')) {
    document.documentElement.classList.add('browser-chrome')
  } else if (browser.includes('firefox')) {
    document.documentElement.classList.add('browser-firefox')
  } else if (browser.includes('safari')) {
    document.documentElement.classList.add('browser-safari')
  }
}

// Speed up the rainbow animation on home page
function updateHomePageStyle(value: boolean) {
  if (value) {
    if (homePageStyle) return

    homePageStyle = document.createElement('style')
    homePageStyle.innerHTML = `
    :root {
      animation: rainbow 12s linear infinite;
    }`
    document.body.appendChild(homePageStyle)
  } else {
    if (!homePageStyle) return

    homePageStyle.remove()
    homePageStyle = undefined
  }
}
