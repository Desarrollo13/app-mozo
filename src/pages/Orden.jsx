import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'

export default function Orden() {
  const { mesaId }          = useParams()
  const { state }           = useLocation()
  const navigate            = useNavigate()
  const mesa                = state?.mesa

  const [categorias,  setCategorias]  = useState([])
  const [menu,        setMenu]        = useState([])
  const [catActiva,   setCatActiva]   = useState(null)
  const [carrito,     setCarrito]     = useState([])
  const [loading,     setLoading]     = useState(true)
  const [enviando,    setEnviando]    = useState(false)
  const [nota,        setNota]        = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/categorias/'),
      api.get('/menu/'),
    ]).then(([catRes, menuRes]) => {
      const cats = catRes.data.results  || catRes.data
      const items = menuRes.data.results || menuRes.data
      setCategorias(cats)
      setMenu(items)
      if (cats.length > 0) setCatActiva(cats[0].id)
      setLoading(false)
    })
  }, [])

  const itemsFiltrados = menu.filter(m =>
    catActiva ? m.categoria === catActiva : true
  )

  const agregarAlCarrito = item => {
    setCarrito(prev => {
      const existe = prev.find(c => c.menu_item === item.id)
      if (existe) {
        return prev.map(c =>
          c.menu_item === item.id ? { ...c, cantidad: c.cantidad + 1 } : c
        )
      }
      return [...prev, { menu_item: item.id, nombre: item.nombre, precio: item.precio, cantidad: 1, nota: '' }]
    })
    toast.success(`${item.nombre} agregado`)
  }

  const quitarDelCarrito = itemId => {
    setCarrito(prev => {
      const existe = prev.find(c => c.menu_item === itemId)
      if (existe?.cantidad === 1) return prev.filter(c => c.menu_item !== itemId)
      return prev.map(c => c.menu_item === itemId ? { ...c, cantidad: c.cantidad - 1 } : c)
    })
  }

  const totalCarrito = carrito.reduce((acc, c) => acc + c.precio * c.cantidad, 0)

  const enviarOrden = async () => {
    if (carrito.length === 0) {
      toast.error('Agregá al menos un producto')
      return
    }
    setEnviando(true)
    try {
      await api.post('/ordenes/', {
        mesa: mesaId,
        items: carrito.map(c => ({
          menu_item: c.menu_item,
          cantidad:  c.cantidad,
          nota:      c.nota || '',
        }))
      })
      toast.success('¡Orden enviada a cocina! 🍳')
      setTimeout(() => navigate('/'), 1500)
    } catch {
      toast.error('Error al enviar la orden')
    } finally {
      setEnviando(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-gray-950">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"/>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => navigate('/')} className="text-gray-400 text-xl">←</button>
        <div>
          <p className="text-white font-bold">Mesa #{mesa?.numero}</p>
          <p className="text-gray-400 text-xs">{mesa?.capacidad} personas · {mesa?.estado}</p>
        </div>
      </div>

      {/* Categorías */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto bg-gray-900 border-t border-gray-800">
        {categorias.map(c => (
          <button
            key={c.id}
            onClick={() => setCatActiva(c.id)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${
              catActiva === c.id
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-800 text-gray-400'
            }`}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {/* Menú */}
      <div className="flex-1 px-4 py-4 space-y-3 overflow-y-auto pb-64">
        {itemsFiltrados.map(item => {
          const enCarrito = carrito.find(c => c.menu_item === item.id)
          return (
            <div key={item.id} className="bg-gray-800 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex-1">
                <p className="text-white font-medium">{item.nombre}</p>
                {item.descripcion && (
                  <p className="text-gray-500 text-xs mt-0.5">{item.descripcion}</p>
                )}
                <p className="text-green-400 font-bold mt-1">
                  ${parseFloat(item.precio).toLocaleString('es-AR')}
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                {enCarrito ? (
                  <>
                    <button
                      onClick={() => quitarDelCarrito(item.id)}
                      className="w-8 h-8 bg-gray-700 rounded-full text-white font-bold flex items-center justify-center"
                    >
                      −
                    </button>
                    <span className="text-white font-bold w-4 text-center">
                      {enCarrito.cantidad}
                    </span>
                  </>
                ) : null}
                <button
                  onClick={() => agregarAlCarrito(item)}
                  className="w-8 h-8 bg-indigo-600 rounded-full text-white font-bold flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Carrito fijo abajo */}
      {carrito.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 px-4 py-4">
          {/* Items del carrito */}
          <div className="space-y-1 mb-3 max-h-32 overflow-y-auto">
            {carrito.map(item => (
              <div key={item.menu_item} className="flex justify-between text-sm">
                <span className="text-gray-300">{item.cantidad}x {item.nombre}</span>
                <span className="text-gray-400">
                  ${(item.precio * item.cantidad).toLocaleString('es-AR')}
                </span>
              </div>
            ))}
          </div>

          {/* Total y botón */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 text-sm">Total</span>
            <span className="text-white font-bold text-lg">
              ${totalCarrito.toLocaleString('es-AR')}
            </span>
          </div>

          <button
            onClick={enviarOrden}
            disabled={enviando}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-2xl text-lg transition disabled:opacity-50"
          >
            {enviando ? 'Enviando...' : '🍳 Enviar a cocina'}
          </button>
        </div>
      )}
    </div>
  )
}