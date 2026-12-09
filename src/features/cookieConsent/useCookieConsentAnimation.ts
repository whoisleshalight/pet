import { useRef } from 'react'
import type { RefObject } from 'react'
import { gsap, useGSAP } from '../../lib/animation'

export type CookieConsentView = 'bar' | 'preferences' | 'closed'

interface PanelBounds {
  left: number
  top: number
  width: number
  height: number
  radii: number[]
}

interface ConsentAnimationController {
  transitionTo: (view: CookieConsentView) => void
}

function measurePanel(element: HTMLElement): PanelBounds {
  const computedStyle = getComputedStyle(element)
  const maximumRadius = Math.min(element.offsetHeight / 2, element.offsetWidth / 2)

  return {
    left: element.offsetLeft,
    top: element.offsetTop,
    width: element.offsetWidth,
    height: element.offsetHeight,
    radii: [
      computedStyle.borderTopLeftRadius,
      computedStyle.borderTopRightRadius,
      computedStyle.borderBottomRightRadius,
      computedStyle.borderBottomLeftRadius,
    ].map((radius) => Math.min(parseFloat(radius), maximumRadius)),
  }
}

export function useCookieConsentAnimation(
  rootReference: RefObject<HTMLDivElement | null>,
  view: CookieConsentView,
  isReady: boolean,
) {
  const controllerReference = useRef<ConsentAnimationController | null>(null)

  useGSAP((_context, contextSafe) => {
    const root = rootReference.current

    if (!root || !isReady || !contextSafe) {
      return
    }

    const skin = root.querySelector<HTMLElement>('[data-consent-skin]')
    const bar = root.querySelector<HTMLElement>('[data-consent-bar]')
    const panel = root.querySelector<HTMLElement>('[data-consent-panel]')

    if (!skin || !bar || !panel) {
      return
    }

    const motion = { content: 0, shape: 0, offset: 0 }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let barBounds = measurePanel(bar)
    let panelBounds = measurePanel(panel)
    let currentView: CookieConsentView = 'closed'
    let isVisible = false
    const barExitEase = gsap.parseEase('power2.in')
    const panelEntranceEase = gsap.parseEase('power3.out')

    function renderFrame() {
      const left = gsap.utils.interpolate(barBounds.left, panelBounds.left, motion.shape)
      const top = gsap.utils.interpolate(barBounds.top, panelBounds.top, motion.shape) + motion.offset
      const width = gsap.utils.interpolate(barBounds.width, panelBounds.width, motion.shape)
      const height = gsap.utils.interpolate(barBounds.height, panelBounds.height, motion.shape)
      const radius = barBounds.radii.map((barRadius, index) => {
        return `${gsap.utils.interpolate(barRadius, panelBounds.radii[index], motion.shape)}px`
      }).join(' ')

      if (!skin || !bar || !panel) {
        return
      }

      skin.style.transform = `translate(${left}px, ${top}px)`
      skin.style.width = `${width}px`
      skin.style.height = `${height}px`
      skin.style.borderRadius = radius

      const barExit = barExitEase(Math.min(1, motion.content / 0.3))
      const panelEntrance = panelEntranceEase(Math.max(0, (motion.content - 0.3) / 0.7))
      const barOffset = barBounds.height * barExit + motion.offset
      const panelOffset = top + height * (1 - panelEntrance) - panelBounds.top

      function positionContent(element: HTMLElement, bounds: PanelBounds, offset: number) {
        const clipTop = Math.max(0, top - bounds.top - offset)
        const clipRight = Math.max(0, bounds.left + bounds.width - left - width)
        const clipBottom = Math.max(0, bounds.top + offset + bounds.height - top - height)
        const clipLeft = Math.max(0, left - bounds.left)

        element.style.transform = `translateY(${offset}px)`
        element.style.clipPath = `inset(${clipTop}px ${clipRight}px ${clipBottom}px ${clipLeft}px round ${radius})`
      }

      positionContent(bar, barBounds, barOffset)
      positionContent(panel, panelBounds, panelOffset)
      bar.style.visibility = motion.content < 1 ? 'visible' : 'hidden'
      panel.style.visibility = motion.content > 0 ? 'visible' : 'hidden'
    }

    const transitionTo = contextSafe((nextView: CookieConsentView) => {
      gsap.killTweensOf(motion)
      currentView = nextView

      if (nextView === 'closed') {
        if (!isVisible) {
          return
        }

        const bounds = motion.shape > 0.5 ? panelBounds : barBounds

        gsap.to(motion, {
          offset: root.offsetHeight - bounds.top + 40,
          duration: reducedMotion.matches ? 0 : 0.5,
          ease: 'back.in(1)',
          onUpdate: renderFrame,
          onComplete: () => {
            root.style.visibility = 'hidden'
            isVisible = false
          },
        })
        return
      }

      const progress = nextView === 'preferences' ? 1 : 0

      if (!isVisible) {
        motion.content = progress
        motion.shape = progress
        const bounds = nextView === 'preferences' ? panelBounds : barBounds
        motion.offset = root.offsetHeight - bounds.top + 40
        root.style.visibility = 'visible'
        isVisible = true
        renderFrame()
      }

      gsap.to(motion, {
        content: progress,
        duration: reducedMotion.matches ? 0 : 0.6,
        ease: 'none',
        onUpdate: renderFrame,
      })
      gsap.to(motion, {
        shape: progress,
        offset: 0,
        duration: reducedMotion.matches ? 0 : 0.8,
        ease: 'power3.inOut',
        onUpdate: renderFrame,
      })
    })

    function updateMeasurements() {
      if (!bar || !panel) {
        return
      }

      barBounds = measurePanel(bar)
      panelBounds = measurePanel(panel)

      if (isVisible) {
        renderFrame()
      }
    }

    function handleMotionPreferenceChange() {
      transitionTo(currentView)
    }

    const observer = new ResizeObserver(updateMeasurements)
    observer.observe(bar)
    observer.observe(panel)
    window.addEventListener('resize', updateMeasurements)
    reducedMotion.addEventListener('change', handleMotionPreferenceChange)
    controllerReference.current = { transitionTo }

    return () => {
      gsap.killTweensOf(motion)
      observer.disconnect()
      window.removeEventListener('resize', updateMeasurements)
      reducedMotion.removeEventListener('change', handleMotionPreferenceChange)
      controllerReference.current = null
      root.style.visibility = ''

      for (const element of [skin, bar, panel]) {
        element.removeAttribute('style')
      }
    }
  }, { scope: rootReference, dependencies: [isReady] })

  useGSAP(() => {
    controllerReference.current?.transitionTo(view)
  }, { scope: rootReference, dependencies: [view, isReady] })
}
