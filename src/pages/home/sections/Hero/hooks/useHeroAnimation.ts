import type { RefObject } from 'react'
import { SplitText } from 'gsap/SplitText'
import { gsap, useGSAP } from '../../../../../lib/animation'
import type { PosterScenePlayback } from '../../../../../features/posterScene/posterScenePlayback'

gsap.registerPlugin(SplitText)

function getLetterEase(progress: number): number {
  if (progress <= 0 || progress >= 1) {
    return progress
  }

  const dampingRatio = 0.5
  const settlingTime = 0.85
  const decay = Math.log(100) / settlingTime
  const frequency = decay / dampingRatio * Math.sqrt(1 - dampingRatio ** 2)
  const spring = Math.exp(-decay * progress) * (
    Math.cos(frequency * progress) + decay / frequency * Math.sin(frequency * progress)
  )
  const settlingProgress = Math.max(0, (progress - settlingTime) / (1 - settlingTime))
  const settling = settlingProgress ** 3 * (settlingProgress * (6 * settlingProgress - 15) + 10)

  return 1 - spring * (1 - settling)
}

function getSmoothProgress(progress: number, start: number, end: number): number {
  const normalizedProgress = Math.min(1, Math.max(0, (progress - start) / (end - start)))
  return normalizedProgress ** 2 * (3 - 2 * normalizedProgress)
}

export function useHeroAnimation(
  heroReference: RefObject<HTMLElement | null>,
  isPageReady: boolean,
  scenePlaybackReference: RefObject<PosterScenePlayback | null>,
) {
  useGSAP(() => {
    const hero = heroReference.current

    if (!hero) {
      return
    }

    const characters = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-character]'))
    const paragraphs = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-copy]'))
    const marquee = hero.querySelector('[data-hero-marquee]')
    const scene = hero.querySelector<HTMLElement>('[data-hero-scene]')
    const animatedElements = [...characters, ...paragraphs]
    const mediaQueries = gsap.matchMedia()

    if (scene && isPageReady) {
      gsap.fromTo(scene, { opacity: 1 }, {
        opacity: 0,
        ease: 'none',
        onUpdate: () => {
          const opacity = Number(gsap.getProperty(scene, 'opacity'))

          if (opacity === 0) {
            scenePlaybackReference.current?.pause()
          } else {
            scenePlaybackReference.current?.resume()
          }
        },
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom center',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => {
            // Prime the renderer before the smoothed opacity starts rising.
            if (trigger.progress < 1) {
              scenePlaybackReference.current?.resume()
            }
          },
        },
      })
    }

    mediaQueries.add('(prefers-reduced-motion: no-preference)', () => {
      // Keep the entrance ready behind the preloader; it starts when loading ends.
      gsap.set(animatedElements, { opacity: 0 })

      if (!isPageReady) {
        return
      }

      const paragraphSplits = paragraphs.map((paragraph) => SplitText.create(paragraph, {
        type: 'lines',
        mask: 'lines',
      }))
      gsap.set(paragraphs, { opacity: 1 })
      const letterDuration = 1.4
      const letterStagger = 0.025
      const lastLetterStart = (characters.length - 1) * letterStagger
      const textStart = (lastLetterStart + 0.8) * 0.5
      const clock = { time: 0 }
      const setters = characters.map((character) => ({
        y: gsap.quickSetter(character, 'yPercent'),
        scale: gsap.quickSetter(character, 'scaleY'),
        opacity: gsap.quickSetter(character, 'opacity'),
      }))
      gsap.set(characters, { transformOrigin: '50% 0%' })
      const updateLetters = () => {
        setters.forEach((setter, index) => {
          const progress = Math.min(1, Math.max(0, (clock.time - index * letterStagger) / letterDuration))
          const easedProgress = getLetterEase(progress)
          const opacity = getSmoothProgress(progress, 0.03, 0.3) * getSmoothProgress(easedProgress, 0.2, 0.8)
          setter.y(50 * (1 - easedProgress))
          setter.scale(1 + 0.4 * (1 - easedProgress))
          setter.opacity(Math.max(0.001, opacity))
        })
      }
      const entrance = gsap.timeline({
        onUpdate: () => {
          clock.time = entrance.time()
          updateLetters()
        },
      })
      entrance.to(clock, {
        time: lastLetterStart + 0.88,
        duration: lastLetterStart + 0.88,
        ease: 'none',
      })

      let paragraphStart = textStart
      paragraphSplits.forEach((split) => {
        entrance.fromTo(split.lines, {
          yPercent: 120,
        }, {
          yPercent: 0,
          duration: 0.8,
          stagger: 0.04,
          ease: 'power3.out',
        }, paragraphStart)
        entrance.fromTo(split.lines, { opacity: 0 }, {
          opacity: 1,
          duration: 0.88,
          stagger: 0.04,
          ease: 'power3.out',
        }, paragraphStart)
        paragraphStart += ((split.lines.length - 1) * 0.04 + 0.8) * 0.2
      })
      entrance.timeScale(1.2)

      if (marquee) {
        gsap.to(marquee, {
          xPercent: -50,
          duration: 3,
          repeat: -1,
          ease: 'none',
        })
      }

      return () => {
        entrance.kill()
        paragraphSplits.forEach((split) => split.revert())
      }
    })

    return () => mediaQueries.revert()
  }, {
    scope: heroReference,
    dependencies: [isPageReady],
    revertOnUpdate: true,
  })
}
