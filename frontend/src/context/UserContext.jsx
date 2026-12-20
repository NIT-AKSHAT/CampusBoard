import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useAuth } from '@clerk/react'
import api, { setTokenGetter, errorMessage } from '../api/client'

const UserContext = createContext(null)

// Loads the MongoDB profile (including the role decided by the server) once signed in.
export function UserProvider({ children }) {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  setTokenGetter(getToken)

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/users/me') // creates the profile on first call
      setProfile(data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    if (isSignedIn) {
      loadProfile()
    } else {
      setProfile(null)
      setError('')
      setLoading(false)
    }
  }, [isLoaded, isSignedIn, loadProfile])

  return (
    <UserContext.Provider value={{ profile, setProfile, loading, error, reload: loadProfile }}>
      {children}
    </UserContext.Provider>
  )
}

export const useProfile = () => useContext(UserContext)
