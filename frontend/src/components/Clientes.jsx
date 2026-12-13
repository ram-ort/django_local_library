import { useEffect, useState } from 'react'
import './Clientes.css'

const API_URL = 'http://127.0.0.1:8000/api/clientes/'

function Clientes({ token }) {
  const [clientes, setClientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [mensajeTecla, setMensajeTecla] = useState('')

  const [formulario, setFormulario] = useState({
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    direccion: '',
    activo: true,
  })

  // Consultar los clientes al cargar el componente
  useEffect(() => {
    obtenerClientes()
    }, [token])

  // Obtener la lista de clientes desde Django
  const obtenerClientes = async () => {
    try {
      setCargando(true)

      const respuesta = await fetch(API_URL, {
        headers: {
            Authorization: `Token ${token}`,
        },
        })

      if (!respuesta.ok) {
        throw new Error('No se pudieron cargar los clientes.')
      }

      const datos = await respuesta.json()
      setClientes(datos.results ?? datos)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  // Actualizar los valores del formulario
  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target

    setFormulario({
      ...formulario,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  // Detectar cuando el usuario pulsa y suelta una tecla
    const manejarKeyUp = (e) => {
    setMensajeTecla(e.target.value)
    }

  // Enviar los datos del formulario
  const manejarEnvio = async (e) => {
    e.preventDefault()

    try {
      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
        },
        body: JSON.stringify(formulario),
      })

      if (!respuesta.ok) {
        throw new Error(
          'No se pudo crear el cliente. Comprueba los permisos de Django.'
        )
      }

      setFormulario({
        nombre: '',
        apellidos: '',
        email: '',
        telefono: '',
        direccion: '',
        activo: true,
      })

      await obtenerClientes()
    } catch (err) {
      setError(err.message)
    }
  }

  const manejarEliminar = async (id) => {
  const confirmar = window.confirm(
    '¿Estás seguro de que deseas eliminar este cliente?'
  )

  if (!confirmar) return

  try {
    const respuesta = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
        headers: {
            Authorization: `Token ${token}`,
        },
        })

    if (!respuesta.ok) {
      throw new Error('No se pudo eliminar el cliente.')
    }

    // Actualizar la interfaz sin recargar la página
    setClientes((clientesActuales) =>
      clientesActuales.filter((cliente) => cliente.id !== id)
    )

    setError('')
    window.dispatchEvent(
        new CustomEvent('clienteEliminado', {
            detail: { id: id },
        })
)
  } catch (err) {
    setError(err.message)
  }
}

    useEffect(() => {
    const escucharEliminacion = (evento) => {
        console.log('Cliente eliminado:', evento.detail.id)
    }

    window.addEventListener('clienteEliminado', escucharEliminacion)

    return () => {
        window.removeEventListener('clienteEliminado', escucharEliminacion)
    }
    }, [])

  return (
    <section className="clientes">
      <h2>Gestión de clientes</h2>

      <p className="descripcion">
        Administración de clientes mediante React y Django REST Framework.
      </p>

      <div className="formulario-clientes">
        <h3>Registrar nuevo cliente</h3>

        <form onSubmit={manejarEnvio}>
          <label>
            Nombre:
            <input
              type="text"
              name="nombre"
              value={formulario.nombre}
              onChange={manejarCambio}
              onKeyUp={manejarKeyUp}
              maxLength="100"
              required
            />
          </label>

          {mensajeTecla && (
            <p>Escribiendo nombre: {mensajeTecla}</p>
            )}
          
          <label>
            Apellidos:
            <input
              type="text"
              name="apellidos"
              value={formulario.apellidos}
              onChange={manejarCambio}
              maxLength="150"
              required
            />
          </label>

          <label>
            Email:
            <input
              type="email"
              name="email"
              value={formulario.email}
              onChange={manejarCambio}
              required
            />
          </label>

          <label>
            Teléfono:
            <input
              type="text"
              name="telefono"
              value={formulario.telefono}
              onChange={manejarCambio}
              maxLength="20"
              required
            />
          </label>

          <label>
            Dirección:
            <input
              type="text"
              name="direccion"
              value={formulario.direccion}
              onChange={manejarCambio}
              maxLength="200"
              required
            />
          </label>

          <label className="campo-checkbox">
            <input
              type="checkbox"
              name="activo"
              checked={formulario.activo}
              onChange={manejarCambio}
            />
            Cliente activo
          </label>

          <button type="submit">Guardar cliente</button>
        </form>
      </div>

      <div className="listado-clientes">
        <h3>Listado de clientes</h3>

        {cargando && <p>Cargando clientes...</p>}

        {error && <p className="mensaje-error">{error}</p>}

        {!cargando && !error && clientes.length === 0 && (
          <p>No hay clientes registrados.</p>
        )}

        {!cargando && clientes.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Apellidos</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th>Activo</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id}>
                  <td>{cliente.nombre}</td>
                  <td>{cliente.apellidos}</td>
                  <td>{cliente.email}</td>
                  <td>{cliente.telefono}</td>
                  <td>{cliente.direccion}</td>
                  <td>{cliente.activo ? 'Sí' : 'No'}</td>
                  <td>
                        <button
                            type="button"
                            className="boton-eliminar"
                            onClick={() => manejarEliminar(cliente.id)}
                        >
                        Eliminar
                        </button>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}

export default Clientes
