import type { RefObject } from 'react'
import { SplitText } from 'gsap/SplitText'
import { gsap, ScrollTrigger, useGSAP } from '../../../../../lib/animation'
import { createProcessChartProgress } from './createProcessChartProgress'
import { createProcessEntranceTimeline } from './createProcessEntranceTimeline'
import styles from '../Process.module.scss'

gsap.registerPlugin(SplitText)

const characterRevealTiming = { duration: 1.4, stagger: 0.025 }

function getSpringProgress(progress: number): number {
  if (progress <= 0 || progress >= 1) {
    return progress
  }

  const dampingRatio = 0.5
  const settlingTime = 0.85
  const decay = Math.log(100) / settlingTime
  const angularFrequency = decay / dampingRatio * Math.sqrt(1 - dampingRatio ** 2)
  const oscillation = Math.cos(angularFrequency * progress) +
    decay / angularFrequency * Math.sin(angularFrequency * progress)
  const settlingProgress = Math.max(0, (progress - settlingTime) / (1 - settlingTime))
  const settling = settlingProgress ** 3 * (
    settlingProgress * (6 * settlingProgress - 15) + 10
  )

  return 1 - Math.exp(-decay * progress) * oscillation * (1 - settling)
}

function getSmoothProgress(progress: number, start: number, end: number): number {
  const normalizedProgress = gsap.utils.clamp(0, 1, (progress - start) / (end - start))

  return normalizedProgress ** 2 * (3 - 2 * normalizedProgress)
}

function getCharacterOpacity(progress: number): number {
  return getSmoothProgress(progress, 0.03, 0.3) *
    getSmoothProgress(getSpringProgress(progress), 0.2, 0.8)
}

function addCharacterReveal(
  timeline: gsap.core.Timeline,
  characters: Element[],
  position: number,
) {
  timeline.fromTo(characters, {
    yPercent: 50,
    scaleY: 1.4,
    transformOrigin: '50% 0%',
  }, {
    yPercent: 0,
    scaleY: 1,
    ...characterRevealTiming,
    ease: getSpringProgress,
    force3D: false,
  }, position)

  timeline.fromTo(characters, { opacity: 0 }, {
    opacity: 1,
    ...characterRevealTiming,
    ease: getCharacterOpacity,
  }, position)
}

export function useProcessAnimation(
  sectionReference: RefObject<HTMLElement | null>,
) {
  useGSAP(
    (_context, contextSafe) => {
      const section = sectionReference.current

      if (!section || !contextSafe) {
        return
      }

      let isDisposed = false
      const mediaQueries = gsap.matchMedia()

      const initializeAnimations = contextSafe(() => {
        if (isDisposed) {
          return
        }

        mediaQueries.add(
          {
            canAnimate: '(prefers-reduced-motion: no-preference)',
            isMobile: '(max-width: 660px)',
            isTablet: '(min-width: 661px) and (max-width: 1199px)',
          },
          (context) => {
            if (!context.conditions?.canAnimate) {
              return
            }

            const splits: SplitText[] = []
            const select = gsap.utils.selector(section)
            const chart = section.querySelector<HTMLElement>(`.${styles.timelineChart}`)
            const timelineElement = section.querySelector<HTMLElement>(`.${styles.timeline}`)
            const stepsElement = section.querySelector<HTMLElement>(`.${styles.steps}`)

            if (!chart || !timelineElement || !stepsElement) {
              return
            }

            const textGroups = section.querySelectorAll<HTMLElement>('[data-process-text-group]')
            const stepGroups = gsap.utils.toArray<HTMLElement>(`.${styles.step}`, section)
            const stepsReveal = createProcessEntranceTimeline({ trigger: stepsElement })
            const stepStagger = 0.14

            textGroups.forEach((group) => {
              const stepIndex = stepGroups.indexOf(group)
              const isStep = stepIndex >= 0

              const headingElements = group.querySelectorAll<HTMLElement>(
                '[data-process-text="heading"]',
              )
              const headingSplits = Array.from(headingElements, (element) => {
                const split = SplitText.create(element, {
                  type: 'words,chars',
                  tag: 'span',
                  aria: element.hasAttribute('aria-hidden') ? 'none' : 'auto',
                  wordsClass: styles.textWord,
                  charsClass: styles.textCharacter,
                })
                splits.push(split)

                return split
              })
              const characters = headingSplits.flatMap((split) => split.chars)
              const body = group.querySelector<HTMLElement>('[data-process-text="body"]')
              const rule = group.querySelector<HTMLElement>(`.${styles.stepRule}`)

              const createGroupReveal = (lines: Element[]) => {
                // The group stays in flow; only its text and decorative rule move.
                const reveal = isStep
                  ? gsap.timeline()
                  : createProcessEntranceTimeline({
                    trigger: group,
                  })
                addCharacterReveal(reveal, characters, 0)

                if (rule) {
                  reveal.fromTo(rule, { scaleX: 0 }, {
                    scaleX: 1,
                    duration: 0.55,
                    ease: 'power3.inOut',
                  }, 0)
                }

                // The reference overlaps the body with the latter part of the heading.
                const characterSpread = Math.max(0, characters.length - 1) *
                  characterRevealTiming.stagger
                const bodyPosition = (characterSpread + 0.8) * 0.5
                if (lines.length > 0) {
                  const lineTiming = {
                    duration: 0.8,
                    stagger: 0.04,
                    ease: 'power3.out',
                  }

                  reveal.fromTo(lines, { yPercent: 120 }, {
                    yPercent: 0,
                    ...lineTiming,
                  }, bodyPosition)
                  reveal.fromTo(lines, { opacity: 0 }, {
                    opacity: 1,
                    ...lineTiming,
                    duration: lineTiming.duration * 1.1,
                  }, bodyPosition)
                }

                // All four descriptions enter as one block, with a left-to-right stagger.
                if (isStep) {
                  stepsReveal.add(reveal, stepIndex * stepStagger)
                }

                return reveal
              }

              if (!body) {
                createGroupReveal([])
                return
              }

              const bodySplit = SplitText.create(body, {
                type: 'lines',
                mask: 'lines',
                tag: 'span',
                autoSplit: true,
                aria: 'auto',
                linesClass: styles.textLine,
                onSplit: (currentSplit) => {
                  currentSplit.masks.forEach((mask) => {
                    mask.classList.add(styles.textMask)
                  })

                  return createGroupReveal(currentSplit.lines)
                },
              })
              splits.push(bodySplit)
            })

            const chartReveal = createProcessEntranceTimeline({
              trigger: timelineElement,
            })

            const visibleGuides = gsap.utils.toArray<HTMLElement>(
              `.${styles.guide}`,
              section,
            ).filter((guide) => guide.getClientRects().length > 0)
            const visibleTicks = gsap.utils.toArray<HTMLElement>(
              `.${styles.tick}`,
              section,
            ).filter((tick) => tick.getClientRects().length > 0)

            chartReveal.fromTo(select(`.${styles.timelineRule}`), {
              scaleX: 0,
            }, {
              scaleX: 1,
              duration: 0.8,
              ease: 'power3.inOut',
            }, 0)

            chartReveal.fromTo(visibleGuides, {
              scaleY: 0,
              opacity: 0,
            }, {
              scaleY: 1,
              opacity: 1,
              duration: 0.9,
              stagger: 0.045,
              ease: 'power3.inOut',
            }, 0.1)

            const bars = gsap.utils.toArray<HTMLElement>(`.${styles.bar}`, section)

            const barReveals = bars.flatMap((bar) => {
              const title = bar.querySelector<HTMLElement>(`.${styles.barTitle}`)
              const number = bar.querySelector<HTMLElement>(`.${styles.barNumber}`)
              const arrow = bar.querySelector<HTMLElement>(`.${styles.barArrow}`)

              if (!title || !number || !arrow) {
                return []
              }

              const textTimeline = gsap.timeline({ paused: true })
              const arrowTimeline = gsap.timeline({ paused: true })
              const titleSplit = SplitText.create(title, {
                type: 'chars',
                tag: 'span',
                charsClass: styles.textCharacter,
                aria: 'none',
              })
              splits.push(titleSplit)

              addCharacterReveal(textTimeline, titleSplit.chars, 0)

              textTimeline.fromTo(number, { yPercent: 110, opacity: 0 }, {
                yPercent: 0,
                opacity: 1,
                duration: 0.45,
                ease: 'power3.out',
              }, 0)

              arrowTimeline.fromTo(arrow, {
                yPercent: 80,
                rotation: -45,
                scale: 0.5,
                opacity: 0,
              }, {
                yPercent: 0,
                rotation: 0,
                scale: 1,
                opacity: 1,
                duration: 0.55,
                ease: getSpringProgress,
              }, 0)

              return [{ bar, title, arrow, textTimeline, arrowTimeline }]
            })

            const chartProgress = createProcessChartProgress(
              chart,
              chartReveal,
              barReveals,
            )

            visibleTicks.forEach((tick, tickIndex) => {
              const label = tick.querySelector<HTMLElement>(`.${styles.tickLabel}`)
              const mark = tick.querySelector<HTMLElement>(`.${styles.tickMark}`)

              if (!label || !mark) {
                return
              }

              const tickSplit = SplitText.create(label, {
                type: 'chars',
                tag: 'span',
                charsClass: styles.textCharacter,
                aria: 'none',
              })
              splits.push(tickSplit)

              const startPosition = 0.15 + tickIndex * 0.025
              addCharacterReveal(chartReveal, tickSplit.chars, startPosition)
              chartReveal.fromTo(mark, { scaleY: 0 }, {
                scaleY: 1,
                duration: 0.5,
                ease: 'power3.out',
              }, startPosition)
            })

            chartReveal.fromTo(select(`.${styles.playhead}`), { opacity: 0 }, {
              opacity: 0.4,
              duration: 0.35,
              ease: 'power2.out',
            }, 0)

            // Fonts are ready and the text masks now have their final line breaks.
            ScrollTrigger.refresh()
            let previousWidth = section.clientWidth
            let previousHeight = section.clientHeight
            let refreshFrame: number | undefined
            const resizeObserver = new ResizeObserver(() => {
              const width = section.clientWidth
              const height = section.clientHeight

              if (width === previousWidth && height === previousHeight) {
                return
              }

              previousWidth = width
              previousHeight = height

              // Refresh outside ResizeObserver's layout delivery phase.
              if (refreshFrame === undefined) {
                refreshFrame = requestAnimationFrame(() => {
                  refreshFrame = undefined
                  chartProgress?.refresh()
                  ScrollTrigger.refresh()
                })
              }
            })
            resizeObserver.observe(section)

            return () => {
              resizeObserver.disconnect()
              if (refreshFrame !== undefined) {
                cancelAnimationFrame(refreshFrame)
              }
              chartProgress?.revert()
              splits.forEach((split) => split.revert())
            }
          },
          section,
        )
      })

      // Splitting a fallback font can change line breaks and scroll measurements.
      if (document.fonts.status === 'loaded') {
        initializeAnimations()
      } else {
        void document.fonts.ready.then(initializeAnimations)
      }

      return () => {
        isDisposed = true
        mediaQueries.revert()
      }
    },
    { scope: sectionReference },
  )
}
