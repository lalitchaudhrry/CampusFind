import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ItemPicture } from '../components/ItemCard'
import { Loading, Problem } from '../components/Status'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { linkTo, when } from '../lib/items'
import useApi from '../lib/useApi'
import { NotFound } from './Problem'

export default function ItemPage() {
  const { type, id } = useParams()
  const { data: item, error, loading, reload } = useApi(`/${type}/${id}`)
  if (type !== 'lost' && type !== 'found') return <NotFound />
  if (error?.status === 404) return <NotFound title="This report was removed" />
  if (error) return <div className="page"><Problem error={error} retry={reload} /></div>
  if (!item || loading) return <div className="page"><Loading /></div>
  return <Item key={type + id} item={item} reload={reload} />
}

function Item({ item, reload }) {
  const lost = item.type === 'LOST'
  const open = item.status === 'OPEN'
  return (
    <div className="page item">
      <title>{`${item.itemName} | CampusFind`}</title>
      <ItemPicture item={item} className="big" />
      <div className="item-text">
        <h1>{item.itemName}</h1>
        <p className="item-where">{lost ? 'Lost' : 'Found'} {when(item.date)}, {item.location}</p>
        <p className="item-about">{item.description}</p>
        <p>Posted by {item.mine ? 'you' : item.postedBy}</p>
        {!open && <p className="stamp">Back home</p>}
        {item.mine && <OwnerActions item={item} reload={reload} />}
        {open && !item.mine && !lost && <ClaimForm item={item} />}
        {open && !item.mine && lost && (
          <p className="buttons"><Link className="button" to={`/report/found?category=${item.category}&name=${encodeURIComponent(item.itemName)}`}>I found this</Link></p>
        )}
      </div>
      {open && <Matches item={item} />}
    </div>
  )
}

function OwnerActions({ item, reload }) {
  const navigate = useNavigate()
  const [sure, setSure] = useState(false)
  const [error, setError] = useState(null)
  const base = `/${item.type.toLowerCase()}/${item.id}`
  const run = async (work) => {
    try {
      await work()
    } catch (problem) {
      setError(problem)
    }
  }
  const remove = () => run(async () => { await api(base, { method: 'DELETE' }); navigate('/mine') })
  const markReturned = () => run(async () => { await api(`${base}/returned`, { method: 'POST' }); reload() })

  return (
    <>
      <p className="buttons">
        {item.status === 'OPEN' && <Link className="button" to={`${linkTo(item)}/edit`}>Edit</Link>}
        {item.status === 'OPEN' && item.type === 'LOST' && <button className="button" onClick={markReturned}>I have it back</button>}
        {item.type === 'FOUND' && <Link className="button" to="/mine">See claims</Link>}
        {sure
          ? <><button className="button danger" onClick={remove}>Yes, delete it</button><button className="button plain" onClick={() => setSure(false)}>Keep it</button></>
          : <button className="button plain" onClick={() => setSure(true)}>Delete</button>}
      </p>
      {error && <p className="wrong" role="alert">{error.message}</p>}
    </>
  )
}

function ClaimForm({ item }) {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const made = useApi(user ? '/claims/made' : null)
  const mine = useApi(user ? '/lost/my-items' : null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const claim = made.data?.find((it) => it.item.id === item.id)
  const reports = mine.data?.filter((it) => it.status === 'OPEN') ?? []

  if (claim) {
    return (
      <div className="note">
        <h2>{claim.status === 'REJECTED' ? 'Your claim was not accepted' : 'You claimed this'}</h2>
        <p>{claim.status === 'REJECTED' ? `${item.postedBy} thinks it belongs to someone else.` : `${item.postedBy} is checking your answer. Look in My items for the reply.`}</p>
      </div>
    )
  }
  const submit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError(null)
    try {
      await api(`/found/${item.id}/claims`, { method: 'POST', body: { answer: form.get('answer'), lostItemId: Number(form.get('lostItemId')) || null } })
      made.reload()
    } catch (problem) {
      setError(problem)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="note" onSubmit={submit}>
      <h2>Is it yours?</h2>
      <p>{item.postedBy} asks: <strong>{item.secretQuestion}</strong></p>
      {!user ? (
        <p><Link className="button" to="/login" state={{ from: `${linkTo(item)}?${params}` }}>Log in to answer</Link></p>
      ) : (
        <>
          <label>Your answer
            <textarea name="answer" rows="2" maxLength="500" required aria-invalid={Boolean(error?.fields.answer)} />
          </label>
          {reports.length > 0 && (
            <label>Your lost report, to close it too
              <select name="lostItemId" key={reports.length} defaultValue={params.get('lost') ?? ''}>
                <option value="">None</option>
                {reports.map((it) => <option key={it.id} value={it.id}>{it.itemName}</option>)}
              </select>
            </label>
          )}
          {error && <p className="wrong" role="alert">{error.fields.answer ?? error.message}</p>}
          <button className="button" disabled={busy}>Claim it</button>
        </>
      )}
    </form>
  )
}

function Matches({ item }) {
  const { data, error } = useApi(`/${item.type.toLowerCase()}/${item.id}/matches`)
  if (error || !data) return null
  const lost = item.type === 'LOST'
  if (!data.length) {
    return item.mine ? <section className="matches"><h2>No match yet</h2><p>{lost ? 'CampusFind checks again every time you open this page.' : 'Nobody has reported losing this so far.'}</p></section> : null
  }
  return (
    <section className="matches">
      <h2>{lost ? 'It could be one of these' : 'Someone may be missing it'}</h2>
      <ul>
        {data.map(({ item: other, score, reasons }) => (
          <li key={other.id}>
            <Link to={`${linkTo(other)}${lost && item.mine ? `?lost=${item.id}` : ''}`} viewTransition>
              <ItemPicture item={other} />
              <span className="match-text">
                <strong>{other.itemName}</strong>
                <span>{reasons.join('. ')}.</span>
              </span>
              <span className="match-score" style={{ '--score': score }}><b>{score}%</b></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
