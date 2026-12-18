export function isInViewport(element: Element): boolean {
  const bounds = element.getBoundingClientRect();

  return bounds.top < window.innerHeight && bounds.bottom >= 0 && bounds.left < window.innerWidth && bounds.right > 0;
}
