import { useRef } from 'react'
import { model } from '../lib/items'
import { gsap, MOTION, useGSAP } from '../lib/motion'

const STEPS = [
  ['Two people write reports', 'One lost a pair of headphones. Someone else picked them up in the library.'],
  ['CampusFind matches them', 'It compares the type, the words, the place and the date, and tells you why they fit.'],
  ['A question proves the owner', 'The finder asks something only the owner knows. Phone numbers appear after a right answer.'],
]

// Two halves of a torn page find each other while you scroll
export default function HowItWorks() {
  const root = useRef(null)

  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const score = { value: 0 }
      const number = root.current.querySelector('.score b')
      const steps = gsap.utils.toArray('.step')
      const far = () => window.innerWidth * 0.75
      const show = (i, at) => {
        timeline.to(steps[i - 1], { autoAlpha: 0, yPercent: -40, duration: 0.35 }, at)
        timeline.fromTo(steps[i], { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 0.35 }, at + 0.25)
      }
      root.current.classList.add('moving')
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      })
      timeline
        .fromTo('.half-lost', { x: () => -far(), rotation: -24 }, { x: () => -window.innerWidth * 0.05, rotation: -7, duration: 1, ease: 'power2.out' }, 0)
        .fromTo('.half-found', { x: far, rotation: 24 }, { x: () => window.innerWidth * 0.05, rotation: 6, duration: 1, ease: 'power2.out' }, 0.1)
      show(1, 1.3)
      timeline
        .to('.half', { x: 0, rotation: 0, duration: 0.6, ease: 'back.in(1.4)' }, 1.35)
        .fromTo('.score', { scale: 0, rotation: -50 }, { scale: 1, rotation: -9, duration: 0.3, ease: 'back.out(2.2)' }, 1.95)
        .to(score, { value: 95, duration: 0.6, onUpdate: () => { number.textContent = `${Math.round(score.value)}%` } }, 1.95)
      show(2, 2.9)
      timeline
        .to('.torn-page', { y: () => -window.innerHeight * 0.05, scale: 0.88, duration: 0.5, ease: 'power1.inOut' }, 2.9)
        .fromTo('.bubble-ask', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.8)' }, 3.2)
        .fromTo('.bubble-answer', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.8)' }, 3.6)
        .to({}, { duration: 0.5 })
    })
  }, { scope: root })

  return (
    <section className="how" ref={root}>
      <div className="how-stage">
        <h2>How things get home</h2>
        <div className="torn-page" aria-hidden="true">
          <div className="half half-lost">
            <p className="half-title">Lost</p>
            <img src={model('HEADPHONES')} alt="" />
            <p>Blue headphones<br />Library, Tuesday</p>
          </div>
          <div className="half half-found">
            <p className="half-title">Found</p>
            <img src={model('HEADPHONES')} alt="" />
            <p>Headphones, blue<br />Library, Wednesday</p>
          </div>
          <p className="score"><b>95%</b> match</p>
          <p className="bubble bubble-ask">What sticker is on them?</p>
          <p className="bubble bubble-answer">A sun, on the left cup</p>
        </div>
        <ol className="steps">
          {STEPS.map(([title, text]) => <li className="step" key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </div>
    </section>
  )
}
