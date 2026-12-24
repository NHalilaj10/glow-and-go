import { useState } from 'react'

// Used by nurses for their own profile and by the admin to add a nurse (isNew).
const NurseForm = ({ nurse, isNew, onSave }) => {
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    setBusy(true)
    await onSave({ ...form, experienceYears: Number(form.experienceYears), available: form.available === 'on' })
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className='card grid max-w-2xl gap-4 sm:grid-cols-2'>
      <label className='text-sm'>Name
        <input className='field' name='name' defaultValue={nurse?.name} required />
      </label>
      <label className='text-sm'>Credentials
        <input className='field' name='credentials' placeholder='RN, BSN' defaultValue={nurse?.credentials} required />
      </label>
      <label className='text-sm'>Specialty
        <input className='field' name='specialty' defaultValue={nurse?.specialty} required />
      </label>
      <label className='text-sm'>Years of experience
        <input className='field' name='experienceYears' type='number' min='0' max='60' defaultValue={nurse?.experienceYears} required />
      </label>
      {isNew && (
        <>
          <label className='text-sm'>Login email
            <input className='field' name='email' type='email' autoComplete='off' required />
          </label>
          <label className='text-sm'>Temporary password
            <input className='field' name='password' type='password' autoComplete='new-password' minLength={8} required />
          </label>
        </>
      )}
      <label className='text-sm sm:col-span-2'>Bio
        <textarea className='field' name='bio' rows={3} maxLength={1000} defaultValue={nurse?.bio} />
      </label>
      <label className='flex items-center gap-2 text-sm sm:col-span-2'>
        <input type='checkbox' className='size-4 accent-orange-700' name='available' defaultChecked={nurse?.available ?? true} />
        Taking bookings
      </label>
      <button className='btn justify-self-start' disabled={busy}>{isNew ? 'Add nurse' : 'Save'}</button>
    </form>
  )
}

export default NurseForm
