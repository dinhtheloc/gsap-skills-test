import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CustomEase } from 'gsap/CustomEase'
import { CustomWiggle } from 'gsap/CustomWiggle'
import './OverwriteDemo.css'

// CustomWiggle needs CustomEase. Both register once at module scope.
gsap.registerPlugin(useGSAP, CustomEase, CustomWiggle)

type Overwrite = boolean | 'auto'

type Column = {
  /** GSAP overwrite mode driving the magnetic tweens. */
  mode: Overwrite
  /** Run the looping attention wiggle so overwrite has something to conflict with. */
  wiggle: boolean
  /** Color/gradient variant on the button. */
  variant: 'summer' | 'danger' | 'orange' | 'macha'
  label: string
  title: string
  sub: string
  /** Index into CODE_SNIPPETS for the </> peek modal. */
  code: number
}

const COLUMNS: Column[] = [
  {
    mode: true,
    wiggle: false,
    variant: 'summer',
    label: 'dynamic',
    title: 'magnetic only',
    sub: 'no wiggle, overwrite: true',
    code: 2,
  },
  {
    mode: false,
    wiggle: false,
    variant: 'danger',
    label: 'false',
    title: 'overwrite: false',
    sub: 'tweens may conflict',
    code: 3,
  },
  {
    mode: true,
    wiggle: true,
    variant: 'orange',
    label: 'true',
    title: 'overwrite: true',
    sub: 'kills ALL other tweens on target',
    code: 0,
  },
  {
    mode: 'auto',
    wiggle: true,
    variant: 'macha',
    label: 'auto',
    title: 'overwrite: "auto"',
    sub: 'kills only conflicting props',
    code: 1,
  },
]

const CODE_SNIPPETS: string[] = [
  // 0 — overwrite: true + wiggle
  `// wiggle loop
gsap.to(btn, {
  rotation: 12,
  duration: 1.5,
  repeat: -1,
  ease: "wiggle({wiggles:8, type:easeOut})"
});

// magnetic pull — overwrite: true kills the wiggle!
zone.addEventListener("mousemove", (e) => {
  gsap.to(btn, {
    x: x * strength,
    y: y * strength,
    duration: 0.4,
    ease: "power2.out",
    overwrite: true
  });
});

zone.addEventListener("mouseleave", () => {
  gsap.to(btn, { x: 0, y: 0,
    duration: 0.7,
    ease: "elastic.out(1, 0.4)",
    overwrite: true
  });
});`,
  // 1 — overwrite: "auto" + wiggle
  `// wiggle loop
gsap.to(btn, {
  rotation: 12,
  duration: 1.5,
  repeat: -1,
  ease: "wiggle({wiggles:8, type:easeOut})"
});

// magnetic pull — overwrite: "auto" keeps the wiggle!
zone.addEventListener("mousemove", (e) => {
  gsap.to(btn, {
    x: x * strength,
    y: y * strength,
    duration: 0.4,
    ease: "power2.out",
    overwrite: "auto"
  });
});

zone.addEventListener("mouseleave", () => {
  gsap.to(btn, { x: 0, y: 0,
    duration: 0.7,
    ease: "elastic.out(1, 0.4)",
    overwrite: "auto"
  });
  // wiggle is still running
});`,
  // 2 — no wiggle, overwrite: true
  `// no wiggle — simply overwriting x and y.
zone.addEventListener("mousemove", (e) => {
  gsap.to(btn, {
    x: x * strength,
    y: y * strength,
    duration: 0.4,
    ease: "power2.out",
    overwrite: true
  });
});

zone.addEventListener("mouseleave", () => {
  gsap.to(btn, {
    x: 0, y: 0,
    duration: 0.7,
    ease: "elastic.out(1, 0.4)",
    overwrite: true
  });
});`,
  // 3 — overwrite: false (long move, snappy leave)
  `// magnetic pull — LONG duration on mousemove
zone.addEventListener("mousemove", (e) => {
  gsap.to(btn, {
    x: x * strength,
    y: y * strength,
    duration: 1.5,        // slow follow
    ease: "power2.out",
    overwrite: false       // default — won't kill anything
  });
});

// SHORT snappy mouseleave — finishes fast,
// but the old long mousemove tween is still going
// and reclaims x/y → visible snap-back!
zone.addEventListener("mouseleave", () => {
  gsap.to(btn, { x: 0, y: 0,
    duration: 0.15,
    ease: "power2.out",
    overwrite: false
  });
});`,
]

const STRENGTH = 0.4
const LABEL_STRENGTH = 0.24

export default function OverwriteDemo() {
  const root = useRef<HTMLDivElement>(null)
  const [openCode, setOpenCode] = useState<number | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Reduced-motion users get the static buttons — no wiggle, no follow.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const zones = gsap.utils.toArray<HTMLElement>('.mag-zone')
        // Track each zone's listeners so we can detach them on cleanup.
        const teardowns: Array<() => void> = []

        zones.forEach((zone) => {
          const btn = zone.querySelector<HTMLElement>('.mag-btn')!
          const label = btn.querySelector<HTMLElement>('.label')!
          const overwrite = zone.dataset.mode as 'true' | 'false' | 'auto'
          const ow: Overwrite =
            overwrite === 'true' ? true : overwrite === 'false' ? false : 'auto'
          const isFalse = overwrite === 'false'

          // Attention-seeking wiggle — the loop overwrite has to contend with.
          if (zone.dataset.wiggle === 'true') {
            gsap.to(btn, {
              rotation: 12,
              duration: 1.5,
              repeat: -1,
              ease: 'wiggle({wiggles:8,type:easeOut})',
            })
          }

          const onMove = (e: MouseEvent) => {
            const rect = zone.getBoundingClientRect()
            const mapX = gsap.utils.mapRange(
              rect.left,
              rect.right,
              -rect.width / 2,
              rect.width / 2,
              e.clientX,
            )
            const mapY = gsap.utils.mapRange(
              rect.top,
              rect.bottom,
              -rect.height / 2,
              rect.height / 2,
              e.clientY,
            )

            gsap.to(btn, {
              x: mapX * STRENGTH,
              y: mapY * STRENGTH,
              duration: isFalse ? 1.5 : 0.4,
              ease: 'power2.out',
              overwrite: ow,
            })
            gsap.to(label, {
              x: mapX * LABEL_STRENGTH,
              y: mapY * LABEL_STRENGTH,
              duration: isFalse ? 1.5 : 0.4,
              ease: 'power2.out',
              overwrite: true,
            })
          }

          const onLeave = () => {
            gsap.to(btn, {
              x: 0,
              y: 0,
              duration: isFalse ? 0.15 : 0.7,
              ease: isFalse ? 'power2.out' : 'elastic.out(1,0.4)',
              overwrite: ow,
            })
            gsap.to(label, {
              x: 0,
              y: 0,
              duration: isFalse ? 0.15 : 0.7,
              ease: isFalse ? 'power2.out' : 'elastic.out(1,0.4)',
              overwrite: true,
            })
          }

          zone.addEventListener('mousemove', onMove)
          zone.addEventListener('mouseleave', onLeave)
          teardowns.push(() => {
            zone.removeEventListener('mousemove', onMove)
            zone.removeEventListener('mouseleave', onLeave)
          })
        })

        // useGSAP reverts the tweens; we detach the DOM listeners ourselves.
        return () => teardowns.forEach((fn) => fn())
      })
    },
    { scope: root },
  )

  return (
    <div className="ow" ref={root}>
      <div className="ow__header">
        <h1 className="ow__title">
          Dynamic tweens
          <br />
          <code>overwrite: true</code> vs <code>"auto"</code>
        </h1>
      </div>

      <div className="ow__area">
        {COLUMNS.map((col) => (
          <div className="ow__col" key={col.label}>
            <div className="ow__label">
              <b>{col.title}</b>
              <br />
              {col.sub}
            </div>

            <div
              className="mag-zone"
              data-mode={String(col.mode)}
              data-wiggle={String(col.wiggle)}
            >
              <button className={`mag-btn ${col.variant}`} type="button">
                <span className="bg" aria-hidden="true" />
                <span className="label">{col.label}</span>
              </button>
            </div>

            <button
              className="code-peek"
              type="button"
              onClick={() => setOpenCode(col.code)}
              aria-label="View code"
            >
              &lt;/&gt;
            </button>
          </div>
        ))}
      </div>

      {openCode !== null && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenCode(null)
          }}
        >
          <div className="modal">
            <button
              className="modal-close"
              type="button"
              onClick={() => setOpenCode(null)}
              aria-label="Close"
            >
              ×
            </button>
            <pre>
              <code className="language-js">{CODE_SNIPPETS[openCode]}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
