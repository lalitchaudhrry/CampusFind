import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { canMove, ScrollTrigger } from '../lib/motion'

export default function Hero() {
  const track = useRef(null)
  const canvas = useRef(null)
  const [ready, setReady] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!canMove()) return
    let hero
    let trigger
    let gone = false
    const start = async () => {
      try {
        const { startHero } = await import('../three/hero')
        if (gone) return
        hero = await startHero(canvas.current, { onReady: () => setReady(true) })
        if (gone) return hero.destroy()
        trigger = ScrollTrigger.create({
          trigger: track.current, start: 'top top', end: 'bottom bottom',
          onUpdate: ({ progress }) => hero.setProgress(progress),
          onRefresh: ({ progress }) => hero.setProgress(progress),
        })
      } catch (error) {
        // No 3D on this device: the still picture stays
        console.warn('Opening scene is off:', error.message)
      }
    }
    start()
    return () => { gone = true; trigger?.kill(); hero?.destroy() }
  }, [])

  const search = (event) => {
    event.preventDefault()
    const keyword = new FormData(event.currentTarget).get('keyword').trim()
    navigate(`/board?type=found${keyword ? `&keyword=${encodeURIComponent(keyword)}` : ''}`)
  }

  return (
    <section className="hero" ref={track}>
      <div className="hero-stage">
        <picture>
          <source media="(max-aspect-ratio: 85/100)" srcSet="/art/hero-tall.webp" />
          <img className="hero-still" src="/art/hero-wide.webp" alt="" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} className={ready ? 'on' : ''} aria-hidden="true" />
        <h1 className="hidden">Lost it? Found it!</h1>
        <div className="hero-ground">
          <form className="hero-search" onSubmit={search} role="search">
            <label htmlFor="hero-keyword">What did you lose?</label>
            <div>
              <input id="hero-keyword" name="keyword" placeholder="Blue headphones" autoComplete="off" maxLength="80" />
              <button className="button">Search</button>
            </div>
          </form>
          <p>
            Search what people found on campus, or <Link to="/report/lost">report what you lost</Link> and
            CampusFind looks for matches. Found something? <Link to="/report/found">Hand it in here</Link>.
          </p>
        </div>
      </div>
    </section>
  )
}
