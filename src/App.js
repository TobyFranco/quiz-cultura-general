import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Trophy, RotateCcw, Plus, Edit2, Trash2, Save, X } from 'lucide-react';

// Datos iniciales de preguntas (simulando JSON)
const preguntasIniciales = [
  {
    id: 1,
    pregunta: "¿Cuál es la capital de Francia?",
    opciones: ["Londres", "París", "Berlín", "Madrid"],
    respuestaCorrecta: 1,
    categoria: "Geografía"
  },
  {
    id: 2,
    pregunta: "¿En qué año llegó el hombre a la Luna?",
    opciones: ["1965", "1969", "1972", "1975"],
    respuestaCorrecta: 1,
    categoria: "Historia"
  },
  {
    id: 3,
    pregunta: "¿Quién pintó La Mona Lisa?",
    opciones: ["Van Gogh", "Picasso", "Leonardo da Vinci", "Miguel Ángel"],
    respuestaCorrecta: 2,
    categoria: "Arte"
  },
  {
    id: 4,
    pregunta: "¿Cuál es el planeta más grande del sistema solar?",
    opciones: ["Saturno", "Júpiter", "Neptuno", "Urano"],
    respuestaCorrecta: 1,
    categoria: "Ciencia"
  },
  {
    id: 5,
    pregunta: "¿Cuántos continentes hay en el mundo?",
    opciones: ["5", "6", "7", "8"],
    respuestaCorrecta: 2,
    categoria: "Geografía"
  },
  {
    id: 6,
    pregunta: "¿Quién escribió 'Don Quijote de la Mancha'?",
    opciones: ["García Lorca", "Miguel de Cervantes", "Pablo Neruda", "Gabriel García Márquez"],
    respuestaCorrecta: 1,
    categoria: "Literatura"
  }
];

function App() {
  // Estados principales
  const [preguntas, setPreguntas] = useState([]);
  const [vistaActual, setVistaActual] = useState('menu');
  const [indicePreguntaActual, setIndicePreguntaActual] = useState(0);
  const [respuestasUsuario, setRespuestasUsuario] = useState([]);
  const [puntuacion, setPuntuacion] = useState(0);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [preguntasFiltradas, setPreguntasFiltradas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  
  // Estados para edición
  const [modoEdicion, setModoEdicion] = useState(false);
  const [preguntaEditando, setPreguntaEditando] = useState(null);
  const [formulario, setFormulario] = useState({
    pregunta: '',
    opciones: ['', '', '', ''],
    respuestaCorrecta: 0,
    categoria: 'Geografía'
  });

  // Cargar datos iniciales
  useEffect(() => {
    const datosGuardados = localStorage.getItem('quizPreguntas');
    if (datosGuardados) {
      setPreguntas(JSON.parse(datosGuardados));
    } else {
      setPreguntas(preguntasIniciales);
      localStorage.setItem('quizPreguntas', JSON.stringify(preguntasIniciales));
    }
  }, []);

  // Guardar cambios en localStorage
  useEffect(() => {
    if (preguntas.length > 0) {
      localStorage.setItem('quizPreguntas', JSON.stringify(preguntas));
    }
  }, [preguntas]);

  // Filtrar preguntas
  useEffect(() => {
    let resultado = preguntas;
    
    if (categoriaFiltro !== 'Todas') {
      resultado = resultado.filter(p => p.categoria === categoriaFiltro);
    }
    
    if (busqueda.trim() !== '') {
      resultado = resultado.filter(p => 
        p.pregunta.toLowerCase().includes(busqueda.toLowerCase())
      );
    }
    
    setPreguntasFiltradas(resultado);
  }, [preguntas, categoriaFiltro, busqueda]);

  // Obtener categorías únicas
  const obtenerCategorias = () => {
    const cats = preguntas.map(p => p.categoria);
    return ['Todas', ...new Set(cats)];
  };

  // Iniciar quiz
  const iniciarQuiz = () => {
    const preguntasParaQuiz = categoriaFiltro === 'Todas' 
      ? [...preguntas] 
      : preguntas.filter(p => p.categoria === categoriaFiltro);
    
    if (preguntasParaQuiz.length === 0) {
      alert('No hay preguntas disponibles para esta categoría');
      return;
    }
    
    setPreguntasFiltradas(preguntasParaQuiz);
    setIndicePreguntaActual(0);
    setRespuestasUsuario([]);
    setPuntuacion(0);
    setVistaActual('quiz');
  };

  // Manejar respuesta
  const manejarRespuesta = (indiceOpcion) => {
    const preguntaActual = preguntasFiltradas[indicePreguntaActual];
    const esCorrecta = indiceOpcion === preguntaActual.respuestaCorrecta;
    
    const nuevasRespuestas = [...respuestasUsuario, {
      preguntaId: preguntaActual.id,
      respuestaUsuario: indiceOpcion,
      esCorrecta: esCorrecta
    }];
    
    setRespuestasUsuario(nuevasRespuestas);
    
    if (esCorrecta) {
      setPuntuacion(puntuacion + 1);
    }
    
    if (indicePreguntaActual < preguntasFiltradas.length - 1) {
      setIndicePreguntaActual(indicePreguntaActual + 1);
    } else {
      setVistaActual('resultados');
    }
  };

  // Reiniciar quiz
  const reiniciarQuiz = () => {
    setVistaActual('menu');
    setCategoriaFiltro('Todas');
    setBusqueda('');
  };

  // Agregar pregunta
  const agregarPregunta = () => {
    if (!validarFormulario()) return;
    
    const nuevaPregunta = {
      id: Date.now(),
      ...formulario
    };
    
    setPreguntas([...preguntas, nuevaPregunta]);
    resetearFormulario();
    alert('Pregunta agregada exitosamente');
  };

  // Actualizar pregunta
  const actualizarPregunta = () => {
    if (!validarFormulario()) return;
    
    setPreguntas(preguntas.map(p => 
      p.id === preguntaEditando.id ? { ...p, ...formulario } : p
    ));
    
    setModoEdicion(false);
    setPreguntaEditando(null);
    resetearFormulario();
    alert('Pregunta actualizada exitosamente');
  };

  // Eliminar pregunta
  const eliminarPregunta = (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta pregunta?')) {
      setPreguntas(preguntas.filter(p => p.id !== id));
    }
  };

  // Preparar edición
  const prepararEdicion = (pregunta) => {
    setModoEdicion(true);
    setPreguntaEditando(pregunta);
    setFormulario({
      pregunta: pregunta.pregunta,
      opciones: [...pregunta.opciones],
      respuestaCorrecta: pregunta.respuestaCorrecta,
      categoria: pregunta.categoria
    });
  };

  // Validar formulario
  const validarFormulario = () => {
    if (formulario.pregunta.trim() === '') {
      alert('Por favor ingresa una pregunta');
      return false;
    }
    
    if (formulario.opciones.some(op => op.trim() === '')) {
      alert('Todas las opciones deben tener contenido');
      return false;
    }
    
    return true;
  };

  // Resetear formulario
  const resetearFormulario = () => {
    setFormulario({
      pregunta: '',
      opciones: ['', '', '', ''],
      respuestaCorrecta: 0,
      categoria: 'Geografía'
    });
    setModoEdicion(false);
    setPreguntaEditando(null);
  };

  // Actualizar opción
  const actualizarOpcion = (indice, valor) => {
    const nuevasOpciones = [...formulario.opciones];
    nuevasOpciones[indice] = valor;
    setFormulario({ ...formulario, opciones: nuevasOpciones });
  };

  // Renderizar menú
  const renderMenu = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Quiz de Cultura General</h1>
          <p className="text-gray-600">Pon a prueba tus conocimientos</p>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selecciona una categoría:
            </label>
            <select
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {obtenerCategorias().map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar pregunta:
            </label>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Escribe palabras clave..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-center text-gray-700">
              <span className="font-bold text-2xl text-purple-600">
                {categoriaFiltro === 'Todas' ? preguntas.length : preguntas.filter(p => p.categoria === categoriaFiltro).length}
              </span>
              <span className="ml-2">preguntas disponibles</span>
            </p>
          </div>
          
          <button
            onClick={iniciarQuiz}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105"
          >
            Comenzar Quiz
          </button>
          
          <button
            onClick={() => setVistaActual('administrar')}
            className="w-full bg-gray-700 text-white py-4 rounded-lg font-semibold text-lg hover:bg-gray-800 transition-all"
          >
            Administrar Preguntas
          </button>
        </div>
      </div>
    </div>
  );

  // Renderizar quiz
  const renderQuiz = () => {
    const preguntaActual = preguntasFiltradas[indicePreguntaActual];
    const progreso = ((indicePreguntaActual + 1) / preguntasFiltradas.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-3xl w-full">
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Pregunta {indicePreguntaActual + 1} de {preguntasFiltradas.length}</span>
              <span>Puntuación: {puntuacion}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progreso}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-4">
            <span className="inline-block bg-purple-100 text-purple-800 px-4 py-1 rounded-full text-sm font-medium">
              {preguntaActual.categoria}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-8">
            {preguntaActual.pregunta}
          </h2>

          <div className="space-y-4">
            {preguntaActual.opciones.map((opcion, indice) => (
              <button
                key={indice}
                onClick={() => manejarRespuesta(indice)}
                className="w-full text-left px-6 py-4 bg-gray-50 hover:bg-purple-50 border-2 border-gray-200 hover:border-purple-400 rounded-xl transition-all transform hover:scale-102 hover:shadow-md"
              >
                <span className="font-semibold text-purple-600 mr-3">
                  {String.fromCharCode(65 + indice)}.
                </span>
                <span className="text-gray-800">{opcion}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Renderizar resultados
  const renderResultados = () => {
    const porcentaje = Math.round((puntuacion / preguntasFiltradas.length) * 100);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-400 via-blue-500 to-purple-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl w-full">
          <div className="text-center mb-8">
            <Trophy className="w-24 h-24 mx-auto text-yellow-500 mb-4" />
            <h2 className="text-4xl font-bold text-gray-800 mb-2">¡Quiz Completado!</h2>
            <div className="text-6xl font-bold text-purple-600 my-6">
              {puntuacion} / {preguntasFiltradas.length}
            </div>
            <p className="text-2xl text-gray-600">
              {porcentaje}% de respuestas correctas
            </p>
            <div className="mt-4">
              {porcentaje >= 80 && (
                <p className="text-green-600 font-semibold text-xl">¡Excelente trabajo! 🎉</p>
              )}
              {porcentaje >= 60 && porcentaje < 80 && (
                <p className="text-blue-600 font-semibold text-xl">¡Buen trabajo! 👏</p>
              )}
              {porcentaje < 60 && (
                <p className="text-orange-600 font-semibold text-xl">Sigue practicando 💪</p>
              )}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Respuestas:</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {preguntasFiltradas.map((pregunta, indice) => {
                const respuesta = respuestasUsuario[indice];
                return (
                  <div
                    key={pregunta.id}
                    className={`p-4 rounded-lg border-2 ${
                      respuesta.esCorrecta
                        ? 'bg-green-50 border-green-300'
                        : 'bg-red-50 border-red-300'
                    }`}
                  >
                    <div className="flex items-start">
                      {respuesta.esCorrecta ? (
                        <CheckCircle className="w-6 h-6 text-green-600 mt-1 mr-3 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600 mt-1 mr-3 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800 mb-2">{pregunta.pregunta}</p>
                        <p className="text-sm text-gray-600">
                          Tu respuesta: <span className={respuesta.esCorrecta ? 'text-green-700' : 'text-red-700'}>
                            {pregunta.opciones[respuesta.respuestaUsuario]}
                          </span>
                        </p>
                        {!respuesta.esCorrecta && (
                          <p className="text-sm text-green-700 mt-1">
                            Respuesta correcta: {pregunta.opciones[pregunta.respuestaCorrecta]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={iniciarQuiz}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all"
            >
              Intentar de Nuevo
            </button>
            <button
              onClick={reiniciarQuiz}
              className="flex-1 bg-gray-600 text-white py-4 rounded-lg font-semibold hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Menú Principal
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Renderizar administración
  const renderAdministrar = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Administrar Preguntas</h2>
            <button
              onClick={() => setVistaActual('menu')}
              className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-all"
            >
              Volver al Menú
            </button>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {modoEdicion ? 'Editar Pregunta' : 'Agregar Nueva Pregunta'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pregunta:
                </label>
                <input
                  type="text"
                  value={formulario.pregunta}
                  onChange={(e) => setFormulario({ ...formulario, pregunta: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="Escribe la pregunta..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Opciones:
                </label>
                {formulario.opciones.map((opcion, indice) => (
                  <div key={indice} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      name="respuestaCorrecta"
                      checked={formulario.respuestaCorrecta === indice}
                      onChange={() => setFormulario({ ...formulario, respuestaCorrecta: indice })}
                      className="w-5 h-5 text-purple-600"
                    />
                    <input
                      type="text"
                      value={opcion}
                      onChange={(e) => actualizarOpcion(indice, e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      placeholder={`Opción ${indice + 1}...`}
                    />
                  </div>
                ))}
                <p className="text-xs text-gray-500 mt-2">
                  Selecciona el botón de radio para marcar la respuesta correcta
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoría:
                </label>
                <select
                  value={formulario.categoria}
                  onChange={(e) => setFormulario({ ...formulario, categoria: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option>Geografía</option>
                  <option>Historia</option>
                  <option>Arte</option>
                  <option>Ciencia</option>
                  <option>Literatura</option>
                  <option>Deportes</option>
                  <option>Música</option>
                  <option>Cine</option>
                </select>
              </div>

              <div className="flex gap-3">
                {modoEdicion ? (
                  <>
                    <button
                      onClick={actualizarPregunta}
                      className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                    >
                      <Save className="w-5 h-5" />
                      Guardar Cambios
                    </button>
                    <button
                      onClick={resetearFormulario}
                      className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
                    >
                      <X className="w-5 h-5" />
                      Cancelar
                    </button>
                  </>
                ) : (
                  <button
                    onClick={agregarPregunta}
                    className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Agregar Pregunta
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Preguntas Existentes ({preguntas.length})
            </h3>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {preguntas.map((pregunta) => (
                <div
                  key={pregunta.id}
                  className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <span className="inline-block bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium mb-2">
                        {pregunta.categoria}
                      </span>
                      <p className="font-semibold text-gray-800 mb-2">{pregunta.pregunta}</p>
                      <div className="text-sm text-gray-600">
                        {pregunta.opciones.map((op, idx) => (
                          <span key={idx} className={idx === pregunta.respuestaCorrecta ? 'text-green-600 font-medium' : ''}>
                            {idx > 0 && ' • '}{op}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => prepararEdicion(pregunta)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => eliminarPregunta(pregunta.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {vistaActual === 'menu' && renderMenu()}
      {vistaActual === 'quiz' && renderQuiz()}
      {vistaActual === 'resultados' && renderResultados()}
      {vistaActual === 'administrar' && renderAdministrar()}
    </>
  );
}

export default App;