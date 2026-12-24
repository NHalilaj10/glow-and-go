import { useState } from 'react'
import { toast } from 'react-toastify'
import Status from '../../components/Status'
import { useApp } from '../../context/AppContext'
import { api, errorMessage } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'

const ManageTreatments = () => {
  const { treatments } = useApp()
  const { data, error, reload } = useFetch('/treatments/all')
  const [editing, setEditing] = useState(null) // a treatment, {} for a new one, or null
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    const body = {
      ...form,
      price: Number(form.price),
      durationMinutes: Number(form.durationMinutes),
      ingredients: form.ingredients.split(',').map((i) => i.trim()).filter(Boolean),
      active: form.active === 'on',
    }
    setBusy(true)
    try {
      if (editing._id) await api.patch(`/treatments/${editing._id}`, body)
      else await api.post('/treatments', body)
      toast.success('Treatment saved')
      setEditing(null)
      reload()
      treatments.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
    setBusy(false)
  }

  return (
    <>
      <div className='mb-6 flex items-center justify-between'>
        <h1 className='page-title'>Treatments</h1>
        <button className={editing ? 'btn-outline' : 'btn'} onClick={() => setEditing(editing ? null : {})}>
          {editing ? 'Close' : 'Add treatment'}
        </button>
      </div>
      {editing && (
        <form key={editing._id ?? 'new'} onSubmit={submit} className='card mb-8 grid max-w-2xl gap-4 sm:grid-cols-2'>
          <label className='text-sm sm:col-span-2'>Name
            <input className='field' name='name' defaultValue={editing.name} required autoFocus />
          </label>
          <label className='text-sm'>Price (US dollars)
            <input className='field' name='price' type='number' min='1' max='10000' defaultValue={editing.price} required />
          </label>
          <label className='text-sm'>Duration (15 to 60 minutes)
            <input className='field' name='durationMinutes' type='number' min='15' max='60' defaultValue={editing.durationMinutes ?? 45} required />
          </label>
          <label className='text-sm sm:col-span-2'>Summary
            <textarea className='field' name='summary' rows={2} maxLength={500} defaultValue={editing.summary} required />
          </label>
          <label className='text-sm sm:col-span-2'>Ingredients, separated by commas
            <input className='field' name='ingredients' defaultValue={editing.ingredients?.join(', ')} />
          </label>
          <label className='flex items-center gap-2 text-sm sm:col-span-2'>
            <input type='checkbox' className='size-4 accent-orange-700' name='active' defaultChecked={editing.active ?? true} />
            Visible to patients
          </label>
          <button className='btn justify-self-start' disabled={busy}>Save</button>
        </form>
      )}
      {data?.length ? (
        <ul className='card divide-y divide-gray-200 py-1'>
          {data.map((t) => (
            <li key={t._id} className='flex items-center justify-between gap-4 py-3 text-sm text-gray-600'>
              <div>
                <h2 className='text-base font-semibold text-gray-800'>{t.name}{!t.active && ' (hidden)'}</h2>
                <p>${t.price} · {t.durationMinutes} min</p>
              </div>
              <button className='btn-outline' aria-label={`Edit ${t.name}`} onClick={() => { setEditing(t); window.scrollTo(0, 0) }}>
                Edit
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Status error={error} loading={!data}>No treatments yet.</Status>
      )}
    </>
  )
}

export default ManageTreatments
