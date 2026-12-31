import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { Loading, Problem } from '../components/Status'
import { api, photoUrl, uploadPhoto } from '../lib/api'
import { useAuth } from '../lib/auth'
import { CATEGORIES, linkTo, model, PLACES, today } from '../lib/items'
import useApi from '../lib/useApi'
import { NotFound } from './Problem'

export default function Report() {
  const { type, id } = useParams()
  const { user } = useAuth()
  const [params] = useSearchParams()
  const old = useApi(id && user ? `/${type}/${id}` : null)

  if (type !== 'lost' && type !== 'found') return <NotFound />
  if (!user) return <Navigate to="/login" replace state={{ from: id ? `/item/${type}/${id}/edit` : `/report/${type}?${params}` }} />
  if (id && old.error) return <div className="page"><Problem error={old.error} retry={old.reload} /></div>
  if (id && !old.data) return <div className="page"><Loading /></div>
  if (id && !old.data.mine) return <Navigate to={`/item/${type}/${id}`} replace />
  return <ReportForm key={type + (id ?? '')} type={type} old={old.data} params={params} />
}

function ReportForm({ type, old, params }) {
  const lost = type === 'lost'
  const navigate = useNavigate()
  const wanted = params.get('category')
  const [category, setCategory] = useState(old?.category ?? (CATEGORIES[wanted] ? wanted : ''))
  const [imageUrl, setImageUrl] = useState(old?.imageUrl ?? null)
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  const choosePhoto = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setErrors((all) => ({ ...all, imageUrl: undefined }))
    try {
      setImageUrl(await uploadPhoto(file))
    } catch (error) {
      setErrors((all) => ({ ...all, imageUrl: error.message }))
    } finally {
      setUploading(false)
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const body = { ...Object.fromEntries(new FormData(form)), category: category || null, imageUrl }
    setBusy(true)
    setErrors({})
    try {
      const saved = await api(old ? `/${type}/${old.id}` : `/${type}`, { method: old ? 'PUT' : 'POST', body })
      navigate(linkTo(saved), { replace: Boolean(old) })
    } catch (error) {
      const fields = Object.keys(error.fields ?? {}).length ? error.fields : { form: error.message }
      setErrors(fields)
      setBusy(false)
      // The first marked field on the page, whatever order the server used
      const marked = Object.keys(fields).map((name) => `[name="${name}"], [data-name="${name}"] button`).join()
      form.querySelector(marked)?.focus()
    }
  }

  const field = (name) => ({ name, id: name, 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${name}-wrong` : undefined })
  const wrong = (name) => errors[name] && <span className="wrong" id={`${name}-wrong`}>{errors[name]}</span>

  return (
    <div className="page report">
      <title>{`${old ? 'Edit report' : lost ? 'Report a lost item' : 'Report a found item'} | CampusFind`}</title>
      <div className="report-side">
        <h1>{old ? 'Edit your report' : lost ? 'What did you lose?' : 'What did you find?'}</h1>
        {!old && (
          <div className="switch" role="group" aria-label="Type of report">
            <Link aria-current={lost || undefined} to="/report/lost" replace>I lost it</Link>
            <Link aria-current={!lost || undefined} to="/report/found" replace>I found it</Link>
          </div>
        )}
        <span className={`sheet big ${category ? CATEGORIES[category].paper : 'teal'} ${imageUrl ? 'has-photo' : ''}`} aria-hidden="true">
          <img key={imageUrl ?? category} className="pop" src={imageUrl ? photoUrl(imageUrl) : model(category || 'OTHER')} alt="" />
        </span>
      </div>

      <form className="form" onSubmit={submit} noValidate>
        <fieldset data-name="category">
          <legend>Type</legend>
          <div className="kinds">
            {Object.entries(CATEGORIES).map(([name, { label }]) => (
              <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
                <img src={model(name)} alt="" />{label}
              </button>
            ))}
          </div>
          {wrong('category')}
        </fieldset>

        <label>Name
          <input {...field('itemName')} defaultValue={old?.itemName ?? params.get('name') ?? ''} placeholder="Blue headphones" maxLength="80" />
          {wrong('itemName')}
        </label>
        <label>Description
          <textarea {...field('description')} defaultValue={old?.description} rows="3" maxLength="1000"
            placeholder={lost ? 'Colour, brand, scratches, stickers' : 'Colour and brand. Keep one detail secret for the question below'} />
          {wrong('description')}
        </label>
        <div className="two">
          <label>Place
            <input {...field('location')} defaultValue={old?.location} list="places" placeholder="Library" maxLength="80" />
            <datalist id="places">{PLACES.map((place) => <option key={place} value={place} />)}</datalist>
            {wrong('location')}
          </label>
          <label>Date
            <input {...field('date')} type="date" defaultValue={old?.date ?? today()} max={today()} />
            {wrong('date')}
          </label>
        </div>

        {!lost && (
          <label>A question only the owner can answer
            <input {...field('secretQuestion')} defaultValue={old?.secretQuestion} placeholder="What sticker is on the left cup?" maxLength="200" />
            <span className="hint">Everyone can read the question, so don’t give away the answer.</span>
            {wrong('secretQuestion')}
          </label>
        )}

        <div className="photo">
          <label className="button plain">
            {uploading ? 'Adding the photo…' : imageUrl ? 'Change the photo' : 'Add a photo'}
            <input type="file" accept="image/*" onChange={choosePhoto} disabled={uploading} />
          </label>
          {imageUrl && <button type="button" className="button plain" onClick={() => setImageUrl(null)}>Remove it</button>}
          {wrong('imageUrl')}
        </div>

        {errors.form && <p className="wrong" role="alert">{errors.form}</p>}
        <button className="button large" disabled={busy || uploading}>{old ? 'Save changes' : 'Post report'}</button>
      </form>
    </div>
  )
}
