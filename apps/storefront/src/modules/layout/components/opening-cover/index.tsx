/*
 * The opening. It hides the page while it loads: a light rises on a dark stage,
 * the logo is drawn by hand, then the stage parts along the hero's slant. It shows
 * every time the shop is opened or refreshed. Links inside the shop don't load
 * a new document, so they play the page change instead (PageSweep).
 *
 * The state lives in `data-cover` on <html> ("logo", "open", "done") and the
 * looks are in globals.css (.zb-cover*). A plain script runs it, so it works
 * before React has started. Without JavaScript, or if the script fails, the CSS
 * takes the cover away by itself.
 */
const PARTS = "/brand/zarah-beauty-logo-parts.svg"

const run = `(() => {
  const root = document.documentElement
  const set = (state) => { root.dataset.cover = state }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
  const logo = fetch("${PARTS}").then((r) => r.text()).catch(() => {})
  const drawn = Promise.race([logo, wait(1200)])
    .then(() => { set("logo"); return wait(calm ? 500 : 2350) })
    .then(() => { root.dataset.drawn = ""; dispatchEvent(new Event("zb-drawn")) })
  const loaded = new Promise((r) => {
    if (document.readyState === "complete") r()
    else addEventListener("load", r, { once: true })
  }).then(() => document.fonts.ready)
  // The 3D tube on the home page is built once the logo is drawn (afterOpening). It
  // gets a moment to appear, but is not waited for long.
  const stage = async () => {
    for (let i = 0; i < 20 && document.querySelector('[data-testid="hero-stage"][data-ready="false"]'); i++) await wait(100)
  }
  // Never longer than five seconds, however slow the connection.
  Promise.race([Promise.all([drawn, loaded]).then(stage), wait(5000)]).then(async () => {
    set("open")
    await wait(calm ? 300 : 1450)
    set("done")
  })
})()`

/*
 * The written parts of the logo. Each is uncovered by a wide brush that follows
 * its middle line, so it looks drawn. `at` and `takes` are in seconds.
 */
const STROKES = [
  {
    part: "ring",
    brush:
      "M740 742C650 794 545 846 440 853C330 850 225 790 135 680C70 580 55 480 72 400C90 290 160 190 250 130C320 88 400 72 475 78",
    width: 96,
    at: 0.15,
    takes: 1.15,
  },
  {
    part: "curl",
    brush:
      "M482 396C512 425 505 482 450 484C400 480 385 425 405 385C425 345 465 338 560 338L690 338",
    width: 48,
    at: 0.75,
    takes: 0.6,
  },
  {
    part: "stem",
    brush: "M665 310L455 745C445 775 425 795 385 806",
    width: 120,
    at: 1.15,
    takes: 0.4,
  },
  {
    part: "foot",
    brush:
      "M425 789C385 800 345 785 346 755C348 725 390 722 435 733C510 752 590 810 670 840C730 860 800 850 862 806",
    width: 58,
    at: 1.4,
    takes: 0.6,
  },
]

const LETTERS = ["n0", "n1", "n2", "n3"]
const SMALL_LETTERS = ["b0", "b1", "b2", "b3", "b4", "b5"]
const PETALS = [0, 1, 2, 3, 4]

const seconds = (delay: number, duration?: number) => ({
  animationDelay: `${delay}s`,
  ...(duration && { animationDuration: `${duration}s` }),
})

export default function OpeningCover() {
  return (
    <>
      <div className="zb-cover" aria-hidden="true">
        {["left", "right"].map((side) => (
          <div key={side} className={`zb-cover-half zb-cover-${side}`}>
            <div className="zb-cover-light" />
          </div>
        ))}
        <div className="zb-cover-slit" />
        {PETALS.map((petal) => (
          <span key={petal} className="zb-cover-petal" />
        ))}
        <div className="zb-cover-lockup">
          <svg className="zb-cover-logo" viewBox="20 10 1490 890">
            {STROKES.map(({ part, brush, width, at, takes }) => (
              <g key={part}>
                <mask id={`zb-brush-${part}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1530" height="920">
                  <path
                    className="zb-cover-brush"
                    d={brush}
                    pathLength={1}
                    strokeWidth={width}
                    style={seconds(at, takes)}
                  />
                </mask>
                <g mask={`url(#zb-brush-${part})`}>
                  <use href={`${PARTS}#${part}`} />
                </g>
              </g>
            ))}
            <use className="zb-cover-leaf" href={`${PARTS}#leaf`} style={seconds(1.1)} />
            <use className="zb-cover-leaf zb-cover-bud" href={`${PARTS}#bud`} style={seconds(1.25)} />
            {LETTERS.map((letter, i) => (
              <use key={letter} className="zb-cover-letter" href={`${PARTS}#${letter}`} style={seconds(1.35 + i * 0.09)} />
            ))}
            {SMALL_LETTERS.map((letter, i) => (
              <use
                key={letter}
                className="zb-cover-small"
                href={`${PARTS}#${letter}`}
                style={{ ...seconds(1.65), "--from": `${(i - 2.5) * 34}px` } as React.CSSProperties}
              />
            ))}
          </svg>
          <div className="zb-cover-line" />
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: run }} />
    </>
  )
}
