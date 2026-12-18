import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function useSectionMotion() {
  useLayoutEffect(() => {
    if (['#regions', '#standards', '#categories'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const entrances = [];
      function enter(selector, start = 'top 90%') {
        const trigger = document.querySelector(selector);
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out', duration: .78 },
          scrollTrigger: { trigger, start, end: 'bottom top', toggleActions: 'play complete none reset' },
        });
        entrances.push({trigger, tl});
        return tl;
      }

      enter('.standards-visual')
        .to('.architecture-shutter', {
          scaleY: 0, transformOrigin: i => i%2 ? 'top' : 'bottom',
          stagger: .085, duration: 1.05, ease: 'power3.inOut',
        });
      enter('.standards .section-heading')
        .from('.standards .kicker, .standards h2, .standards .section-lead', {
          x: 28, opacity: 0, stagger: .11,
        });
      enter('.steps').from('.steps li', {
        clipPath: 'inset(0 100% 0 0)', stagger: .15, duration: .97,
      });

      enter('.category-inner .section-heading')
        .from('.categories h2', { y: 30, opacity: 0 })
        .from('.categories em', { opacity: 0, filter: 'blur(10px)' }, .19);
      enter('.category-list')
        .from('.category-list summary', { x: -26, opacity: 0, stagger: .085 })
        .from('.category-list summary span', { rotation: -135, scale: 0, stagger: .085 }, .1);

      enter('.apply-intro').from('.apply-intro h2', {
        clipPath: 'inset(0 50% 0 50%)', duration: 1, ease: 'power3.inOut',
      });
      enter('.region-grid').from('.region-card', {
        rotationX: -45, y: 20, opacity: 0, transformOrigin: 'center top',
        stagger: { grid: 'auto', from: 0, amount: .42 },
      });
      enter('.form-fields').from('.form-fields .field', { y: 18, opacity: 0, stagger: .055 });
      enter('.footer', 'top 100%')
        .from('.footer-inner > a', { y: 12, opacity: 0, stagger: .09, duration: .52 });

      function focus(event) {
        for (const {trigger, tl} of entrances) {
          if (trigger.contains(event.target)) tl.progress(1);
        }
      }
      document.addEventListener('focusin', focus);
      const observer = new ResizeObserver(() => ScrollTrigger.refresh());
      observer.observe(document.querySelector('.category-list'));
      return () => {
        observer.disconnect();
        document.removeEventListener('focusin', focus);
      };
    });
    return () => media.revert();
  }, []);
}
