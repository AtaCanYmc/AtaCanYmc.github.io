import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

if (!reduceMotion) {
  if (finePointer) {
    const lenis = new Lenis({ smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.from('[data-hero-line]', {
    yPercent: 110,
    autoAlpha: 0,
    duration: 1.1,
    stagger: 0.12,
    ease: 'expo.out',
    delay: 0.1,
  });

  const cursor = document.querySelector<HTMLElement>('.cursor');
  if (finePointer && cursor) {
    document.documentElement.classList.add('has-cursor');
    const x = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
    const y = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
    window.addEventListener('pointermove', (event) => {
      x(event.clientX);
      y(event.clientY);
      const target = event.target as Element | null;
      cursor.classList.toggle('is-active', Boolean(target?.closest('a, button, summary')));
    });
  }

  const preview = document.querySelector<HTMLImageElement>('.hover-preview');
  if (finePointer && preview) {
    // Position via left/top so CSS keeps ownership of the scale/rotate transform.
    const px = gsap.quickTo(preview, 'left', { duration: 0.5, ease: 'power3.out' });
    const py = gsap.quickTo(preview, 'top', { duration: 0.5, ease: 'power3.out' });
    window.addEventListener('pointermove', (event) => {
      px(event.clientX + 24);
      py(event.clientY - preview.offsetHeight / 2);
    });
    document.querySelectorAll<HTMLElement>('[data-preview]').forEach((row) => {
      row.addEventListener('pointerenter', () => {
        preview.src = row.dataset.preview!;
        preview.classList.add('is-visible');
      });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-visible'));
    });
  }

  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
    gsap.fromTo(
      element,
      { autoAlpha: 0, y: 18 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
      },
    );
  });
}
