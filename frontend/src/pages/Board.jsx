import { useDeferredValue, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import ItemCard from '../components/ItemCard'
import { Empty, Loading, Problem } from '../components/Status'
import { api } from '../lib/api'
import { CATEGORIES, model } from '../lib/items'
import useApi from '../lib/useApi'

export default function Board() {
  const [params, setParams] = useSearchParams()
  const type = params.get('type') === 'lost' ? 'lost' : 'found'
  const category = CATEGORIES[params.get('category')] ? params.get('category') : ''
  const keyword = params.get('keyword') ?? ''
  const change = (name, value) => setParams((old) => {
    if (value) old.set(name, value)
    else old.delete(name)
    return old
  }, { replace: true, preventScrollReset: true })

  const query = new URLSearchParams({ ...(keyword && { keyword }), ...(category && { category }) })
  return (
    <div className="page board">
      <title>Board | CampusFind</title>
      <div className="board-top">
        <h1>{type === 'found' ? 'Found on campus' : 'Lost on campus'}</h1>
        <div className="switch" role="group" aria-label="Which reports to show">
          {[['found', 'Found'], ['lost', 'Lost']].map(([value, label]) => (
            <button key={value} aria-pressed={type === value} onClick={() => change('type', value)}>{label}</button>
          ))}
        </div>
        <input
          type="search" aria-label="Search the board" placeholder="Search by name, colour or place" maxLength="80"
          value={keyword} onChange={(event) => change('keyword', event.target.value)}
        />
        <div className="kinds" role="group" aria-label="Type of item">
          {Object.entries(CATEGORIES).map(([name, { label }]) => (
            <button key={name} aria-pressed={category === name} onClick={() => change('category', category === name ? '' : name)}>
              <img src={model(name)} alt="" />{label}
            </button>
          ))}
        </div>
      </div>
      <Results type={type} path={useDeferredValue(`/${type}?${query}`)} filtered={Boolean(keyword || category)} clear={() => setParams({ type })} />
    </div>
  )
}

function Results({ type, path, filtered, clear }) {
  const first = useApi(path)
  const [more, setMore] = useState({ path, items: [], page: 0, hasMore: null, error: null, busy: false })
  // More pages belong to one search. A new search starts again
  const extra = more.path === path ? more : { items: [], page: 0, hasMore: null, error: null, busy: false }

  useEffect(() => { document.documentElement.classList.toggle('busy', first.loading) }, [first.loading])

  if (first.error) return <Problem error={first.error} retry={first.reload} />
  if (!first.data) return <Loading />

  const seen = new Set()
  const items = [...first.data.items, ...extra.items].filter((item) => {
    const key = item.type + item.id
    return item.type.toLowerCase() === type && !seen.has(key) && seen.add(key)
  })
  const hasMore = extra.hasMore ?? first.data.hasMore
  const loadMore = async () => {
    setMore({ ...extra, path, busy: true, error: null })
    try {
      const next = await api(`${path}&page=${extra.page + 1}`)
      setMore({ path, items: [...extra.items, ...next.items], page: extra.page + 1, hasMore: next.hasMore, error: null, busy: false })
    } catch (error) {
      setMore({ ...extra, path, busy: false, error })
    }
  }

  if (!items.length && first.loading) return <Loading />
  if (!items.length) {
    return (
      <Empty category="UMBRELLA" title={filtered ? 'Nothing like that yet' : 'The board is empty'}>
        <p>{type === 'found' ? 'Report it as lost, and CampusFind will match it when someone hands it in.' : 'If you found something, post it so the owner can claim it.'}</p>
        <p className="buttons">
          <Link className="button" to={type === 'found' ? '/report/lost' : '/report/found'}>{type === 'found' ? 'Report a lost item' : 'Report a found item'}</Link>
          {filtered && <button className="button plain" onClick={clear}>Clear the search</button>}
        </p>
      </Empty>
    )
  }
  return (
    <>
      <p className="hidden" role="status">{first.data.total} results</p>
      <div className="grid">{items.map((item) => <ItemCard key={item.type + item.id} item={item} />)}</div>
      {extra.error && <Problem error={extra.error} />}
      {hasMore && <p className="center"><button className="button" onClick={loadMore} disabled={extra.busy}>Show more</button></p>}
    </>
  )
}
