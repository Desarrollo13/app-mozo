import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Login      from './pages/Login'
import Mesas      from './pages/Mesas'
import Orden      from './pages/Orden'
import MisOrdenes from './pages/MisOrdenes'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <PrivateRoute><Mesas /></PrivateRoute>
          }/>
          <Route path="/orden/:mesaId" element={
            <PrivateRoute><Orden /></PrivateRoute>
          }/>
          <Route path="/mis-ordenes" element={
            <PrivateRoute><MisOrdenes /></PrivateRoute>
          }/>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1F2937',
            color: '#fff',
            border: '1px solid #374151',
            borderRadius: '12px',
          },
        }}
      />
    </AuthProvider>
  )
}