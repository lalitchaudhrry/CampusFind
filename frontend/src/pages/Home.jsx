import { useRef } from 'react'
import { Link } from 'react-router'
import Hero from '../components/Hero'
import HowItWorks from '../components/HowItWorks'
import ItemCard from '../components/ItemCard'
import { Problem } from '../components/Status'
import useApi from '../lib/useApi'
import { gsap, MOTION, useGSAP } from '../lib/motion'

function Latest() {
  const root = useRef(null)
  const found = useApi('/found')
  const stats = useApi('/stats')
  const items = found.data?.items.slice(0, 7)

  useGSAP(() => {
    if (!items) return
    gsap.matchMedia().add(`${MOTION} and (min-width: 761px)`, () => {
      const rail = root.current.querySelector('.rail')
      gsap.to(rail, {
        x: () => -(rail.scrollWidth - root.current.clientWidth),
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${rail.scrollWidth - root.current.clientWidth}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
      })
    })
  }, { scope: root, dependencies: [found.data] })

  return (
    <section className="latest" ref={root}>
      <div className="latest-head">
        <h2>Waiting for their owners</h2>
        {stats.data && <p>{stats.data.found} things found, {stats.data.lost} still lost. {stats.data.returned} back home so far.</p>}
      </div>
      {found.error && <Problem error={found.error} retry={found.reload} />}
      <div className="rail">
        {items?.map((item) => <ItemCard key={item.id} item={item} />)}
        {items && <Link className="rail-end" to="/board?type=found">See the whole board</Link>}
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <title>CampusFind, the campus lost and found</title>
      <Hero />
      <HowItWorks />
      <Latest />
    </>
  )
}
