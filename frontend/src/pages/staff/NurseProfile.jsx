import { toast } from 'react-toastify'
import NurseForm from '../../components/NurseForm'
import Status from '../../components/Status'
import { useApp } from '../../context/AppContext'
import { api, errorMessage } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'

const NurseProfile = () => {
  const { user, setUser, nurses } = useApp()
  const { data, error } = useFetch('/nurses/me')
  if (!data) return <Status error={error} loading />

  const save = async (changes) => {
    try {
      const res = await api.patch('/nurses/me', changes)
      setUser({ ...user, name: res.data.name })
      nurses.reload()
      toast.success('Profile saved')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <h1 className='page-title mb-6'>Public profile</h1>
      <NurseForm nurse={data} onSave={save} />
    </>
  )
}

export default NurseProfile
