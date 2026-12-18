import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import FadeContent from './components/FadeContent.jsx';
import { copy, privacyLinks } from './content.js';
import Application from './Application';
import Packages, { PackageChoice } from './Packages';
import useSectionMotion from './useSectionMotion';
import './animated.css';
import './packages.css';

gsap.registerPlugin(ScrollTrigger);

const navigation = ['award', 'standards', 'categories', 'packages', 'regions'];
function Brand({ href = '#top' }) {
  return (
    <a className="brand" href={href} aria-label="URBAN International">
      <img src="/media/urban_line_light.png" alt="" width="2600" height="673" />
      <span className="brand-name">International</span>
    </a>
  );
}

function Header({ language, setLanguage, t }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeOnEscape(event) {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      document.getElementById('menu-trigger')?.focus();
    }
  }

  return (
    <header className="site-header" onKeyDown={closeOnEscape}>
      <div className="header-inner">
        <Brand />
        <nav className={menuOpen ? 'site-nav is-open' : 'site-nav'} id="primary-menu">
          {navigation.map((id, index) => (
            <a key={id} href={'#' + id} onClick={() => setMenuOpen(false)}>{t.nav[index]}</a>
          ))}
        </nav>
        <div className="header-actions">
          <div className="languages" role="group" aria-label={t.labelLanguage}>
            {['en', 'ru'].map(code => (
              <button type="button" key={code} aria-pressed={language === code}
                onClick={() => setLanguage(code)} lang={code}>{code.toUpperCase()}</button>
            ))}
          </div>
          <a className="header-cta" href="#regions">{t.action}</a>
          <button type="button" id="menu-trigger" className="menu-trigger" aria-expanded={menuOpen}
            aria-controls="primary-menu" aria-label={menuOpen ? t.closeMenu : t.openMenu}
            onClick={() => setMenuOpen(open => !open)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ t, storyRef }) {
  return (
    <section className="hero" ref={storyRef} aria-labelledby="main-title">
      <div className="hero-stage">
        <div className="hero-media">
          <img src="/media/award.webp" alt={t.heroAlt} width="1536" height="1024" fetchPriority="high" />
        </div>
        <div className="hero-position">
          <div className="hero-copy-frame">
            <FadeContent className="hero-copy" trigger="mount" initialOpacity={0.78} duration={0.42}>
              <p className="kicker hero-kicker">{t.heroLabel}</p>
              <h1 id="main-title">{t.heroMain}<br /> <em>{t.heroEmphasis}</em></h1>
              <p className="hero-description">{t.heroText}</p>
              <a className="button button-primary" href="#regions">{t.action}</a>
            </FadeContent>
          </div>
        </div>
        <div className="award-position" id="award">
          <div className="award-copy">
            <p className="kicker">{t.awardLabel}</p>
            <h2 id="award-title">{t.awardMain}<br /> <em>{t.awardEmphasis}</em></h2>
            <p className="hero-description">{t.awardText}</p>
          </div>
        </div>
        <div className="hero-cue">
          <a href="#award"><span aria-hidden="true" />{t.scroll}</a>
        </div>
      </div>
    </section>
  );
}

function App() {
  useSectionMotion();
  const [language, setLanguage] = useState('en');
  const [selected, setSelected] = useState('');
  const storyRef = useRef(null);
  const t = copy[language];

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ duration: 0.9 });
      const frame = time => lenis.raf(time * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(frame);

      const stage = storyRef.current.querySelector('.hero-stage');
      const scrollStory = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: storyRef.current,
          start: 'top top',
          end: () => 'bottom ' + stage.offsetHeight,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      scrollStory
        .fromTo('.hero-media img', { scale: 1 }, {
          scale: () => window.matchMedia('(max-width: 720px)').matches ? 1.09 : 1.35,
          duration: 1,
        }, 0)
        .to('.hero-copy-frame', { autoAlpha: 0, y: -27, filter: 'blur(3px)', duration: 0.24 }, 0.30)
        .to('.hero-cue', { autoAlpha: 0, duration: 0.2 }, 0.19)
        .fromTo('.award-copy', { autoAlpha: 0, y: 27, filter: 'blur(3px)' }, {
          autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.24,
        }, 0.33);

      function scrollToAward(immediate = false) {
        const { start, end } = scrollStory.scrollTrigger;
        lenis.scrollTo(start + (end - start) * 0.72, { immediate });
      }

      const initialAnchor = window.location.hash === '#award'
        ? requestAnimationFrame(() => scrollToAward(true))
        : null;
      function followAnchor(event) {
        const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
        if (!anchor || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const hash = anchor.getAttribute('href');
        const target = document.getElementById(hash.slice(1));
        if (!target) return;
        event.preventDefault();
        if (window.location.hash !== hash) history.pushState(null, '', hash);

        if (hash === '#award') {
          scrollToAward();
          return;
        }
        // Lenis already accounts for the target's scroll-margin-top.
        lenis.scrollTo(target);
        if (hash === '#main-content') target.focus({ preventScroll: true });
      }

      document.addEventListener('click', followAnchor);
      return () => {
        if (initialAnchor !== null) cancelAnimationFrame(initialAnchor);
        gsap.ticker.remove(frame);
        lenis.destroy();
        document.removeEventListener('click', followAnchor);
      };
    });
    return () => media.revert();
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'ru' ? 'Премия URBAN International' : 'URBAN International Awards';
    ScrollTrigger.refresh();
  }, [language]);

  return (
    <div id="top">
      <a className="skip-link" href="#main-content">{t.jump}</a>
      <Header language={language} setLanguage={setLanguage} t={t} />
      <main id="main-content" tabIndex="-1">
        <Hero t={t} storyRef={storyRef} />
        <section className="standards section" id="standards" aria-labelledby="standards-title">
          <div className="wrap standards-inner">
            <div className="standards-visual">
              <img src="/media/architecture.webp" alt={t.architectureAlt} width="1536" height="1024" loading="lazy" />
              <div className="architecture-blinds" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => <span className="architecture-shutter" key={index} />)}
              </div>
            </div>
            <div className="section-heading">
              <p className="kicker">{t.standardsLabel}</p>
              <h2 id="standards-title">{t.standardsMain}<br /> <em>{t.standardsEmphasis}</em></h2>
              <p className="section-lead">{t.standardsText}</p>
              <ol className="steps">
                {t.steps.map(([title, description], index) => (
                  <li key={index}><h3>{title}</h3><p>{description}</p></li>
                ))}
              </ol>
            </div>
          </div>
        </section>
        <section className="categories section" id="categories" aria-labelledby="categories-title">
          <div className="wrap category-inner">
            <div className="section-heading">
              <p className="kicker">{t.categoriesLabel}</p>
              <h2 id="categories-title">{t.categoriesMain} <em>{t.categoriesEmphasis}</em></h2>
            </div>
            <div className="category-list glass-panel">
              {t.categories.map(([title, description], index) => (
                <details key={index} name="categories">
                  <summary>{title}<span aria-hidden="true" /></summary>
                  <p>{description}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <Packages language={language} selected={selected} choose={setSelected} />
        <Application language={language} t={t}>
          <PackageChoice language={language} selected={selected} choose={setSelected} />
        </Application>
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <Brand />
          <a className="footer-policy" href={privacyLinks.policy} target="_blank" rel="noopener noreferrer">{t.policy}</a>
          <a href="#top">{t.back}</a>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
