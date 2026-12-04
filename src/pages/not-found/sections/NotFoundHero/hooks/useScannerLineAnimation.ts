import type { RefObject } from 'react'
import { gsap, useGSAP } from '../../../../../lib/animation'
import styles from '../NotFoundHero.module.scss'

interface ScannerLineAnimationOptions {
  sectionReference: RefObject<HTMLElement | null>
  scannerReference: RefObject<HTMLDivElement | null>
}

export function useScannerLineAnimation({
  sectionReference,
  scannerReference,
}: ScannerLineAnimationOptions) {
  useGSAP(() => {
    const section = sectionReference.current
    const scanner = scannerReference.current
    const line = scanner?.querySelector<HTMLElement>(`.${styles.scannerLine}`)
    const trail = scanner?.querySelector<HTMLElement>(`.${styles.scannerTrail}`)

    if (!section || !scanner || !line || !trail) {
      return
    }

    const mediaQueries = gsap.matchMedia()

    mediaQueries.add(
      '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
      () => {
        const position = { lineX: 0, trailX: 0 }
        const setLineX = gsap.quickSetter(line, 'x', 'px')
        const setTrailX = gsap.quickSetter(trail, 'x', 'px')
        const setTrailScale = gsap.quickSetter(trail, 'scaleX')
        let sectionLeft = 0
        let sectionWidth = 0
        let lastPointerX = 0
        let isPointerActive = false

        const renderPosition = () => {
          if (!isPointerActive) {
            return
          }

          setLineX(position.lineX)
          setTrailX(position.lineX)
          // A signed scale keeps the bright edge beside the line in either direction.
          setTrailScale(position.trailX - position.lineX)
        }

        const moveLine = gsap.quickTo(position, 'lineX', {
          duration: 0.24,
          ease: 'power3.out',
          onUpdate: renderPosition,
        })
        const moveTrail = gsap.quickTo(position, 'trailX', {
          duration: 0.65,
          ease: 'power2.out',
          onUpdate: renderPosition,
        })

        const deactivatePointer = () => {
          isPointerActive = false
          scanner.removeAttribute('data-visible')
          moveLine.tween.pause()
          moveTrail.tween.pause()
        }

        const measureBounds = () => {
          const sectionBounds = section.getBoundingClientRect()
          sectionLeft = sectionBounds.left
          sectionWidth = sectionBounds.width

          if (!isPointerActive) {
            return
          }

          const pointerX = lastPointerX - sectionLeft

          if (pointerX < 0 || pointerX > sectionWidth || sectionWidth === 0) {
            deactivatePointer()
            return
          }

          moveLine(pointerX)
          moveTrail(pointerX)
        }

        const handlePointerMove = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse') {
            deactivatePointer()
            return
          }

          if (!isPointerActive) {
            measureBounds()
          }

          lastPointerX = event.clientX
          const pointerX = lastPointerX - sectionLeft

          if (pointerX < 0 || pointerX > sectionWidth || sectionWidth === 0) {
            deactivatePointer()
            return
          }

          if (!isPointerActive) {
            isPointerActive = true
            position.lineX = pointerX
            position.trailX = pointerX
            moveLine(pointerX, pointerX)
            moveTrail(pointerX, pointerX)
            scanner.setAttribute('data-visible', '')
            renderPosition()
            return
          }

          moveLine(pointerX)
          moveTrail(pointerX)
        }

        const resizeObserver = new ResizeObserver(measureBounds)
        resizeObserver.observe(section)

        section.addEventListener('pointermove', handlePointerMove, { passive: true })
        section.addEventListener('pointerenter', handlePointerMove, { passive: true })
        section.addEventListener('pointerleave', deactivatePointer)
        section.addEventListener('pointercancel', deactivatePointer)
        section.addEventListener('dragstart', deactivatePointer)
        document.addEventListener('keydown', deactivatePointer, true)
        document.addEventListener('visibilitychange', deactivatePointer)
        window.addEventListener('blur', deactivatePointer)
        window.addEventListener('resize', measureBounds, { passive: true })

        return () => {
          resizeObserver.disconnect()
          section.removeEventListener('pointermove', handlePointerMove)
          section.removeEventListener('pointerenter', handlePointerMove)
          section.removeEventListener('pointerleave', deactivatePointer)
          section.removeEventListener('pointercancel', deactivatePointer)
          section.removeEventListener('dragstart', deactivatePointer)
          document.removeEventListener('keydown', deactivatePointer, true)
          document.removeEventListener('visibilitychange', deactivatePointer)
          window.removeEventListener('blur', deactivatePointer)
          window.removeEventListener('resize', measureBounds)
          deactivatePointer()
        }
      },
    )

    return () => mediaQueries.revert()
  }, { scope: sectionReference })
}
