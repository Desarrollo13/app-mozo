import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLES_PERMITIDOS = ['mozo', 'cajero', 'cocinero', 'administrador', 'gerente']

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const { login }  = useAuth()
  const navigate   = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const rol = await login(username, password)
      if (!ROLES_PERMITIDOS.includes(rol)) {
        setError('No tenés acceso a esta app.')
        return
      }
      navigate('/')
    } catch {
      setError('Usuario o contraseña incorrectos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <p className="text-6xl mb-4">🍽️</p>
          <h1 className="text-white text-3xl font-bold">Restaurante</h1>
          <p className="text-gray-400 mt-2">App del personal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text" value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Usuario"
            required
            className="w-full bg-gray-800 text-white rounded-2xl px-5 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Contraseña"
            required
            className="w-full bg-gray-800 text-white rounded-2xl px-5 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-400 px-4 py-3 rounded-2xl text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl text-lg transition disabled:opacity-50"
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  )
}