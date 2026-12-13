
import { useState } from 'react'
import Clientes from './components/Clientes'
import Login from './components/Login'
import './App.css'

function App() {
  const [token, setToken] = useState(
    sessionStorage.getItem('token') || ''
  )

  // Guardar el token al iniciar sesión
  const manejarLogin = (nuevoToken) => {
    sessionStorage.setItem('token', nuevoToken)
    setToken(nuevoToken)
  }

  // Cerrar sesión
  const manejarLogout = () => {
    sessionStorage.removeItem('token')
    setToken('')
  }

  return (
    <main>
      <h1 className="titulo-principal">Aplicación de gestión</h1>

      {token ? (
        <>
          <button type="button" onClick={manejarLogout}>
            Cerrar sesión
          </button>

          <Clientes token={token} />
        </>
      ) : (
        <Login onLogin={manejarLogin} />
      )}
    </main>
  )
}

export default App
