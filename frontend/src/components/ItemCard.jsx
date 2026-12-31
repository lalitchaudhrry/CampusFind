import { Link } from 'react-router'
import { CATEGORIES, linkTo, picture, when } from '../lib/items'

export function ItemPicture({ item, className = '' }) {
  return (
    <span className={`sheet ${CATEGORIES[item.category].paper} ${item.imageUrl ? 'has-photo' : ''} ${className}`}>
      <img src={picture(item)} alt="" loading="lazy" style={{ viewTransitionName: `item-${item.type}-${item.id}` }} />
    </span>
  )
}

export default function ItemCard({ item, children }) {
  return (
    <article className="card">
      <Link to={linkTo(item)} viewTransition>
        <ItemPicture item={item} />
        <span className="card-text">
          <strong>{item.itemName}</strong>
          <span>{item.type === 'LOST' ? 'Lost' : 'Found'} {when(item.date)}, {item.location}</span>
        </span>
      </Link>
      {children}
    </article>
  )
}
