import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { CATEGORIES, model } from '../lib/items'
import { canMove } from '../lib/motion'

const NAMES = Object.keys(CATEGORIES)

// Lost things rain into the footer and can be thrown around with the pointer
export default function Footer() {
  const pit = useRef(null)
  const { pathname } = useLocation()
  const [failed, setFailed] = useState(false)
  const playful = pathname === '/' && !failed

  useEffect(() => {
    const box = pit.current
    if (!playful || !box || !canMove()) return
    let stop
    let gone = false
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      try {
        const { startPile } = await import('../lib/pile')
        if (!gone) stop = startPile(box)
      } catch {
        setFailed(true)
      }
    }, { threshold: 0.25 })
    near.observe(box)
    return () => { gone = true; near.disconnect(); stop?.() }
  }, [playful])

  return (
    <footer className={playful ? 'footer playful' : 'footer'}>
      {playful && (
        <div className="pit" ref={pit} aria-hidden="true">
          <p className="pit-word">Bring it home</p>
          {[...NAMES, 'KEYS', 'BOTTLE', 'UMBRELLA'].map((name, i) => <img key={i} src={model(name)} alt="" loading="lazy" draggable="false" />)}
        </div>
      )}
      <div className="footer-line">
        <p>This is a demo. The people and items are made up, and everything resets at 3 AM every night.</p>
        <p>Made by <a href="https://main.d3p948y91p8xh8.amplifyapp.com">Lalit Chaudhary</a></p>
        <p><Link to="/report/found">I found something</Link></p>
      </div>
    </footer>
  )
}
