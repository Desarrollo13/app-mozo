import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const ESTADOS = {
  disponible: { bg: 'bg-green-500/20 border-green-500', text: 'text-green-400', label: 'Libre' },
  ocupada:    { bg: 'bg-red-500/20 border-red-500',     text: 'text-red-400',   label: 'Ocupada' },
  reservada:  { bg: 'bg-yellow-500/20 border-yellow-500', text: 'text-yellow-400', label: 'Reservada' },
}

export default function Mesas() {
  const [mesas,   setMesas]   = useState([])
  const [loading, setLoading] = useState(true)
  const { user, logout }      = useAuth()
  const navigate              = useNavigate()

  useEffect(() => {
    api.get('/mesas/').then(({ data }) => {
      setMesas(data.results || data)
      setLoading(false)
    })
  }, [])

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-gray-900 px-4 py-4 flex items-center justify-between sticky top-0 z-10">
        <div>
          <p className="text-white font-bold">🍽️ Restaurante</p>
          <p className="text-gray-400 text-xs">{user?.nombre || user?.rol}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/mis-ordenes')}
            className="bg-indigo-600/20 text-indigo-400 px-3 py-2 rounded-xl text-sm"
          >
            📋 Mis órdenes
          </button>
          <button
            onClick={logout}
            className="bg-gray-700 text-gray-300 px-3 py-2 rounded-xl text-sm"
          >
            Salir
          </button>
        </div>
      </div>

      <div className="px-4 py-6">
        <h2 className="text-white text-xl font-bold mb-1">Seleccioná una mesa</h2>
        <p className="text-gray-400 text-sm mb-6">Tocá una mesa para crear o ver su orden</p>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"/>
          </div>
        ) : (
          <>
            {/* Leyenda */}
            <div className="flex gap-3 mb-6 flex-wrap">
              {Object.entries(ESTADOS).map(([key, val]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <div className={`w-3 h-3 rounded-full border ${val.bg}`}/>
                  <span className="text-gray-400 text-xs">{val.label}</span>
                </div>
              ))}
            </div>

            {/* Grid de mesas */}
            <div className="grid grid-cols-3 gap-3">
              {mesas.map(mesa => {
                const config = ESTADOS[mesa.estado]
                return (
                  <button
                    key={mesa.id}
                    onClick={() => navigate(`/orden/${mesa.id}`, { state: { mesa } })}
                    className={`border-2 rounded-2xl p-4 text-center transition active:scale-95 ${config.bg}`}
                  >
                    <p className="text-white font-bold text-2xl">#{mesa.numero}</p>
                    <p className="text-gray-400 text-xs mt-1">{mesa.capacidad} 👤</p>
                    <p className={`text-xs font-medium mt-2 ${config.text}`}>
                      {config.label}
                    </p>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}