import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import './ScrollSections.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const FEATURES = [
  {
    icon: '⚡',
    title: 'Buttery 60 fps',
    body: 'Transforms and opacity stay on the compositor, so motion never blocks the main thread.',
  },
  {
    icon: '🎯',
    title: 'ScrollTrigger',
    body: 'Tie any animation to scroll position — reveal, pin, scrub or parallax.',
  },
  {
    icon: '📜',
    title: 'Timelines',
    body: 'Sequence complex motion with precise control and zero timing math.',
  },
  {
    icon: '🎚️',
    title: 'Stagger',
    body: 'Animate lists and grids with one line and a natural cascade.',
  },
  {
    icon: '🧹',
    title: 'useGSAP',
    body: 'Automatic cleanup in React — every tween and trigger reverts on unmount.',
  },
  {
    icon: '♿',
    title: 'Reduced motion',
    body: 'matchMedia respects the user’s motion preference out of the box.',
  },
]

const PANELS = [
  { tag: 'Reveal', title: 'Fade in on scroll', body: 'Elements rise into view exactly when they enter the viewport.' },
  { tag: 'Pin', title: 'Pin & scrub', body: 'Hold a section in place and drive its motion straight from the scrollbar.' },
  { tag: 'Story', title: 'Scroll sideways', body: 'You scroll down, the panels move across — you’re doing it right now.' },
  { tag: 'Clean', title: 'Cleanup, handled', body: 'useGSAP reverts every tween and ScrollTrigger when this unmounts.' },
]

const STATS = [
  { value: 60, suffix: 'fps', label: 'Compositor-friendly by default' },
  { value: 100, suffix: '%', label: 'Auto-cleanup with useGSAP' },
  { value: 30, suffix: '+', label: 'Eases & plugins to explore' },
]

export default function ScrollSections() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // A) Feature cards — batched stagger reveal (one ScrollTrigger per
        // card, callbacks coalesced). Efficient alternative to IntersectionObserver.
        gsap.set('.feature', { autoAlpha: 0, y: 48 })
        ScrollTrigger.batch('.feature', {
          start: 'top 85%',
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: 'power3.out',
              stagger: 0.12,
              overwrite: true,
            }),
          onLeaveBack: (batch) =>
            gsap.to(batch, { autoAlpha: 0, y: 48, stagger: 0.08, overwrite: true }),
        })

        // B) Pinned horizontal scroll — scroll down, the track moves sideways.
        // ease:"none" + scrub keep scroll position and x position in lockstep.
        const track = root.current!.querySelector<HTMLElement>('.h-track')!
        const panels = gsap.utils.toArray<HTMLElement>('.panel')
        const distance = () => track.scrollWidth - window.innerWidth

        const horizontal = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.h-scroll',
            start: 'top top',
            end: () => '+=' + distance(),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })

        // Reveal each panel's content as it slides toward center. These nested
        // triggers ride the horizontal tween via containerAnimation.
        panels.forEach((panel) => {
          gsap.from(panel.querySelector('.panel__inner'), {
            autoAlpha: 0,
            yPercent: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              containerAnimation: horizontal,
              start: 'left center',
              end: 'center center',
              scrub: true,
            },
          })
        })

        // C) Stats — numbers count up once when they scroll into view.
        gsap.utils.toArray<HTMLElement>('.stat__val').forEach((el) => {
          const end = Number(el.dataset.value) || 0
          const counter = { v: 0 }
          el.textContent = '0' // start from 0 for animated users (no flash)
          gsap.to(counter, {
            v: end,
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            onUpdate: () => {
              el.textContent = String(Math.round(counter.v))
            },
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <div className="sections" ref={root}>
      {/* A) Feature cards */}
      <section className="features">
        <p className="features__kicker">Why GSAP</p>
        <h2 className="features__title">Everything you need to move</h2>
        <div className="features__grid">
          {FEATURES.map((f) => (
            <article className="feature" key={f.title}>
              <span className="feature__icon" aria-hidden="true">
                {f.icon}
              </span>
              <h3 className="feature__title">{f.title}</h3>
              <p className="feature__body">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* B) Pinned horizontal scroll */}
      <section className="h-scroll">
        <div className="h-track">
          {PANELS.map((p, i) => (
            <article className={`panel panel--${i + 1}`} key={p.title}>
              <div className="panel__inner">
                <span className="panel__tag">{p.tag}</span>
                <span className="panel__num">0{i + 1}</span>
                <h3 className="panel__title">{p.title}</h3>
                <p className="panel__body">{p.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* C) Stats + CTA */}
      <section className="stats">
        <div className="stats__grid">
          {STATS.map((s) => (
            <div className="stat" key={s.label}>
              <div className="stat__num">
                <span className="stat__val" data-value={s.value}>
                  {s.value}
                </span>
                <span className="stat__suffix">{s.suffix}</span>
              </div>
              <p className="stat__label">{s.label}</p>
            </div>
          ))}
        </div>

        <h2 className="stats__cta">Ready to make it move?</h2>
        <a className="stats__btn" href="#start">
          Get the starter
        </a>
      </section>
    </div>
  )
}
