import { Link } from 'react-router'
import { Empty } from '../components/Status'

export const NotFound = ({ title = 'This page is lost too' }) => (
  <div className="page">
    <title>Not found | CampusFind</title>
    <Empty category="GLASSES" title={title}>
      <p className="buttons"><Link className="button" to="/board">Go to the board</Link></p>
    </Empty>
  </div>
)

export const ErrorPage = () => (
  <div className="page">
    <Empty category="OTHER" title="This page broke">
      <p className="buttons"><button className="button" onClick={() => window.location.reload()}>Load it again</button></p>
    </Empty>
  </div>
)
