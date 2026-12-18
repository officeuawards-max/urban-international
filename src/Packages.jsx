import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

const plans = [
  {
    name: 'URBAN Entry', price: 1100,
    ru: ['Базовое участие', 'Один проект, одна номинация.', 'Независимая экспертная оценка.', 'Размещение в каталоге номинантов.', 'Информационное сопровождение в рамках общего медиаплана премии.'],
    en: ['Basic participation', 'One project in one category.', 'Independent expert assessment.', 'Listing in the nominees’ catalogue.', 'Coverage as part of the award’s overall media plan.'],
  },
  {
    name: 'URBAN Visibility', price: 1950,
    ru: ['Участие + международное продвижение', 'Две номинации одного проекта.', 'Индивидуальная публикация о проекте.', 'Продвижение в социальных сетях премии.', 'Расширенное размещение в международном каталоге.', 'Презентация проекта профессиональной аудитории в согласованном формате.'],
    en: ['Participation and international promotion', 'One project in two categories.', 'A dedicated article about the project.', 'Promotion on the award’s social media channels.', 'An expanded listing in the international catalogue.', 'A presentation to industry professionals in an agreed format.'],
  },
  {
    name: 'URBAN Global Presence', price: 5000,
    ru: ['Комплексное продвижение девелопера', 'До трёх номинаций.', 'Индивидуальная PR-программа.', 'Интервью с первым лицом компании.', 'Расширенная презентация проекта.', 'Продвижение через согласованные международные медиаканалы.', 'Два приглашения на церемонию.'],
    en: ['Comprehensive promotion for the developer', 'Up to three categories.', 'A tailored PR programme.', 'An interview with the head of the company.', 'An extended project presentation.', 'Promotion through agreed international media channels.', 'Two invitations to the awards ceremony.'],
  },
];

const price = (plan, language) => '$' + plan.price.toLocaleString(language === 'ru' ? 'ru-RU' : 'en-US');

export function PackageChoice({ language, selected, choose }) {
  return <label className="field plan-choice">
    {language === 'ru' ? 'Пакет участия' : 'Participation package'}
    <select name="package" value={selected} onChange={event => choose(event.target.value)}>
      <option value="">{language === 'ru' ? 'Выберу позже' : 'Decide later'}</option>
      {plans.map(plan => <option key={plan.name} value={plan.name}>{plan.name} · {price(plan, language)}</option>)}
    </select>
  </label>;
}

function Skyline({ count }) {
  return <svg viewBox="0 0 124 86" fill="none" stroke="currentColor" aria-hidden="true">
    {[0, 1, 2].slice(0, count).map(i =>
      <g key={i} transform={'translate(' + (78 - 36*i) + ' 0)'}>
        {Array.from({ length: 7 }, (_, j) =>
          <path key={j} pathLength="1" d={`M${j*5} 86 V${49-i*17-j*2} l12 6 V86`} />
        )}
      </g>
    )}
  </svg>;
}

function moveLight({ currentTarget: card, clientX, clientY, pointerType }) {
  if (pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--light-x', (clientX - rect.left) + 'px');
  card.style.setProperty('--light-y', (clientY - rect.top) + 'px');
}

export default function Packages({ language, selected, choose }) {
  const section = useRef(null);
  const ru = language === 'ru';
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    const root = section.current;
    if (location.hash === '#packages') root.scrollIntoView();
    media.add({
      wide: '(min-width: 901px)',
      motion: '(prefers-reduced-motion: no-preference)',
    }, ({ conditions: { wide, motion } }) => {
      if (!motion) return;
      const grid = root.querySelector('.plans');
      const slots = [...grid.children];
      // Measure stationary wrappers so the entrance never shifts its own trigger.
      function entrance(trigger) {
        return gsap.timeline({
          scrollTrigger: {
            trigger, start: 'top 91%', end: 'bottom top',
            toggleActions: 'play complete none reset',
          },
        });
      }
      const heading = root.querySelector('.section-heading');
      entrance(heading).from(heading.children, {
        clipPath: 'inset(0 0 100% 0)', y: 24, stagger: .09, duration: .72, ease: 'power3.out',
      });
      const spread = wide && entrance(grid);
      const timelines = slots.map((slot, i) => {
        const card = slot.querySelector('.plan');
        const side = i - 1;
        const tl = spread || entrance(slot);
        const start = wide && side ? .16 : 0;
        tl.from(card, {
          xPercent: wide ? -side * 97 : 0,
          y: wide ? 76 + Math.abs(side) * 20 : 54,
          rotationY: wide ? -side * 36 : 0,
          rotationZ: wide ? side * 6 : 0,
          rotationX: wide ? 13 : -18,
          scale: wide && side ? .8 : .92,
          opacity: 0, duration: wide ? 1.18 : .82, ease: 'power3.out',
        }, start)
          .fromTo(card.querySelector('.plan-shine'), { backgroundPosition: '100% 0', opacity: 1 }, {
            backgroundPosition: '0% 0', duration: 1.12, ease: 'power2.inOut',
          }, start + .05)
          .from(card.querySelectorAll('path'), {
            strokeDashoffset: 1, stagger: .025, duration: .72, ease: 'power2.inOut',
          }, start + .16)
          .from(card.querySelectorAll('li'), {
            opacity: 0, y: 12, duration: .42, stagger: .055, ease: 'power2.out',
          }, start + .32);
        return tl;
      });
      function showFocusedCard(event) {
        const index = slots.indexOf(event.target.closest('.plan-slot'));
        if (index >= 0) timelines[index].progress(1);
      }
      grid.addEventListener('focusin', showFocusedCard);
      return () => grid.removeEventListener('focusin', showFocusedCard);
    });
    return () => media.revert();
  }, []);
  return <section ref={section} className="packages section" id="packages" aria-labelledby="packages-title">
    <div className="wrap">
      <div className="section-heading">
        <p className="kicker">URBAN International</p>
        <h2 id="packages-title">{ru ? 'Пакеты участия' : 'Participation'} <em>{ru ? 'и продвижения' : 'and promotion packages'}</em></h2>
      </div>
      <div className="plans">
        {plans.map((plan, index) => {
          const [summary, ...items] = plan[language];
          const active = selected === plan.name;
          return <div className="plan-slot" key={plan.name}>
            <article className="plan glass-panel" data-selected={active} onPointerMove={moveLight}>
            <span className="plan-shine" aria-hidden="true" />
            <div className="plan-top"><strong>{price(plan, language)}</strong><Skyline count={index+1}/></div>
            <h3>{plan.name}</h3>
            <p>{summary}</p>
            <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
            <a className="button" href="#regions" onClick={() => choose(plan.name)} aria-label={(ru ? 'Выбрать ' : 'Choose ') + plan.name}>
              {active ? (ru ? 'Выбрано ✓' : 'Selected ✓') : (ru ? 'Выбрать пакет' : 'Choose package')}
            </a>
            </article>
          </div>;
        })}
      </div>
      <p className="jury-note">{ru ? 'Коммерческий пакет не влияет на результаты голосования жюри.' : 'Your choice of package does not affect the results of the jury vote.'}</p>
    </div>
  </section>;
}


