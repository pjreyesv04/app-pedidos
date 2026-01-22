import React, { useState, useEffect } from 'react';
import { Plus, Trash2, BarChart3, Calendar, DollarSign, UtensilsCrossed, LogOut, Eye, EyeOff } from 'lucide-react';

export default function AppPedidos() {
  // Estado de autenticación
  const [sesion, setSesion] = useState(null);
  const [email, setEmail] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [mostrarContraseña, setMostrarContraseña] = useState(false);
  const [modo, setModo] = useState('login'); // 'login', 'registro' o 'recuperar'
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [mensajeExito, setMensajeExito] = useState('');

  // Estado de la aplicación
  const [pedidos, setPedidos] = useState([]);
  const [tipo, setTipo] = useState('desayuno');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [costo, setCosto] = useState('');
  const [detalleAlmuerzo, setDetalleAlmuerzo] = useState('completo');
  const [mes, setMes] = useState(new Date().toISOString().substring(0, 7));

  // Cargar datos del almacenamiento
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // Asegurar que exista el usuario demo
        let usuariosGuardados = null;
        try {
          const resultado = await window.storage.get('usuarios_pedidos');
          usuariosGuardados = resultado ? JSON.parse(resultado.value) : null;
        } catch (e) {
          usuariosGuardados = null;
        }
        
        const usuarios = usuariosGuardados || [];
        
        // Si no hay usuarios, crear el usuario demo
        if (usuarios.length === 0) {
          const usuarioDemo = {
            id: 1,
            nombre: 'Usuario Demo',
            email: 'demo@pedidos.com',
            contraseña: '123456',
          };
          usuarios.push(usuarioDemo);
          await window.storage.set('usuarios_pedidos', JSON.stringify(usuarios));
        }
        
        // Cargar sesión actual si existe
        try {
          const sesionActual = await window.storage.get('sesion_actual');
          if (sesionActual && sesionActual.value) {
            const datos = JSON.parse(sesionActual.value);
            setSesion(datos);
            
            // Cargar pedidos del usuario
            try {
              const clave = `pedidos_${datos.id}`;
              const resultadoPedidos = await window.storage.get(clave);
              if (resultadoPedidos && resultadoPedidos.value) {
                setPedidos(JSON.parse(resultadoPedidos.value));
              }
            } catch (e) {
              // No hay pedidos aún
            }
          }
        } catch (e) {
          // No hay sesión actual
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, []);

  // Función para registrarse
  const handleRegistro = async () => {
    setError('');
    
    if (!nombre || !email || !contraseña) {
      setError('Completa todos los campos');
      return;
    }

    if (contraseña.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      // Verificar si el email ya existe
      let usuariosGuardados = null;
      try {
        const resultado = await window.storage.get('usuarios_pedidos');
        usuariosGuardados = resultado ? JSON.parse(resultado.value) : null;
      } catch (e) {
        usuariosGuardados = null;
      }
      
      const usuarios = usuariosGuardados || [];
      
      if (usuarios.some(u => u.email === email)) {
        setError('Este correo ya está registrado');
        return;
      }

      // Crear nuevo usuario
      const nuevoUsuario = {
        id: Date.now(),
        nombre,
        email,
        contraseña,
      };

      usuarios.push(nuevoUsuario);
      await window.storage.set('usuarios_pedidos', JSON.stringify(usuarios));

      // Iniciar sesión automáticamente
      await window.storage.set('sesion_actual', JSON.stringify(nuevoUsuario));
      setSesion(nuevoUsuario);
      setNombre('');
      setEmail('');
      setContraseña('');
    } catch (error) {
      console.error('Error al registrarse:', error);
      setError('Error al registrarse');
    }
  };

  // Función para iniciar sesión
  const handleLogin = async () => {
    setError('');
    
    if (!email || !contraseña) {
      setError('Completa todos los campos');
      return;
    }

    try {
      let usuariosGuardados = null;
      try {
        const resultado = await window.storage.get('usuarios_pedidos');
        usuariosGuardados = resultado ? JSON.parse(resultado.value) : null;
      } catch (e) {
        usuariosGuardados = null;
      }
      
      const usuarios = usuariosGuardados || [];
      
      // Si no hay usuarios, crear el usuario demo
      if (usuarios.length === 0) {
        const usuarioDemo = {
          id: 1,
          nombre: 'Usuario Demo',
          email: 'demo@pedidos.com',
          contraseña: '123456',
        };
        usuarios.push(usuarioDemo);
        await window.storage.set('usuarios_pedidos', JSON.stringify(usuarios));
      }
      
      const usuarioValido = usuarios.find(
        u => u.email === email && u.contraseña === contraseña
      );

      if (!usuarioValido) {
        setError('Correo o contraseña incorrectos');
        return;
      }

      // Iniciar sesión
      await window.storage.set('sesion_actual', JSON.stringify(usuarioValido));
      setSesion(usuarioValido);
      setEmail('');
      setContraseña('');
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      setError('Error al iniciar sesión');
    }
  };

  // Función para cerrar sesión
  const handleCerrarSesion = async () => {
    try {
      await window.storage.delete('sesion_actual');
    } catch (e) {
      console.log('Error al eliminar sesión');
    }
    setSesion(null);
    setPedidos([]);
    setModo('login');
    setEmail('');
    setContraseña('');
    setNombre('');
    setError('');
  };

  // Función para recuperar contraseña
  const handleRecuperarContraseña = async () => {
    setError('');
    setMensajeExito('');
    
    if (!email) {
      setError('Ingresa tu correo electrónico');
      return;
    }

    if (!contraseña) {
      setError('Ingresa la nueva contraseña');
      return;
    }

    if (contraseña.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      let usuariosGuardados = null;
      try {
        const resultado = await window.storage.get('usuarios_pedidos');
        usuariosGuardados = resultado ? JSON.parse(resultado.value) : null;
      } catch (e) {
        usuariosGuardados = null;
      }
      
      const usuarios = usuariosGuardados || [];
      const usuarioIndex = usuarios.findIndex(u => u.email === email);

      if (usuarioIndex === -1) {
        setError('No encontramos una cuenta con este correo');
        return;
      }

      // Actualizar la contraseña
      usuarios[usuarioIndex].contraseña = contraseña;
      await window.storage.set('usuarios_pedidos', JSON.stringify(usuarios));

      setMensajeExito('✅ Contraseña actualizada correctamente. Ahora puedes iniciar sesión.');
      setTimeout(() => {
        setModo('login');
        setEmail('');
        setContraseña('');
        setMensajeExito('');
      }, 3000);
    } catch (error) {
      console.error('Error al recuperar contraseña:', error);
      setError('Error al recuperar contraseña');
    }
  };

  // Guardar datos al almacenamiento
  const guardarDatos = async (nuevosPedidos) => {
    try {
      if (sesion) {
        const clave = `pedidos_${sesion.id}`;
        await window.storage.set(clave, JSON.stringify(nuevosPedidos));
      }
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar el pedido');
    }
  };

  // Agregar pedido
  const agregarPedido = () => {
    if (!costo || isNaN(costo)) {
      alert('Ingresa un costo válido');
      return;
    }

    const nuevoPedido = {
      id: Date.now(),
      tipo,
      fecha,
      costo: parseFloat(costo),
      detalle: tipo === 'almuerzo' ? detalleAlmuerzo : null,
    };

    const nuevosPedidos = [...pedidos, nuevoPedido];
    setPedidos(nuevosPedidos);
    guardarDatos(nuevosPedidos);

    // Resetear formulario
    setCosto('');
    setFecha(new Date().toISOString().split('T')[0]);
    setDetalleAlmuerzo('completo');
  };

  // Eliminar pedido
  const eliminarPedido = (id) => {
    const nuevosPedidos = pedidos.filter(p => p.id !== id);
    setPedidos(nuevosPedidos);
    guardarDatos(nuevosPedidos);
  };

  // Filtrar por mes
  const pedidosMes = pedidos.filter(p => p.fecha.substring(0, 7) === mes);

  // Calcular estadísticas
  const stats = {
    totalDesayunos: pedidosMes.filter(p => p.tipo === 'desayuno').length,
    totalAlmuerzos: pedidosMes.filter(p => p.tipo === 'almuerzo').length,
    gastoDesayunos: pedidosMes
      .filter(p => p.tipo === 'desayuno')
      .reduce((sum, p) => sum + p.costo, 0),
    gastoAlmuerzos: pedidosMes
      .filter(p => p.tipo === 'almuerzo')
      .reduce((sum, p) => sum + p.costo, 0),
    gastoTotal: pedidosMes.reduce((sum, p) => sum + p.costo, 0),
    almuerzoCompleto: pedidosMes.filter(p => p.tipo === 'almuerzo' && p.detalle === 'completo').length,
    soloEntrada: pedidosMes.filter(p => p.tipo === 'almuerzo' && p.detalle === 'entrada').length,
    soloSegundo: pedidosMes.filter(p => p.tipo === 'almuerzo' && p.detalle === 'segundo').length,
    adomicilio: pedidosMes.filter(p => p.tipo === 'almuerzo' && p.detalle === 'domicilio').length,
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <div className="text-center">
          <div className="text-orange-600 text-2xl font-bold mb-2">Cargando...</div>
        </div>
      </div>
    );
  }

  // Pantalla de login
  if (!sesion) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            {/* Logo y título */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="bg-gradient-to-br from-orange-500 to-amber-500 p-4 rounded-full">
                  <UtensilsCrossed className="w-8 h-8 text-white" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Control de Pedidos</h1>
              <p className="text-gray-600">Gestiona tus pedidos de comida</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-8 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => { setModo('login'); setError(''); setMensajeExito(''); }}
                className={`flex-1 py-2 rounded font-semibold transition text-sm ${
                  modo === 'login'
                    ? 'bg-white text-orange-600 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => { setModo('registro'); setError(''); setMensajeExito(''); }}
                className={`flex-1 py-2 rounded font-semibold transition text-sm ${
                  modo === 'registro'
                    ? 'bg-white text-orange-600 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Registrarse
              </button>
              <button
                onClick={() => { setModo('recuperar'); setError(''); setMensajeExito(''); }}
                className={`flex-1 py-2 rounded font-semibold transition text-sm ${
                  modo === 'recuperar'
                    ? 'bg-white text-orange-600 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                ¿Olvidé?
              </button>
            </div>

            {/* Mensajes de error */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded">
                <p className="text-red-700 font-semibold text-sm">{error}</p>
              </div>
            )}

            {/* Mensaje de éxito */}
            {mensajeExito && (
              <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                <p className="text-green-700 font-semibold text-sm">{mensajeExito}</p>
              </div>
            )}

            {/* Formulario de login */}
            {modo === 'login' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Correo</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Contraseña</label>
                  <div className="relative">
                    <input
                      type={mostrarContraseña ? 'text' : 'password'}
                      value={contraseña}
                      onChange={(e) => setContraseña(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarContraseña(!mostrarContraseña)}
                      className="absolute right-4 top-3.5 text-gray-500 hover:text-gray-700"
                    >
                      {mostrarContraseña ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleLogin}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 mt-6"
                >
                  Iniciar Sesión
                </button>
              </div>
            )}

            {/* Formulario de registro */}
            {modo === 'registro' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre Completo</label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Tu nombre"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Correo</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Contraseña</label>
                  <div className="relative">
                    <input
                      type={mostrarContraseña ? 'text' : 'password'}
                      value={contraseña}
                      onChange={(e) => setContraseña(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarContraseña(!mostrarContraseña)}
                      className="absolute right-4 top-3.5 text-gray-500 hover:text-gray-700"
                    >
                      {mostrarContraseña ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleRegistro}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 mt-6"
                >
                  Crear Cuenta
                </button>
              </div>
            )}

            {/* Formulario de recuperación */}
            {modo === 'recuperar' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Correo</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nueva Contraseña</label>
                  <div className="relative">
                    <input
                      type={mostrarContraseña ? 'text' : 'password'}
                      value={contraseña}
                      onChange={(e) => setContraseña(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarContraseña(!mostrarContraseña)}
                      className="absolute right-4 top-3.5 text-gray-500 hover:text-gray-700"
                    >
                      {mostrarContraseña ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleRecuperarContraseña}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 mt-6"
                >
                  Actualizar Contraseña
                </button>
              </div>
            )}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center mb-3 font-semibold">Datos de prueba:</p>
              <div className="bg-gray-50 p-3 rounded text-xs text-gray-600 space-y-1">
                <p><strong>Email:</strong> demo@pedidos.com</p>
                <p><strong>Contraseña:</strong> 123456</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <UtensilsCrossed className="w-8 h-8 text-orange-600" />
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900">Control de Pedidos</h1>
            </div>
            <p className="text-gray-600 text-lg">Bienvenido, <span className="font-semibold">{sesion.nombre}</span></p>
          </div>
          <button
            onClick={handleCerrarSesion}
            className="bg-red-100 hover:bg-red-200 text-red-700 hover:text-red-800 font-semibold py-2 px-4 rounded-lg transition flex items-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Cerrar Sesión
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Formulario */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Plus className="w-6 h-6 text-orange-600" />
                Nuevo Pedido
              </h2>

              <div className="space-y-4">
                {/* Fecha */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha</label>
                  <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                  />
                </div>

                {/* Tipo de comida */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo</label>
                  <select
                    value={tipo}
                    onChange={(e) => {
                      setTipo(e.target.value);
                      setDetalleAlmuerzo('completo');
                    }}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                  >
                    <option value="desayuno">Desayuno</option>
                    <option value="almuerzo">Almuerzo</option>
                  </select>
                </div>

                {/* Opciones de almuerzo */}
                {tipo === 'almuerzo' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Opción</label>
                    <select
                      value={detalleAlmuerzo}
                      onChange={(e) => setDetalleAlmuerzo(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                    >
                      <option value="completo">Entrada + Segundo (S/. 11)</option>
                      <option value="entrada">Solo Entrada (S/. 5)</option>
                      <option value="segundo">Solo Segundo (S/. 10)</option>
                      <option value="domicilio">Con domicilio (S/. 12)</option>
                    </select>
                  </div>
                )}

                {/* Costo */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Costo (S/.)</label>
                  <input
                    type="number"
                    step="0.50"
                    value={costo}
                    onChange={(e) => setCosto(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition"
                  />
                  {tipo === 'desayuno' && <p className="text-xs text-gray-500 mt-1">Usualmente 5-7 soles</p>}
                </div>

                {/* Botón */}
                <button
                  onClick={agregarPedido}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Agregar Pedido
                </button>
              </div>
            </div>
          </div>

          {/* Estadísticas y Lista */}
          <div className="md:col-span-2 space-y-6">
            {/* Selector de mes */}
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              <input
                type="month"
                value={mes}
                onChange={(e) => setMes(e.target.value)}
                className="px-4 py-2 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none transition font-semibold"
              />
            </div>

            {/* Estadísticas generales */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow p-4 border-l-4 border-orange-500">
                <div className="text-gray-600 text-sm font-semibold mb-1">Desayunos</div>
                <div className="text-3xl font-bold text-orange-600">{stats.totalDesayunos}</div>
                <div className="text-gray-500 text-xs mt-1">S/. {stats.gastoDesayunos.toFixed(2)}</div>
              </div>

              <div className="bg-white rounded-xl shadow p-4 border-l-4 border-amber-500">
                <div className="text-gray-600 text-sm font-semibold mb-1">Almuerzos</div>
                <div className="text-3xl font-bold text-amber-600">{stats.totalAlmuerzos}</div>
                <div className="text-gray-500 text-xs mt-1">S/. {stats.gastoAlmuerzos.toFixed(2)}</div>
              </div>

              <div className="bg-white rounded-xl shadow p-4 border-l-4 border-green-500">
                <div className="text-gray-600 text-sm font-semibold mb-1">Gasto Total</div>
                <div className="text-3xl font-bold text-green-600">S/. {stats.gastoTotal.toFixed(2)}</div>
                <div className="text-gray-500 text-xs mt-1">del mes</div>
              </div>

              <div className="bg-white rounded-xl shadow p-4 border-l-4 border-blue-500">
                <div className="text-gray-600 text-sm font-semibold mb-1">Promedio/día</div>
                <div className="text-3xl font-bold text-blue-600">
                  S/. {(stats.gastoTotal / Math.max(new Set(pedidosMes.map(p => p.fecha)).size, 1)).toFixed(2)}
                </div>
                <div className="text-gray-500 text-xs mt-1">laborales</div>
              </div>
            </div>

            {/* Desglose de almuerzos */}
            {stats.totalAlmuerzos > 0 && (
              <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-amber-600" />
                  Desglose de Almuerzos
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-amber-50 p-3 rounded-lg">
                    <div className="text-xs text-gray-600 font-semibold">Completo</div>
                    <div className="text-2xl font-bold text-amber-600">{stats.almuerzoCompleto}</div>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <div className="text-xs text-gray-600 font-semibold">Solo Entrada</div>
                    <div className="text-2xl font-bold text-yellow-600">{stats.soloEntrada}</div>
                  </div>
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <div className="text-xs text-gray-600 font-semibold">Solo Segundo</div>
                    <div className="text-2xl font-bold text-orange-600">{stats.soloSegundo}</div>
                  </div>
                  <div className="bg-red-50 p-3 rounded-lg">
                    <div className="text-xs text-gray-600 font-semibold">A Domicilio</div>
                    <div className="text-2xl font-bold text-red-600">{stats.adomicilio}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Lista de pedidos */}
            <div className="bg-white rounded-xl shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Pedidos del Mes</h3>
              {pedidosMes.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No hay pedidos registrados para este mes</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {pedidosMes
                    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
                    .map((pedido) => (
                      <div
                        key={pedido.id}
                        className={`flex items-center justify-between p-4 rounded-lg ${
                          pedido.tipo === 'desayuno'
                            ? 'bg-orange-50 border-l-4 border-orange-500'
                            : 'bg-amber-50 border-l-4 border-amber-500'
                        }`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-gray-900 capitalize">{pedido.tipo}</span>
                            <span className="text-xs font-semibold text-gray-500">
                              {new Date(pedido.fecha).toLocaleDateString('es-PE', {
                                weekday: 'short',
                                day: 'numeric',
                                month: 'short',
                              })}
                            </span>
                          </div>
                          {pedido.detalle && pedido.tipo === 'almuerzo' && (
                            <div className="text-xs text-gray-600">
                              {pedido.detalle === 'completo' && 'Entrada + Segundo'}
                              {pedido.detalle === 'entrada' && 'Solo Entrada'}
                              {pedido.detalle === 'segundo' && 'Solo Segundo'}
                              {pedido.detalle === 'domicilio' && 'Con domicilio'}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-lg text-gray-900">S/. {pedido.costo.toFixed(2)}</span>
                          <button
                            onClick={() => eliminarPedido(pedido.id)}
                            className="p-2 hover:bg-red-100 rounded-lg transition text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}