import { useState } from 'react'
import { toast } from 'react-toastify'
import Avatar from '../../components/Avatar'
import NurseForm from '../../components/NurseForm'
import Status from '../../components/Status'
import { useApp } from '../../context/AppContext'
import { api, errorMessage } from '../../lib/api'

const ManageNurses = () => {
  const { nurses } = useApp()
  const [adding, setAdding] = useState(false)

  const save = async (request, message) => {
    try {
      await request
      toast.success(message)
      setAdding(false)
      nurses.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <div className='mb-6 flex items-center justify-between'>
        <h1 className='page-title'>Nurses</h1>
        <button className={adding ? 'btn-outline' : 'btn'} onClick={() => setAdding(!adding)}>
          {adding ? 'Close' : 'Add nurse'}
        </button>
      </div>
      {adding && (
        <div className='mb-8'>
          <NurseForm isNew onSave={(nurse) => save(api.post('/nurses', nurse), 'Nurse added')} />
        </div>
      )}
      {nurses.data?.length ? (
        <ul className='grid gap-4 md:grid-cols-2'>
          {nurses.data.map((n) => (
            <li key={n._id} className='card flex items-center gap-4'>
              <Avatar name={n.name} className='size-12 text-base' />
              <div className='flex-1 text-sm text-gray-600'>
                <h2 className='text-base font-semibold text-gray-800'>{n.name}, {n.credentials}</h2>
                <p>{n.specialty}</p>
              </div>
              <label className='flex items-center gap-2 text-sm'>
                <input
                  type='checkbox'
                  className='size-4 accent-orange-700'
                  checked={n.available}
                  aria-label={`${n.name} is taking bookings`}
                  onChange={() => save(api.patch(`/nurses/${n._id}`, { available: !n.available }), 'Nurse updated')}
                />
                Taking bookings
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <Status error={nurses.error} loading={!nurses.data}>No nurses yet.</Status>
      )}
    </>
  )
}

export default ManageNurses
