import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import { ErrorPage, NotFound } from './pages/Problem'
import Home from './pages/Home'
import Board from './pages/Board'
import ItemPage from './pages/ItemPage'
import Report from './pages/Report'
import Mine from './pages/Mine'
import Login from './pages/Login'

export default createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: 'board', element: <Board /> },
      { path: 'item/:type/:id', element: <ItemPage /> },
      { path: 'report/:type', element: <Report /> },
      { path: 'item/:type/:id/edit', element: <Report /> },
      { path: 'mine', element: <Mine /> },
      { path: 'login', element: <Login /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
