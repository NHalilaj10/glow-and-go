import { useState } from 'react'
import { toast } from 'react-toastify'
import { useApp } from '../context/AppContext'
import { api, errorMessage } from '../lib/api'

const MyProfile = () => {
  const { user, setUser } = useApp()
  const [busy, setBusy] = useState(false)

  const submit = (save) => async (e) => {
    e.preventDefault()
    const form = e.target
    setBusy(true)
    try {
      await save(Object.fromEntries(new FormData(form)), form)
    } catch (err) {
      toast.error(errorMessage(err))
    }
    setBusy(false)
  }

  const saveProfile = submit(async (body) => {
    const { data } = await api.put('/auth/me', body)
    setUser(data)
    toast.success('Profile saved')
  })

  const savePassword = submit(async (body, form) => {
    await api.put('/auth/password', body)
    form.reset()
    toast.success('Password changed')
  })

  return (
    <div className='py-6'>
      <h1 className='page-title mb-6'>My profile</h1>
      <div className='grid items-start gap-6 md:grid-cols-2'>
        <form onSubmit={saveProfile} className='card flex flex-col gap-4'>
          <h2 className='text-lg font-semibold text-gray-800'>Your details</h2>
          <p className='text-sm text-gray-600'>{user.email}</p>
          <label className='text-sm'>Full name
            <input className='field' name='name' autoComplete='name' defaultValue={user.name} required />
          </label>
          <label className='text-sm'>Phone
            <input className='field' name='phone' type='tel' autoComplete='tel' defaultValue={user.phone} maxLength={40} />
          </label>
          <label className='text-sm'>Address
            <input className='field' name='address' autoComplete='street-address' defaultValue={user.address} maxLength={300} />
          </label>
          <button className='btn self-start' disabled={busy}>Save</button>
        </form>
        <form onSubmit={savePassword} className='card flex flex-col gap-4'>
          <h2 className='text-lg font-semibold text-gray-800'>Change password</h2>
          <label className='text-sm'>Current password
            <input className='field' name='currentPassword' type='password' autoComplete='current-password' required />
          </label>
          <label className='text-sm'>New password (at least 8 characters)
            <input className='field' name='newPassword' type='password' autoComplete='new-password' minLength={8} required />
          </label>
          <button className='btn self-start' disabled={busy}>Change password</button>
        </form>
      </div>
    </div>
  )
}

export default MyProfile
