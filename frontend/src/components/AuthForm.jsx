import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api, errorMessage } from '../lib/api'

const AuthForm = ({ mode }) => {
  const { user, logIn } = useApp()
  const { state } = useLocation()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const creating = mode === 'register'

  // Also runs right after a successful login, and returns people to where they were.
  if (user) return <Navigate to={state?.from ?? (user.role === 'patient' ? '/' : '/staff')} replace />

  const submit = async (e) => {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post(`/auth/${mode}`, body)
      logIn(data)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className='card mx-auto my-10 flex max-w-md flex-col gap-4 p-8 shadow-lg'>
      <h1 className='text-2xl font-semibold text-gray-800'>{creating ? 'Create account' : 'Log in'}</h1>
      <p className='text-sm text-gray-600'>
        {creating ? 'You need an account to book a visit.' : 'Patients, nurses and admins all log in here.'}
      </p>
      {creating && (
        <label className='text-sm'>Full name
          <input className='field' name='name' autoComplete='name' required />
        </label>
      )}
      <label className='text-sm'>Email
        <input className='field' name='email' type='email' autoComplete='email' required />
      </label>
      <label className='text-sm'>Password{creating && ' (at least 8 characters)'}
        <input
          className='field'
          name='password'
          type='password'
          autoComplete={creating ? 'new-password' : 'current-password'}
          minLength={creating ? 8 : undefined}
          required
        />
      </label>
      {error && <p role='alert' className='text-sm text-red-700'>{error}</p>}
      <button className='btn' disabled={busy}>{creating ? 'Create account' : 'Log in'}</button>
      <p className='text-sm text-gray-600'>
        {creating ? 'Already have an account? ' : 'New here? '}
        <Link className='text-orange-700 underline' to={creating ? '/login' : '/create'} state={state}>
          {creating ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </form>
  )
}

export default AuthForm
