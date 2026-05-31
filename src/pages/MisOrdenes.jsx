import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'

const BADGE = {
  abierta:   'bg-blue-500/20 text-blue-400',
  en_cocina: 'bg-yellow-500/20 text-yellow-400',
  lista:     'bg-green-500/20 text-green-400',
  cerrada:   'bg-gray-500/20 text-gray-400',
  cancelada: 'bg-red-500/20 text-red-400',
}

const ICONOS = {
  abierta:   '🟦',
  en_cocina: '🟨',
  lista:     '🟩',
  cerrada:   '⬜',
  cancelada: '🟥',
}

export default function MisOrdenes() {
  const [ordenes,  setOrdenes]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const navigate                = useNavigate()

  useEffect(() => {
    api.get('/ordenes/').then(({ data }) => {
      setOrdenes(data.results || data)
      setLoading(false)
    })
  }, [])

  const enviarACocina = async id => {
    try {
      await api.patch(`/ordenes/${id}/estado/`, { estado: 'en_cocina' })
      toast.success('Orden enviada a cocina 🍳')
      const { data } = await api.get('/ordenes/')
      setOrdenes(data.results || data)
    } catch {
      toast.error('Error al enviar la orden')
    }
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-gray-900 px-4 py-4 flex items-center gap-3 sticky top-0">
        <button onClick={() => navigate('/')} className="text-gray-400 text-xl">←</button>
        <h2 className="text-white font-bold text-lg">📋 Mis órdenes</h2>
      </div>

      <div className="px-4 py-4 space-y-3">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"/>
          </div>
        ) : ordenes.length > 0 ? (
          ordenes.map(orden => (
            <div key={orden.id} className="bg-gray-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-white font-bold">Orden #{orden.id} — Mesa {orden.mesa}</p>
                <span className={`text-xs px-2 py-1 rounded-full ${BADGE[orden.estado]}`}>
                  {ICONOS[orden.estado]} {orden.estado.replace('_', ' ')}
                </span>
              </div>

              {orden.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{item.cantidad}x {item.nombre}</span>
                  <span className="text-gray-400">${parseFloat(item.subtotal || 0).toLocaleString('es-AR')}</span>
                </div>
              ))}

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700">
                <span className="text-green-400 font-bold">
                  ${parseFloat(orden.total || 0).toLocaleString('es-AR')}
                </span>
                {orden.estado === 'abierta' && (
                  <button
                    onClick={() => enviarACocina(orden.id)}
                    className="bg-yellow-600 text-white px-4 py-2 rounded-xl text-sm font-medium"
                  >
                    🍳 Enviar a cocina
                  </button>
                )}
                {orden.estado === 'lista' && (
                  <span className="text-green-400 text-sm font-medium">✅ Lista para servir</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 text-gray-400">
            No tenés órdenes activas
          </div>
        )}
      </div>
    </div>
  )
}