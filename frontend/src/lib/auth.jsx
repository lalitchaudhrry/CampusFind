/* eslint-disable react-refresh/only-export-components */
import { createContext, use, useEffect, useMemo, useState } from 'react'
import { api, session } from './api'

const AuthContext = createContext(null)

export const useAuth = () => use(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.read()?.user ?? null)

  useEffect(() => {
    const logOut = () => { session.write(null); setUser(null) }
    window.addEventListener('session-ended', logOut)
    return () => window.removeEventListener('session-ended', logOut)
  }, [])

  const value = useMemo(() => {
    const enter = async (path, body) => {
      const result = await api(path, { method: 'POST', body })
      session.write(result)
      setUser(result.user)
    }
    return {
      user,
      logIn: (body) => enter('/auth/login', body),
      register: (body) => enter('/auth/register', body),
      logOut: () => { session.write(null); setUser(null) },
    }
  }, [user])

  return <AuthContext value={value}>{children}</AuthContext>
}
