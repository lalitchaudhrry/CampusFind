import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import ItemCard, { ItemPicture } from '../components/ItemCard'
import { Empty, Loading, Problem } from '../components/Status'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { linkTo } from '../lib/items'
import useApi from '../lib/useApi'

export default function Mine() {
  const { user, logOut } = useAuth()
  if (!user) return <Navigate to="/login" replace state={{ from: '/mine' }} />
  return (
    <div className="page mine">
      <title>My items | CampusFind</title>
      <div className="mine-top">
        <h1>Hello, {user.fullName.split(' ')[0]}</h1>
        <button className="button plain" onClick={logOut}>Log out</button>
      </div>
      <Lists />
    </div>
  )
}

function Lists() {
  const received = useApi('/claims/received')
  const made = useApi('/claims/made')
  const lost = useApi('/lost/my-items')
  const found = useApi('/found/my-items')
  const all = [received, made, lost, found]
  const failed = all.find((it) => it.error)
  if (failed) return <Problem error={failed.error} retry={() => all.forEach((it) => it.reload())} />
  if (all.some((it) => !it.data)) return <Loading />

  if (all.every((it) => !it.data.length)) {
    return (
      <Empty category="BAG" title="Nothing here yet">
        <p>Your reports and claims will show up here.</p>
        <p className="buttons"><Link className="button" to="/report/lost">I lost something</Link><Link className="button" to="/report/found">I found something</Link></p>
      </Empty>
    )
  }
  return (
    <>
      {received.data.length > 0 && (
        <section>
          <h2>Claims on what you found</h2>
          <ul className="claims">{received.data.map((claim) => <Received key={claim.id} claim={claim} done={() => { received.reload(); found.reload() }} />)}</ul>
        </section>
      )}
      {made.data.length > 0 && (
        <section>
          <h2>Your claims</h2>
          <ul className="claims">{made.data.map((claim) => <Made key={claim.id} claim={claim} />)}</ul>
        </section>
      )}
      <Reports title="What you lost" items={lost.data} link="/report/lost" label="Report a lost item" />
      <Reports title="What you found" items={found.data} link="/report/found" label="Report a found item" />
    </>
  )
}

const Reports = ({ title, items, link, label }) => (
  <section>
    <h2>{title}</h2>
    <div className="grid">
      {items.map((item) => <ItemCard key={item.id} item={item}>{item.status === 'RETURNED' && <span className="stamp">Back home</span>}</ItemCard>)}
      <Link className="add" to={link}>{label}</Link>
    </div>
  </section>
)

const Contact = ({ person }) => (
  <p className="contact">
    {person.fullName}<br />
    <a href={`tel:${person.phone.replaceAll(' ', '')}`}>{person.phone}</a><br />
    <a href={`mailto:${person.email}`}>{person.email}</a>
  </p>
)

function Received({ claim, done }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const decide = async (answer) => {
    setBusy(true)
    try {
      await api(`/claims/${claim.id}/${answer}`, { method: 'POST' })
      done()
    } catch (problem) {
      setError(problem)
      setBusy(false)
    }
  }
  return (
    <li className="claim">
      <Link to={linkTo(claim.item)}><ItemPicture item={claim.item} /></Link>
      <div>
        <h3>{claim.claimantName} says the {claim.item.itemName.toLowerCase()} is theirs</h3>
        <p>You asked: {claim.item.secretQuestion}</p>
        <blockquote>{claim.answer}</blockquote>
        {claim.status === 'PENDING' && (
          <p className="buttons">
            <button className="button" disabled={busy} onClick={() => decide('accept')}>Right, it’s theirs</button>
            <button className="button plain" disabled={busy} onClick={() => decide('reject')}>Wrong answer</button>
          </p>
        )}
        {claim.status === 'REJECTED' && <p>You turned this claim down.</p>}
        {claim.contact && <><p>Arrange to meet:</p><Contact person={claim.contact} /></>}
        {error && <p className="wrong" role="alert">{error.message}</p>}
      </div>
    </li>
  )
}

const REPLY = { PENDING: 'Waiting for the finder to check your answer.', REJECTED: 'The finder thinks it belongs to someone else.' }

const Made = ({ claim }) => (
  <li className="claim">
    <Link to={linkTo(claim.item)}><ItemPicture item={claim.item} /></Link>
    <div>
      <h3>{claim.item.itemName}</h3>
      <p>You answered: {claim.answer}</p>
      {claim.contact ? <><p>It’s yours. Arrange to pick it up:</p><Contact person={claim.contact} /></> : <p>{REPLY[claim.status]}</p>}
    </div>
  </li>
)
