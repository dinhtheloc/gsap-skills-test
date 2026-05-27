import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import './Hero.css'

// Register once at module scope. useGSAP gives us automatic cleanup
// (animations + ScrollTriggers reverted on unmount) which keeps things leak-free.
gsap.registerPlugin(useGSAP, ScrollTrigger)

type HeroProps = {
  /** Set true to render ScrollTrigger's start/end markers for debugging. */
  debug?: boolean
}

export default function Hero({ debug = false }: HeroProps) {
  const container = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      // matchMedia => animation only runs for users who haven't requested
      // reduced motion. Reduced-motion users see the final layout immediately.
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1) Entrance — staggered reveal on load (transform + opacity only).
        // Title lines slide up inside overflow-hidden masks.
        const intro = gsap.timeline({
          defaults: { ease: 'power3.out', duration: 0.9 },
        })

        intro
          .from('.hero__eyebrow', { autoAlpha: 0, y: 24 })
          .from(
            '.hero__line',
            { yPercent: 110, autoAlpha: 0, duration: 1, stagger: 0.12 },
            '-=0.55',
          )
          .from('.hero__subtitle', { autoAlpha: 0, y: 24 }, '-=0.6')
          .from(
            '.hero__actions > *',
            { autoAlpha: 0, y: 20, stagger: 0.1 },
            '-=0.6',
          )
          .from(
            '.hero__chip',
            { autoAlpha: 0, scale: 0.7, stagger: 0.08 },
            '-=0.7',
          )
          .from('.hero__scroll', { autoAlpha: 0, y: 12 }, '-=0.4')

        // Looping scroll-cue nudge (transform only).
        gsap.to('.hero__scroll-dot', {
          y: 9,
          repeat: -1,
          yoyo: true,
          duration: 1,
          ease: 'power1.inOut',
        })

        // 2) Parallax — every [data-speed] layer travels a different distance,
        // scrubbed 1:1 to scroll. Positive = drifts DOWN (reads as further
        // away), negative = drifts UP (reads as closer). That divergence
        // between layers is what the eye perceives as depth.
        gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((layer) => {
          const speed = Number(layer.dataset.speed) || 0
          gsap.to(layer, {
            // Travel a fraction of the hero's height, so movement is obvious
            // and resolution-independent. Recomputed on refresh/resize.
            y: () => (container.current?.offsetHeight ?? 0) * speed,
            ease: 'none',
            scrollTrigger: {
              trigger: container.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
              markers: debug,
            },
          })
        })

        // 3) Content lifts + fades as the hero scrolls out of view.
        gsap.to('.hero__content', {
          yPercent: -12,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: container.current,
            start: 'top top',
            end: '60% top',
            scrub: true,
            markers: debug,
          },
        })
      })
    },
    { scope: container, dependencies: [debug], revertOnUpdate: true },
  )

  return (
    <section className="hero" ref={container}>
      {/* Background plane — furthest away, drifts slowly downward. */}
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__orb hero__orb--a" data-speed="0.32" />
        <span className="hero__orb hero__orb--b" data-speed="0.55" />
        <span className="hero__orb hero__orb--c" data-speed="0.18" />
        <span className="hero__grid" data-speed="0.12" />
      </div>

      {/* Mid-ground chips — float against the background; some rise, some
          sink, so the parallax is unmistakable. */}
      <div className="hero__float" aria-hidden="true">
        <span className="hero__chip hero__chip--1" data-speed="-0.35">
          stagger
        </span>
        <span className="hero__chip hero__chip--2" data-speed="0.6">
          scrub
        </span>
        <span className="hero__chip hero__chip--3" data-speed="-0.5">
          60&nbsp;fps
        </span>
        <span className="hero__chip hero__chip--4" data-speed="0.42">
          parallax
        </span>
      </div>

      <div className="hero__content">
        <p className="hero__eyebrow">
          <span className="hero__dot" /> Powered by GSAP · ScrollTrigger
        </p>

        <h1 className="hero__title">
          <span className="hero__line-mask">
            <span className="hero__line">Where motion meets</span>
          </span>
          <span className="hero__line-mask">
            <span className="hero__line">
              <em>meaningful</em> design
            </span>
          </span>
        </h1>

        <p className="hero__subtitle">
          A performant hero built with GSAP — staggered reveals on load and
          buttery scroll parallax, cleaned up the React way with{' '}
          <code>useGSAP</code>.
        </p>

        <div className="hero__actions">
          <a className="hero__btn hero__btn--primary" href="#start">
            Get started
          </a>
          <a className="hero__btn hero__btn--ghost" href="#docs">
            View docs
          </a>
        </div>
      </div>

      <div className="hero__scroll">
        <span className="hero__scroll-track">
          <span className="hero__scroll-dot" />
        </span>
        Scroll to explore
      </div>
    </section>
  )
}
