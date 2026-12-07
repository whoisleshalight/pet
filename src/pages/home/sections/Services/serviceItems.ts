interface ServiceItem {
  id: string
  index: string
  description: string
  capabilities: readonly string[]
}

export const serviceItems: readonly ServiceItem[] = [
  {
    id: 'full-cycle-websites',
    index: 'A',
    description:
      'I build websites from scratch, handling the full cycle — from planning and design to development, launch, and ongoing support.',
    capabilities: [
      'Structure & Design',
      'React & TypeScript',
      'Responsive Development',
      'CMS Integration',
      'Launch & Support',
    ],
  },
  {
    id: 'wordpress-development',
    index: 'B',
    description:
      'I build custom WordPress websites that give your content a home and your team the tools to manage it, from flexible pages to everyday updates.',
    capabilities: [
      'Custom WordPress Themes',
      'CMS Integration',
      'Flexible Content',
      'Theme Customization',
      'Website Migration',
    ],
  },
  {
    id: 'motion-and-interaction',
    index: 'C',
    description:
      'I bring websites to life with purposeful motion, from subtle interface feedback to scroll-driven experiences that make your work stand out.',
    capabilities: [
      'GSAP Animation',
      'ScrollTrigger',
      'Microinteractions',
      'Page Transitions',
      'Reduced Motion Support',
    ],
  },
  {
    id: 'optimization-and-support',
    index: 'D',
    description:
      'I help existing websites move forward by finding performance bottlenecks, fixing interface issues, and keeping the code ready for what comes next.',
    capabilities: [
      'Performance Audits',
      'Core Web Vitals',
      'Accessibility Improvements',
      'Code Refactoring',
      'Ongoing Support',
    ],
  },
]
