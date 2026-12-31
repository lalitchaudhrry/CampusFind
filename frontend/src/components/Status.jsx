import { model } from '../lib/items'

export const Loading = () => <p className="status" role="status">Looking…</p>

export const Problem = ({ error, retry }) => (
  <div className="status" role="alert">
    <p>{error.message}</p>
    {retry && <button className="button" onClick={retry}>Try again</button>}
  </div>
)

export const Empty = ({ category = 'OTHER', title, children }) => (
  <div className="empty">
    <img src={model(category)} alt="" />
    <h3>{title}</h3>
    {children}
  </div>
)
