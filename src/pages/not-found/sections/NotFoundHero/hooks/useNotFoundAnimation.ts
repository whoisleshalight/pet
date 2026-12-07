import type { RefObject } from 'react'
import { gsap, useGSAP } from '../../../../../lib/animation'
import styles from '../NotFoundHero.module.scss'

export function useNotFoundAnimation(
  sectionReference: RefObject<HTMLElement | null>,
) {
  useGSAP(() => {
    const section = sectionReference.current

    if (!section) {
      return
    }

    const mediaQueries = gsap.matchMedia()

    mediaQueries.add('(prefers-reduced-motion: no-preference)', () => {
      const digitTracks = section.querySelectorAll(`.${styles.digitTrack}`)
      const message = section.querySelector(`.${styles.message}`)
      const homeLink = section.querySelector(`.${styles.homeLink}`)
      const darkGradient = section.querySelector(`.${styles.darkGradient}`)
      const lightGradient = section.querySelector(`.${styles.lightGradient}`)
      gsap.set(digitTracks, { y: 0, yPercent: 0, opacity: 0 })
      gsap.set([message, homeLink], { y: 40, opacity: 0 })

      const entranceTimeline = gsap.timeline()

      entranceTimeline
        .addLabel('revealDigits')
        .to(digitTracks, {
          yPercent: -100 * 10 / 11,
          opacity: 1,
          duration: 1.6,
          stagger: 0.12,
          ease: 'power3.inOut',
        }, 'revealDigits')
        .to(message, {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
        }, 'revealDigits+=0.7')
        .to(homeLink, {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
        }, 'revealDigits+=0.8')

      const gradientTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          toggleActions: 'play pause resume pause',
        },
      })

      gradientTimeline
        .to(darkGradient, {
          rotation: '+=360',
          duration: 14,
          repeat: -1,
          ease: 'none',
        }, 0)
        .to(lightGradient, {
          rotation: '-=360',
          duration: 10,
          repeat: -1,
          ease: 'none',
        }, 0)
    })

    return () => mediaQueries.revert()
  }, {
    scope: sectionReference,
  })
}
