import type { RefObject } from 'react'
import { SplitText } from 'gsap/SplitText'
import { gsap, useGSAP } from '../../../lib/animation'
import styles from './TextReveal.module.scss'

gsap.registerPlugin(SplitText)

function getSpringProgress(progress: number): number {
  if (progress <= 0 || progress >= 1) {
    return progress
  }

  const dampingRatio = 0.5
  const settlingTime = 0.85
  const decay = Math.log(100) / settlingTime
  const frequency = decay / dampingRatio * Math.sqrt(1 - dampingRatio ** 2)
  const oscillation = Math.cos(frequency * progress) +
    decay / frequency * Math.sin(frequency * progress)
  const settlingProgress = Math.max(0, (progress - settlingTime) / (1 - settlingTime))
  const settling = settlingProgress ** 3 * (
    settlingProgress * (6 * settlingProgress - 15) + 10
  )

  return 1 - Math.exp(-decay * progress) * oscillation * (1 - settling)
}

function createRevealTimeline(trigger: Element, isMobile: boolean) {
  return gsap.timeline({
    scrollTrigger: {
      trigger,
      start: 'top 95%',
      end: isMobile ? 'top 65%' : 'top 40%',
      // Numeric scrub retargets the same tween when scroll progress jumps,
      // letting fast wheel gestures settle instead of snapping the text.
      scrub: isMobile ? 0.35 : 0.85,
      invalidateOnRefresh: true,
    },
  })
}

export function useTextReveal(scopeReference: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const scope = scopeReference.current

    if (!scope) {
      return
    }

    const mediaQueries = gsap.matchMedia()

    mediaQueries.add(
      {
        canAnimate: '(prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 660px)',
      },
      (context) => {
        if (!context.conditions?.canAnimate) {
          return
        }

        const isMobile = context.conditions.isMobile
        const elements = scope.querySelectorAll<HTMLElement>('[data-text-reveal]')
        const splits: SplitText[] = []

        elements.forEach((element) => {
          const isHeading = element.dataset.textReveal === 'heading'
          // A stable parent lets text inside a pinned column finish before pinning.
          const trigger = element.closest('[data-text-reveal-trigger]') ?? element

          const split = SplitText.create(element, {
            type: isHeading ? 'lines,words,chars' : 'lines',
            mask: isHeading ? undefined : 'lines',
            autoSplit: true,
            deepSlice: false,
            ignore: '[data-text-reveal-whole]',
            aria: element.hasAttribute('aria-label') ? 'none' : 'auto',
            linesClass: styles.line,
            wordsClass: styles.word,
            charsClass: styles.character,
            onSplit: (currentSplit) => {
              const reveal = createRevealTimeline(trigger, isMobile)

              if (isHeading) {
                const characters = Array.from(element.querySelectorAll<HTMLElement>(
                  `.${styles.character}, [data-text-reveal-whole]`,
                ))
                const stagger = {
                  amount: Math.min(
                    Math.max(0, characters.length - 1) * (isMobile ? 0.008 : 0.025),
                    isMobile ? 0.3 : 1.2,
                  ),
                }

                reveal.fromTo(characters, {
                  yPercent: isMobile ? 30 : 50,
                  scaleY: isMobile ? 1.15 : 1.4,
                  transformOrigin: '50% 0%',
                }, {
                  yPercent: 0,
                  scaleY: 1,
                  duration: 1.4,
                  stagger,
                  ease: getSpringProgress,
                }, 0)

                reveal.fromTo(characters, { opacity: 0 }, {
                  opacity: 1,
                  duration: 0.4,
                  stagger,
                  ease: 'power1.out',
                }, 0)

                // Blur lines rather than hundreds of individual glyph layers.
                reveal.fromTo(currentSplit.lines, {
                  filter: isMobile ? 'blur(4px)' : 'blur(8px)',
                }, {
                  filter: 'blur(0px)',
                  duration: 0.7,
                  stagger,
                  ease: 'power2.out',
                }, 0)
              } else {
                reveal.fromTo(currentSplit.lines, {
                  yPercent: 120,
                  opacity: 0,
                  filter: isMobile ? 'blur(3px)' : 'blur(6px)',
                }, {
                  yPercent: 0,
                  opacity: 1,
                  filter: 'blur(0px)',
                  duration: 0.8,
                  stagger: 0.04,
                  ease: 'power3.out',
                })
              }

              // SplitText reverts this timeline before rebuilding after a resize.
              return reveal
            },
          })

          splits.push(split)
        })

        return () => {
          splits.forEach((split) => split.revert())
        }
      },
      scope,
    )

    return () => mediaQueries.revert()
  }, { scope: scopeReference })
}
