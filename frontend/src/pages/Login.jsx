import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../lib/auth'
import { model } from '../lib/items'

const FIELDS = {
  fullName: { label: 'Name', autoComplete: 'name', maxLength: 80 },
  email: { label: 'Email', type: 'email', autoComplete: 'email', maxLength: 150 },
  phone: { label: 'Phone', type: 'tel', autoComplete: 'tel', maxLength: 16, hint: 'Shown only to someone whose claim is accepted.' },
  password: { label: 'Password', type: 'password', maxLength: 72 },
}

export default function Login() {
  const { user, logIn, register } = useAuth()
  const { state } = useLocation()
  const [isNew, setNew] = useState(false)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={state?.from ?? '/mine'} replace />

  const run = async (work) => {
    setBusy(true)
    setErrors({})
    try {
      await work()
    } catch (error) {
      setErrors(Object.keys(error.fields ?? {}).length ? error.fields : { form: error.message })
      setBusy(false)
    }
  }
  const submit = (event) => {
    event.preventDefault()
    const body = Object.fromEntries(new FormData(event.currentTarget))
    run(() => (isNew ? register(body) : logIn(body)))
  }

  return (
    <div className="page login">
      <title>{`${isNew ? 'Create account' : 'Log in'} | CampusFind`}</title>
      <form className="login-card form" onSubmit={submit} noValidate>
        <img className="login-key" src={model('KEYS')} alt="" />
        <h1>{isNew ? 'Join CampusFind' : 'Log in'}</h1>
        {Object.entries(FIELDS).filter(([name]) => isNew || name === 'email' || name === 'password').map(([name, { label, hint, ...input }]) => (
          <label key={name}>{label}
            <input name={name} {...input} autoComplete={input.autoComplete ?? (isNew ? 'new-password' : 'current-password')}
              aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-wrong` : undefined} />
            {hint && <span className="hint">{hint}</span>}
            {errors[name] && <span className="wrong" id={`${name}-wrong`}>{errors[name]}</span>}
          </label>
        ))}
        {errors.form && <p className="wrong" role="alert">{errors.form}</p>}
        <button className="button large" disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setNew(!isNew); setErrors({}) }}>
          {isNew ? 'I already have an account' : 'Create an account'}
        </button>
        <div className="demo">
          <p>Just looking? Use the demo account.</p>
          <button type="button" className="button plain" disabled={busy}
            onClick={() => run(() => logIn({ email: 'demo@campusfind.test', password: 'campusfind-demo' }))}>Enter as Demo Student</button>
        </div>
      </form>
    </div>
  )
}
