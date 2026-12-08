import { gsap } from '../../../../../lib/animation'

interface ProcessEntranceTimelineOptions {
  trigger: HTMLElement
}

export function createProcessEntranceTimeline(
  options: ProcessEntranceTimelineOptions,
): gsap.core.Timeline {
  return gsap.timeline({
    scrollTrigger: {
      ...options,
      start: 'bottom bottom',
      end: 'center top',
      toggleActions: 'play reverse play reverse',
    },
  })
}
