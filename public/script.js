// script.js

// Carcassonne Scoreboard v0.9.66

// Definir la versión de la aplicación como una constante
const APP_VERSION = '0.9.66';

// --- Audio Manager ---
const AudioManager = {
    audioContext: null,
    masterGainNode: null, // Añadir la referencia al nodo de ganancia maestro
    beepSounds: [], // Array para definir diferentes sonidos de beep de carrera
    fanfareNotes: [ // Secuencia de notas para la fanfarria (frecuencia en Hz, duración en segundos, retraso)
        { freq: 659, dur: 0.08, delay: 0.00, peak: 0.5, type: 'square' }, // E5
        { freq: 784, dur: 0.08, delay: 0.10, peak: 0.5, type: 'square' }, // G5
        { freq: 1047, dur: 0.15, delay: 0.20, peak: 0.6, type: 'square' }, // C6
        { freq: 1319, dur: 0.20, delay: 0.40, peak: 0.7, type: 'square' }, // E6 (final más largo y alto)
    ],
    // ADDED: Secuencia de notas para sonido de Sumar Puntos
    addSoundNotes: [
        { frequency: 659, duration: 0.1, delay: 0, peak: 0.4, type: 'square' },
        { frequency: 880, duration: 0.12, delay: 0.08, peak: 0.5, type: 'square' }
    ],
    // ADDED: Secuencia de notas para sonido de Restar Puntos
    subtractSoundNotes: [
        { frequency: 261.63, duration: 0.15, delay: 0, peak: 0.6, type: 'square' }, // C4
        { frequency: 196, duration: 0.2, delay: 0.1, peak: 0.5, type: 'square' }    // G3
    ],


    /**
     * Inicializa el AudioContext. Debe llamarse después de una interacción del usuario.
     */
    init() {
        // Solo inicializar si no existe ya
        if (!this.audioContext) {
            try {
                // Verificar si el navegador soporta AudioContext
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (!AudioContext) {
                    console.warn("Web Audio API no soportada en este navegador.");
                    return; // No se puede inicializar
                }
                this.audioContext = new AudioContext();
                console.log("AudioContext inicializado.");

                // Crear un nodo de ganancia maestro para controlar el volumen global
                this.masterGainNode = this.audioContext.createGain();
                // Conectar el nodo maestro a la salida de audio del sistema
                this.masterGainNode.connect(this.audioContext.destination);

                // Establecer el volumen global (0 = silencio, 1 = volumen máximo)
                // Puedes ajustar este valor (por ejemplo, 0.3 para un 30% del volumen)
                this.masterGainNode.gain.value = 0.1; // <-- Ajusta este valor entre 0 y 1 (0.1 es bajo, bueno para beeps)

                // Definir sonidos de beep estilo 8-bit (frecuencia en Hz, duración en segundos, pico de volumen, tipo de onda)
                // Experimenta con diferentes frecuencias (400-900 Hz) y duraciones (0.05-0.1 seg)
                this.beepSounds = [
                    { frequency: 523, duration: 0.06, peak: 0.4, type: 'square' }, // C5
                    { frequency: 587, duration: 0.07, peak: 0.35, type: 'square' }, // D5
                    { frequency: 659, duration: 0.05, peak: 0.5, type: 'square' }, // E5 (más corto y un poco más fuerte)
                    { frequency: 784, duration: 0.08, peak: 0.3, type: 'square' }, // G5
                    { frequency: 880, duration: 0.07, peak: 0.4, type: 'square' }, // A5
                    { frequency: 988, duration: 0.06, peak: 0.45, type: 'square' }, // B5
                ];

            } catch (e) {
                console.error("Error al inicializar AudioContext:", e);
                this.audioContext = null; // Asegurarse de que quede a null si falla
                this.masterGainNode = null; // Asegurarse de que quede a null si falla
            }
        }
    },

    /**
     * Reproduce un sonido de beep aleatorio de la lista definida.
     */
    playRandomBeep() {
        // Asegurarse de que AudioContext y masterGainNode están inicializados
        if (!this.audioContext || !this.masterGainNode) {
            // console.warn("AudioContext no inicializado."); // Demasiado ruidoso en consola durante la carrera
            return;
        }

        if (this.beepSounds.length === 0) {
             console.warn("No hay sonidos de beep definidos para la carrera.");
             return;
        }

        // Seleccionar un sonido aleatorio
        const soundParams = this.beepSounds[Math.floor(Math.random() * this.beepSounds.length)];
        this.playSound(soundParams); // Usar la función genérica
    },

    /**
     * Reproduce una fanfarria simple.
     */
    playFanfare() {
        // Asegurarse de que AudioContext y masterGainNode están inicializados
        if (!this.audioContext || !this.masterGainNode) {
            // console.warn("AudioContext no inicializado para fanfarria.");
            return;
        }

        const now = this.audioContext.currentTime;

        this.fanfareNotes.forEach(note => {
            this.playSound({
                frequency: note.freq,
                duration: note.dur,
                delay: note.delay, // El retraso es relativo al inicio de la fanfarria
                peak: note.peak,
                type: note.type
            });
        });
    },

    // ADDED: Función para reproducir el sonido de sumar puntos
    playAddSound() {
        if (!this.audioContext || !this.masterGainNode) {
             // console.warn("AudioContext no inicializado para sonido de suma.");
             return;
        }
        const now = this.audioContext.currentTime;
         this.addSoundNotes.forEach(note => {
             this.playSound({
                 frequency: note.frequency,
                 duration: note.duration,
                 delay: note.delay,
                 peak: note.peak,
                 type: note.type
             }, now); // Pasar el tiempo de inicio base si es necesario para secuencias
         });
    },

    // ADDED: Función para reproducir el sonido de restar puntos
    playSubtractSound() {
         if (!this.audioContext || !this.masterGainNode) {
             // console.warn("AudioContext no inicializado para sonido de resta.");
             return;
        }
        const now = this.audioContext.currentTime;
         this.subtractSoundNotes.forEach(note => {
             this.playSound({
                 frequency: note.frequency,
                 duration: note.duration,
                 delay: note.delay,
                 peak: note.peak,
                 type: note.type
             }, now); // Pasar el tiempo de inicio base si es necesario para secuencias
         });
    },


    /**
     * Reproduce un sonido genérico con parámetros dados.
     * @param {object} params - Objeto con { frequency, duration, delay=0, peak=0.3, type='square' }
     * @param {number} [baseTime=audioContext.currentTime] - Tiempo base para calcular el inicio del sonido.
     */
    playSound(params, baseTime = this.audioContext.currentTime) {
         // Asegurarse de que AudioContext y masterGainNode están inicializados
         if (!this.audioContext || !this.masterGainNode) return;

         const startTime = baseTime + (params.delay || 0); // Hora de inicio real

         // Crear nodos necesarios
         const oscillator = this.audioContext.createOscillator();
         const gainNode = this.audioContext.createGain(); // Este es el nodo de ganancia individual por sonido

         // Conectar nodos: osc -> gain (individual) -> gain (maestro) -> destination
         oscillator.connect(gainNode).connect(this.masterGainNode);

         // Configurar oscilador
         oscillator.type = params.type || 'square'; // Tipo de onda (por defecto cuadrada)
         oscillator.frequency.setValueAtTime(params.frequency, startTime); // Frecuencia

         // Configurar envolvente de volumen (para un sonido rápido)
         gainNode.gain.setValueAtTime(0, startTime); // Empezar en volumen 0
         const attackEnd = startTime + 0.005; // Ataque muy rápido (5ms)
         gainNode.gain.linearRampToValueAtTime(params.peak || 0.3, attackEnd); // Subir al pico del sonido individual
         const decayEnd = startTime + params.duration; // Final del sonido
         gainNode.gain.linearRampToValueAtTime(0, decayEnd); // Bajar a 0

         // Iniciar y detener el oscilador
         oscillator.start(startTime);
         oscillator.stop(decayEnd); // Detener al final del decay

         // Limpiar nodos una vez que el sonido termina
         oscillator.onended = () => {
             oscillator.disconnect();
             gainNode.disconnect();
             // console.log("Nodos de audio desconectados."); // Log para depuración
         };
    }

    // Se podrían añadir más funciones aquí para otros sonidos
};


// 1. Ajuste para viewport móvil real
function setVh() {
  document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
}
window.addEventListener('resize', setVh);
setVh();

// 2. Arranque de la app
document.addEventListener('DOMContentLoaded', () => {
  setupOperationScreenListeners(); // Configurar listeners de la pantalla de operaciones una vez
  setupRaceScreenListeners(); // Configurar listeners de la pantalla de carrera una vez
  setupScoreboardListeners(); // Configurar listeners de la pantalla de marcador una vez

  // Actualizar el texto del footer con la versión de la app
  const footer = document.querySelector('.app-footer');
  if (footer) {
      footer.textContent = `Carcassonne Scoreboard v${APP_VERSION}`;
  }

  // Intentar cargar el estado guardado al iniciar
  const stateLoaded = loadGameState();

  if (stateLoaded) {
      // Check if all scores are zero
      const allScoresZero = lastPlayers.every(id => scores[id] === 0);

      if (allScoresZero && lastPlayers.length >= 2) {
          // If state loaded and all scores are zero (implies race hasn't finished or was reset)
          // Go back to the start of the race screen.
          // startRace(lastPlayers) already handles rendering the meeples at the start.
          startRace(lastPlayers);
      } else {
          // If state loaded and some scores are non-zero (implies game is in progress on scoreboard/operations)
          // Or if state was loaded but doesn't meet race criteria (e.g., < 2 players, though loadGameState handles this)
          // Go to the scoreboard.
          renderScoreboard();
      }
  } else {
      // If no state saved, initiate player selection
      renderPlayerSelection();
  }
});

// Clave para almacenar en localStorage
const LOCAL_STORAGE_KEY = 'carcassonneScoreboardState';

// 3. Mapeo de colores a nombres en castellano
const colorNames = {
  red:    'rojo',
  orange: 'amarillo', // Usaremos el meeple amarillo para el color naranja
  green:  'verde',
  teal:   'azul',     // Usaremos el meeple azul para el color teal
  purple: 'morado',
  pink:   'rosa',
  gray:   'gris',
  black:  'negro'
};

// Mapeo de IDs de color a rutas de imagen SVG - No se usa directamente en JS ahora, solo en CSS
const colorMeepleImages = {
  red:    'images/01-red-meeple.svg',
  orange: 'images/02-yellow-meeple.svg',
  green:  'images/03-green-meeple.svg',
  teal:   'images/04-blue-meeple.svg',
  purple: 'images/05-purple-meeple.svg',
  pink:   'images/06-pink-meeple.svg',
  gray:   'images/07-gray-meeple.svg',
  black:  'images/08-black-meeple.svg'
};


// 4. Colores disponibles
const colors = [
  { id: 'red',    class: 'color-red'    },
  { id: 'orange', class: 'color-orange' },
  { id: 'green',  class: 'color-green'  },
  { id: 'teal',   class: 'color-teal'   },
  { id: 'purple', class: 'color-purple' },
  { id: 'pink',   class: 'color-pink'   },
  { id: 'gray',   class: 'color-gray'   },
  { id: 'black',  class: 'color-black'  }
];

let selected = new Set(); // Solo para la pantalla de selección inicial
let raceInterval;
let lastPlayers = []; // Guarda el orden de los jugadores (inicial, de la carrera, o del marcador guardado)
let scores = {};
let playerOperationHistory = {}; // Almacena el historial de operaciones por jugador

let currentPlayerId = null;
let inputValue = '0'; // Usamos inputValue para el número mostrado en el campo central


// Referencias a elementos de la pantalla de carrera
let btnPlay;
let raceEndContainer;
let raceEndMeepleEl; // Referencia al elemento del meeple en el popup
let raceEndMessage;
let btnEndOk; // Renombrado de btnEndAccept
let btnEndRestart; // Renombrado de btnEndRestart
let btnInfo; // Referencia global al botón Info
let btnSkip;
let raceTrack;
let finishLine;
let checkHeightPx = 0; // Almacenará la altura en píxeles de un cuadro de la línea de meta

// Referencias a elementos de la pantalla de marcador
let btnEndGame;


// --- Funciones de persistencia usando localStorage ---

function saveGameState() {
    try {
        const state = {
            scores: scores,
            history: playerOperationHistory,
            // Guardamos el orden actual de lastPlayers. Este será el orden usado al cargar.
            playersOrder: lastPlayers
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
        // console.log('Estado guardado', state); // Log para depuración
    } catch (e) {
        console.error("Error al guardar el estado en localStorage:", e);
    }
}

function loadGameState() {
    try {
        const savedState = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedState) {
            const state = JSON.parse(savedState);
            // Validar que el estado cargado tenga la estructura esperada y jugadores válidos
            if (state && typeof state.scores === 'object' && typeof state.history === 'object' && Array.isArray(state.playersOrder)) {

                // Filtra solo los jugadores cuyos IDs existen en nuestra lista de colores
                const validPlayerIds = Object.keys(state.scores).filter(id => colors.some(c => c.id === id));

                if (validPlayerIds.length >= 2) {
                   // Reconstruir scores y history solo con jugadores válidos
                   scores = {};
                   playerOperationHistory = {};
                   validPlayerIds.forEach(id => {
                       scores[id] = state.scores[id] || 0; // Usar score guardado o 0 por defecto
                       playerOperationHistory[id] = Array.isArray(state.history[id]) ? state.history[id].slice(-3) : []; // Usar historial guardado (últimas 3) o []
                   });

                   // Usar el orden guardado, pero asegurándose de que solo contenga jugadores válidos
                   lastPlayers = state.playersOrder.filter(id => validPlayerIds.includes(id));

                   // Si el array lastPlayers cargado está vacío después del filtro o faltan jugadores válidos, reconstruirlo
                   if (lastPlayers.length !== validPlayerIds.length) {
                        lastPlayers = validPlayerIds; // Usar los IDs válidos como orden por defecto si hay inconsistencia
                        // console.warn("lastPlayers inconsistency, rebuilding from scores.");
                   }

                    // console.log('Estado cargado exitosamente', { scores, history: playerOperationHistory, playersOrder: lastPlayers }); // Log para depuración
                    return true; // Estado cargado y válido
                } else {
                     console.warn('Estado cargado inválido (menos de 2 jugadores válidos). Se reiniciará la partida.');
                     clearGameState(); // Limpiar estado inválido
                     return false;
                }

            } else {
                 console.warn('Formato de estado guardado inválido. Se reiniciará la partida.');
                 clearGameState(); // Limpiar estado inválido
                 return false;
            }
        }
        return false; // No hay estado guardado
    } catch (e) {
        console.error("Error al cargar o parsear el estado desde localStorage:", e);
        clearGameState(); // Limpiar posible estado corrupto
        return false;
    }
}

function clearGameState() {
    try {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        // console.log('Estado de juego limpiado.'); // Log para depuración
        // Resetear variables globales si se limpia el estado manualmente (e.g., nueva partida)
        scores = {};
        playerOperationHistory = {};
        lastPlayers = []; // También limpia el orden de jugadores
        selected = new Set(); // Limpiar también la selección en pantalla inicial

        // MODIFICADO: Limpiar blink y color del meeple del popup al limpiar estado/reiniciar
        // Asegurarse de que el meeple del popup no tenga blink ni color
        if (raceEndMeepleEl) {
            raceEndMeepleEl.classList.remove('blink');
            // Eliminar todas las clases 'color-*'
            colors.forEach(c => raceEndMeepleEl.classList.remove(`color-${c.id}`));
        }
         // Asegurarse de que los meeples de la pista tampoco tienen blink si existen
        document.querySelectorAll('#race-track .meeple').forEach(m => m.classList.remove('blink'));

         // MODIFICADO: Ocultar los botones de fin de carrera al limpiar estado/reiniciar
         // Quitamos la clase que los hace visibles con opacidad 1
         if (raceEndContainer) {
             raceEndContainer.querySelector('.race-end-buttons').classList.remove('show-buttons');
         }


    } catch (e) {
        console.error("Error al limpiar el estado de localStorage:", e);
    }
}


// 5. Pantalla de selección de jugadores
function renderPlayerSelection() {
  document.querySelectorAll('.app-container > div').forEach(screen => screen.classList.add('hidden')); // Ocultar todas
  document.getElementById('app-root').classList.remove('hidden'); // Mostrar solo esta

  // Al iniciar una nueva selección desde 0, asegurar que no hay un estado de juego persistido previo
  clearGameState(); // Limpiar el estado guardado al entrar en la selección de una *nueva* partida

  // variables globales scores, playerOperationHistory, lastPlayers, selected ya se resetearon en clearGameState

  const root = document.getElementById('app-root');
  root.innerHTML = ''; // Limpiar contenido anterior

  const header = document.createElement('div');
  header.className = 'screen-header';
  header.innerHTML = `
  <span class="title">¿Quién juega?</span>
  <button class="btn-ok" id="btn-select-ok" disabled>Aceptar</button>
  `;
  root.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'player-grid';
  colors.forEach(c => {
  const cell = document.createElement('div');
  cell.className = `player-cell ${c.class}`; // La clase de color pondrá el background-color y background-image
  cell.dataset.id = c.id;
  // No necesitamos verificar `selected` aquí porque `clearGameState` lo reseteó.
  // Si volviéramos a la selección *sin* empezar una nueva partida, sí necesitaríamos esto.
  // Pero el flujo actual es: Cargar -> Marcardor (si existe) o Selección (si no).
  // Desde marcador solo vas a operación. Desde selección solo vas a carrera.
  // La única forma de llegar aquí es al inicio si no hay estado, o si implementas un botón "Nueva Partida".
  // Si hay un botón "Nueva Partida", ese botón debería llamar a clearGameState() y luego a renderPlayerSelection().
  // Por ahora, clearGameState al inicio de renderPlayerSelection es suficiente.
  cell.addEventListener('click', () => toggleSelection(cell, header));
  grid.appendChild(cell);
  });
  root.appendChild(grid);

  const btnOk = document.getElementById('btn-select-ok');
  btnOk.addEventListener('click', () => {
  const players = Array.from(selected);
  if (players.length >= 2) {
    // scores, playerOperationHistory ya fueron reseteados por clearGameState()
    // lastPlayers se establecerá ahora
       lastPlayers = colors.filter(c => selected.has(c.id)).map(c => c.id);

       // Inicializar scores y history para los jugadores seleccionados (importante después de clearGameState)
       lastPlayers.forEach(id => {
            scores[id] = 0;
            playerOperationHistory[id] = [];
       });


       // Guardar el estado inicial del juego (scores=0, history=[], playersOrder)
       saveGameState();

    startRace(lastPlayers); // Ir a la carrera con el orden inicial
  }
  });

   // Actualizar estado inicial del botón OK
  btnOk.disabled = selected.size < 2;
}

function toggleSelection(cell, header) {
  const id = cell.dataset.id;
  const btnOk = header.querySelector('.btn-ok');
  if (selected.has(id)) {
  selected.delete(id);
  cell.classList.remove('selected');
  } else if (selected.size < 8) {
  selected.add(id);
  cell.classList.add('selected');
  }
  btnOk.disabled = selected.size < 2;
}

// 6. Pantalla de carrera (MODIFICADA para añadir dataset y sonido y control de botón Info)
function startRace(players) {
  document.querySelectorAll('.app-container > div').forEach(screen => screen.classList.add('hidden'));
  document.getElementById('race-screen').classList.remove('hidden');

  // Asegurarse de que el botón Info está habilitado al entrar a la pantalla de carrera
  if (btnInfo) {
      btnInfo.disabled = false;
  }

  // MODIFICADO: Asegurarse de que el meeple del popup de fin de carrera está limpio al iniciar la carrera
  if (raceEndMeepleEl) {
      raceEndMeepleEl.classList.remove('blink');
       // Eliminar todas las clases 'color-*'
      colors.forEach(c => raceEndMeepleEl.classList.remove(`color-${c.id}`));
       // Asegurarse de que no tiene la clase popup-meeple ni player-indicator si se limpia por completo
       raceEndMeepleEl.classList.remove('popup-meeple', 'player-indicator');
  }
    // Asegurarse de que el mensaje de fin de carrera está vacío
    if (raceEndMessage) {
        raceEndMessage.textContent = '';
    }
    // MODIFICADO: Ocultar los botones de fin de carrera al iniciar la carrera
    if (raceEndContainer) {
        raceEndContainer.querySelector('.race-end-buttons').classList.remove('show-buttons');
    }


  requestAnimationFrame(() => {
      if (!raceTrack) raceTrack = document.getElementById('race-track');

      raceTrack.innerHTML = '';
      const trackCount = 8;
      const offset = Math.floor((trackCount - lastPlayers.length) / 2);

      for (let i = 0; i < trackCount; i++) {
      const lane = document.createElement('div');
      lane.className = 'track-line';
        lane.dataset.lane = i;
      raceTrack.appendChild(lane);
      }

      lastPlayers.forEach((id, idx) => {
      const laneEl = raceTrack.children[offset + idx];
      if (laneEl) {
          const meeple = document.createElement('div');
          meeple.className = `meeple color-${id}`;
          meeple.dataset.id = id;
          meeple.dataset.progress = 0;
          meeple.dataset.advancesSinceBeep = 0; // Inicializar contador de avances
          meeple.style.transform = 'translateY(0)';
          meeple.style.transition = 'transform 0.1s ease';
          laneEl.appendChild(meeple);
      } else {
          console.error(`Lane element not found for player ${id} at calculated index ${offset + idx}`);
      }
      });

       if (btnPlay) {
           btnPlay.classList.remove('hidden', 'fade-out');
       }
       if (raceEndContainer) {
           raceEndContainer.classList.add('hidden');
       }
  });
}

// setupRaceScreenListeners no cambia, pero aseguro las referencias
function setupRaceScreenListeners() {
     btnPlay = document.getElementById('btn-play');
     raceEndContainer = document.getElementById('race-end-container');
     // MODIFICADO: Obtener referencia al nuevo elemento del meeple en el popup
     raceEndMeepleEl = document.getElementById('race-end-meeple');
     raceEndMessage = raceEndContainer ? raceEndContainer.querySelector('.end-message') : null;
     // MODIFICADO: Los botones de fin de carrera ahora tienen clases diferentes
     btnEndOk = document.getElementById('btn-end-ok');
     btnEndRestart = document.getElementById('btn-end-restart');
     btnInfo = document.getElementById('btn-info'); // Obtener la referencia al botón Info
     btnSkip = document.getElementById('btn-skip');
     raceTrack = document.getElementById('race-track');
     finishLine = document.querySelector('.finish-line');

     if (document.documentElement && finishLine) {
          const checkVhSize = getComputedStyle(document.documentElement).getPropertyValue('--check-vh-size');
          const dummy = document.createElement('div');
          dummy.style.height = checkVhSize;
          dummy.style.visibility = 'hidden';
           const appContainer = document.querySelector('.app-container');
           if (appContainer) {
                appContainer.appendChild(dummy);
                checkHeightPx = dummy.offsetHeight;
                appContainer.removeChild(dummy);
           } else {
               document.body.appendChild(dummy);
               checkHeightPx = dummy.offsetHeight;
               document.body.removeChild(dummy);
           }
     } else {
         checkHeightPx = window.innerHeight * 0.01 * 1.5;
     }

    if (btnInfo) {
        btnInfo.onclick = () => {
            alert('El ganador de la carrera comenzará la partida de Carcassonne.');
        };
    }

    if (btnSkip) {
        btnSkip.onclick = () => {
            clearInterval(raceInterval);
             // Habilitar botón Info si se salta la carrera
             if (btnInfo) {
                 btnInfo.disabled = false;
             }
            // MODIFICADO: Limpiar blink de los meeples en la pista ANTES de ir al marcador
            document.querySelectorAll('#race-track .meeple').forEach(m => m.classList.remove('blink'));
            // MODIFICADO: Limpiar blink y color del meeple del popup si estaba visible
             if (raceEndMeepleEl) {
                raceEndMeepleEl.classList.remove('blink');
                 colors.forEach(c => raceEndMeepleEl.classList.remove(`color-${c.id}`));
                 raceEndMeepleEl.classList.remove('popup-meeple', 'player-indicator'); // Limpiar clases base
             }
             // Limpiar el mensaje de fin de carrera
             if (raceEndMessage) {
                raceEndMessage.textContent = '';
             }
             // MODIFICADO: Ocultar botones de fin de carrera si se salta
             if (raceEndContainer) {
                raceEndContainer.querySelector('.race-end-buttons').classList.remove('show-buttons');
            }
            renderScoreboard(); // Ir al marcador, que se ordenará por score
        };
    }

    if (btnPlay) {
        btnPlay.addEventListener('click', () => {
            // Inicializar AudioContext en el primer clic del usuario
            AudioManager.init();

            // Deshabilitar botón Info cuando empieza la carrera
            if (btnInfo) {
                btnInfo.disabled = true;
            }

            btnPlay.classList.add('fade-out');
            btnPlay.addEventListener('transitionend', function handleFadeOut() {
                 btnPlay.classList.add('hidden');
                 btnPlay.removeEventListener('transitionend', handleFadeOut);
                 runRace();
            }, { once: true });
        });
    }

    if (btnEndOk) {
        btnEndOk.onclick = () => {
             // MODIFICADO: Limpiar blink y color del meeple del popup al aceptar
             if (raceEndMeepleEl) {
                raceEndMeepleEl.classList.remove('blink');
                 colors.forEach(c => raceEndMeepleEl.classList.remove(`color-${c.id}`));
                 raceEndMeepleEl.classList.remove('popup-meeple', 'player-indicator'); // Limpiar clases base
             }
             // Asegurarse de que los de la pista no blinkean (aunque endRace debería hacerlo)
             document.querySelectorAll('#race-track .meeple').forEach(m => m.classList.remove('blink'));
             // Limpiar el mensaje de fin de carrera
             if (raceEndMessage) {
                raceEndMessage.textContent = '';
             }
             // MODIFICADO: Ocultar los botones de fin de carrera al aceptar
             if (raceEndContainer) {
                raceEndContainer.querySelector('.race-end-buttons').classList.remove('show-buttons');
            }


             if (raceEndContainer) raceEndContainer.classList.add('hidden');
             renderScoreboard(); // Ir al marcador, que se ordenará por score
         };
    }

     if (btnEndRestart) {
         btnEndRestart.onclick = () => resetRace();
     }
}

// Función runRace (MODIFICADA para añadir sonido cada 2 avances)
function runRace() {
    if (!raceTrack || !finishLine || checkHeightPx === 0) {
        console.error("Race elements or checker height not found!");
        setupRaceScreenListeners(); // Intenta re-setup si algo falló
         // Verifica de nuevo después del setup por si acaso
        if (!raceTrack || !finishLine || checkHeightPx === 0) return;
    }

    const meeps = document.querySelectorAll('#race-track .meeple');
    if (meeps.length === 0) {
        clearInterval(raceInterval);
        // Considerar qué hacer si no hay meeples en la pista (ej: error o race ya terminó)
        return;
    }

    const trackHeight = raceTrack.offsetHeight;
    // const meepleHeight = meeps[0].offsetHeight; // No usar offsetHeight en tiempo real por rendimiento, asume un tamaño relativo o fijo.
    // Aunque para el objetivo final de la carrera sigue siendo válido usar offsetHeight del primer meeple
    const meepleHeight = meeps.length > 0 ? meeps[0].offsetHeight : 0; // Asegurarse de que hay meeples antes de acceder a offsetHeight
    const goalProgress = trackHeight - meepleHeight;


    clearInterval(raceInterval);

    raceInterval = setInterval(() => {
        const meepsInRace = document.querySelectorAll('#race-track .meeple');
         // Verificar si aún hay meeples en la pista antes de intentar seleccionarlos
        if (meepsInRace.length === 0) {
            clearInterval(raceInterval);
            return; // No hay meeples, detener intervalo
        }

        // Seleccionar un meeple al azar para avanzar
        const idx = Math.floor(Math.random() * meepsInRace.length);
        const el = meepsInRace[idx];
        const delta = 10; // Cantidad fija que avanza

        let currentProgress = +el.dataset.progress;
        let newProgress = currentProgress + delta;

        // Asegurar que no sobrepase la línea de meta
        const currentTrackHeight = raceTrack ? raceTrack.offsetHeight : 0; // Re-calcular en cada tick si el tamaño puede cambiar, con fallback
        const currentMeepleHeight = el ? el.offsetHeight : 0; // Re-calcular el tamaño del meeple si es necesario, con fallback
        const currentGoalProgress = currentTrackHeight - currentMeepleHeight;


        // Verificar si hubo un avance real y si aún no llegó a la meta
        // También verificar que el elemento (meeple) existe
        if (el && newProgress > currentProgress && currentProgress < currentGoalProgress) {
             // Limitar newProgress para no sobrepasar la meta en el movimiento visual
             const visualProgress = Math.min(newProgress, currentGoalProgress);

             // Actualizar el progreso del meeple primero visualmente
             el.dataset.progress = newProgress; // Guardar el progreso *real* que puede sobrepasar la meta internamente
             el.style.transform = `translateY(-${visualProgress}px)`; // Usar el progreso limitado para la animación

            // Incrementar contador de avances y reproducir beep si es cada 2
            let advances = parseInt(el.dataset.advancesSinceBeep) || 0; // Obtener contador (o 0 si no existe/es inválido)
            advances++; // Incrementar contador
            el.dataset.advancesSinceBeep = advances; // Guardar contador actualizado

            // Reproducir beep solo si el número de avances es par (cada 2 avances)
            if (advances % 2 === 0) {
                 AudioManager.playRandomBeep();
            }
        }

        // Si el meeple alcanza o supera la meta (usando el progreso interno no limitado), detener la carrera
        // También verificar que el elemento (meeple) existe
        if (el && newProgress >= currentGoalProgress) {
             // Asegurarse de que la posición final visual es correcta
             el.style.transform = `translateY(-${currentGoalProgress}px)`; // Detener en la meta
             el.dataset.progress = currentGoalProgress; // Actualizar progreso interno final

            endRace(el.dataset.id); // Llamar a endRace con el ID del ganador
        }


    }, 50); // Intervalo de tiempo para cada "paso" de la carrera
}

// Función endRace (MODIFICADA para añadir fanfarria con retraso, habilitar botón Info, actualizar UI de fin de carrera y blink, y fade-in de botones)
function endRace(winnerId) {
  clearInterval(raceInterval);

  // Retrasar la reproducción de la fanfarria por 200ms (basado en tu última modificación)
  setTimeout(() => {
    AudioManager.playFanfare();
  }, 200);

  // MODIFICADO: Quitar el blink de *todos* los meeples en la pista primero
  document.querySelectorAll('#race-track .meeple').forEach(m => m.classList.remove('blink'));

  // MODIFICADO: Ahora aplicar el blink solo al meeple ganador en la pista
  const winnerMeepleOnTrack = document.querySelector(`#race-track .meeple[data-id="${winnerId}"]`);
  if (winnerMeepleOnTrack) {
      winnerMeepleOnTrack.classList.add('blink');
  }


  // MODIFICADO: Referenciar el meeple en el popup de fin de carrera (si existe)
  // La referencia raceEndMeepleEl ya debería estar configurada por setupRaceScreenListeners
  if (raceEndMeepleEl) {
      // Asegurarse de que tiene las clases base y añadir la clase de color correcta
      // Eliminar todas las clases 'color-*' primero
      colors.forEach(c => raceEndMeepleEl.classList.remove(`color-${c.id}`));
      // Añadir las clases necesarias y la clase de color del ganador (el CSS ya se encarga de la background-image)
       raceEndMeepleEl.classList.add('player-indicator', 'popup-meeple', `color-${winnerId}`);
      // Asegurarse de que el meeple del popup NO tiene la clase blink
      raceEndMeepleEl.classList.remove('blink');
  } else {
       console.error("Elemento del meeple ganador en el popup no encontrado.");
  }


   // MODIFICADO: Actualizar el mensaje de fin de carrera
   if (raceEndMessage) {
       raceEndMessage.textContent = `¡"${colorNames[winnerId].toUpperCase()}" empieza!`; // MODIFICADO: Mensaje "X empieza!"
   } else {
       console.error("Elemento del mensaje de fin de carrera no encontrado.");
   }

   if (btnPlay) btnPlay.classList.add('hidden');
   if (raceEndContainer) {
        raceEndContainer.classList.remove('hidden'); // Show the whole container (popup + buttons)

        // ADDED: Trigger confetti when the end container is shown
        // Verificar si la función confetti está disponible globalmente (cargada por el script src)
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 } // Ajustar origen ligeramente downwards si es necesario
            });
            // Puedes añadir más ráfagas de confeti aquí si lo deseas, ej. múltiples llamadas
            // confetti({ particleCount: 50, spread: 90, origin: { y: 0.7, x: 0.4 } });
            // confetti({ particleCount: 50, spread: 90, origin: { y: 0.7, x: 0.6 } });
        } else {
             console.warn("Confetti function not available. Make sure the script is loaded.");
        }

        // ADDED: Add the class to show the buttons after a delay for confetti
        const raceEndButtonsEl = raceEndContainer.querySelector('.race-end-buttons');
        if (raceEndButtonsEl) {
            // Delay showing buttons until after confetti burst
            setTimeout(() => {
                 raceEndButtonsEl.classList.add('show-buttons');
            }, 2000); // Adjust delay (ms) as needed, e.g., 500-1000ms
        }


    } else {
         console.error("Contenedor de fin de carrera no encontrado.");
    }


   // Habilitar botón Info al finalizar la carrera
   if (btnInfo) {
       btnInfo.disabled = false;
   }


  // lastPlayers ya tiene el orden del ganador primero establecido aquí
  // El orden de los jugadores para el marcador es el ganador primero
  const orderedPlayers = [winnerId, ...lastPlayers.filter(id => id !== winnerId)];
  lastPlayers = orderedPlayers;


  saveGameState(); // Guardar estado con el nuevo orden
}

// Función resetRace (MODIFICADA para habilitar botón Info y limpiar meeple del popup y ocultar botones)
function resetRace() {
  clearInterval(raceInterval);
  const meeples = document.querySelectorAll('#race-track .meeple');
  meeples.forEach(m => {
  m.classList.remove('blink'); // Limpiar blink de los meeples de la pista
  m.style.transition = 'none';
  m.dataset.progress = 0;
  m.dataset.advancesSinceBeep = 0; // Resetear contador de avances al reiniciar
  m.style.transform = 'translateY(0)';
  });

  // MODIFICADO: Limpiar blink y color del meeple del popup
  if (raceEndMeepleEl) {
      raceEndMeepleEl.classList.remove('blink');
       // Eliminar todas las clases 'color-*'
      colors.forEach(c => raceEndMeepleEl.classList.remove(`color-${c.id}`));
       // Asegurarse de que no tiene la clase popup-meeple ni player-indicator si se limpia por completo
       raceEndMeepleEl.classList.remove('popup-meeple', 'player-indicator');
  }
    // Limpiar el mensaje de fin de carrera
    if (raceEndMessage) {
       raceEndMessage.textContent = '';
    }
    // MODIFICADO: Ocultar los botones de fin de carrera al reiniciar
    if (raceEndContainer) {
        raceEndContainer.querySelector('.race-end-buttons').classList.remove('show-buttons');
    }


  // Forzar un reflow para aplicar inmediatamente el cambio de transición=none
  if (raceTrack) raceTrack.offsetHeight;

  // Restaurar la transición
  meeples.forEach(m => {
      m.style.transition = 'transform 0.1s ease';
  });

  if (raceEndContainer) raceEndContainer.classList.add('hidden');
  if (btnPlay) btnPlay.classList.remove('hidden', 'fade-out');

   // Habilitar botón Info al reiniciar la carrera
   if (btnInfo) {
       btnInfo.disabled = false;
   }

    // No limpiar estado. lastPlayers mantiene el orden del ganador.
}

// 7. Pantalla de marcador
// Implementa Standard Competition Ranking
function renderScoreboard() {
  document.querySelectorAll('.app-container > div').forEach(screen => screen.classList.add('hidden'));
  document.getElementById('scoreboard-screen').classList.remove('hidden');

  const list = document.getElementById('scoreboard-list');
  list.innerHTML = '';

  // Obtener solo los IDs de jugadores que realmente están en la partida (están en lastPlayers)
  const playersInGameIds = [...lastPlayers];

  // Ordenar estos jugadores por puntuación descendente
  const playersSortedByScore = playersInGameIds.sort((aId, bId) => {
      const scoreA = scores[aId] || 0;
      const scoreB = scores[bId] || 0;
      return scoreB - scoreA; // Orden descendente
  });

  // Calcular y asignar puestos usando Standard Competition Ranking
  let currentRank = 1;
  let lastScore = null;

  playersSortedByScore.forEach((id, idx) => {
      if (!scores.hasOwnProperty(id)) {
          console.warn(`Jugador ${id} encontrado en lastPlayers pero no en scores. Saltando.`);
          return;
      }

      const currentScore = scores[id];

      // Si es el primer jugador (idx === 0) O la puntuación actual es menor que la anterior (currentScore < lastScore),
      // actualizamos el puesto al índice actual + 1.
      if (idx > 0 && currentScore < lastScore) {
          currentRank = idx + 1;
      } else if (idx === 0) {
         currentRank = 1;
      }
       // If currentScore === lastScore, currentRank remains the same as the previous player's rank

      const row = document.createElement('div');
      row.className = 'scoreboard-row';
      row.dataset.id = id;

      const pos = document.createElement('span');
      pos.className = 'position';
      pos.textContent = currentRank;

      const indicator = document.createElement('div');
      indicator.className = `player-indicator color-${id}`;
      indicator.dataset.id = id;

      const scoreEl = document.createElement('span');
      scoreEl.className = 'score';
      scoreEl.textContent = currentScore;

      const arrow = document.createElement('span');
      arrow.className = `arrow text-${id}`;
      arrow.textContent = '→';

      row.append(pos, indicator, scoreEl, arrow);
      // El listener de clic se maneja ahora por delegación en setupScoreboardListeners

      list.append(row);

      lastScore = currentScore;
  });

    // No guardar estado aquí.
}

// 8. Pantalla de operaciones (sin cambios)
function renderScoreOperation(playerId) {
  if (!scores.hasOwnProperty(playerId)) {
      console.error(`Jugador ${playerId} no encontrado en scores. Volviendo al marcador.`);
      renderScoreboard();
      return;
  }

  currentPlayerId = playerId;
  inputValue = '0';

  document.querySelectorAll('.app-container > div').forEach(screen => screen.classList.add('hidden'));
  document.getElementById('operation-screen').classList.remove('hidden');

  updateInputValueDisplay();
  updateOperationDisplay();

  const opMeeple = document.getElementById('op-meeple');
  opMeeple.className = 'player-indicator op-meeple-display';
  opMeeple.classList.add(`color-${currentPlayerId}`);

  const btnOpBack = document.getElementById('btn-op-back');
  const newBtnOpBack = btnOpBack.cloneNode(true);
  btnOpBack.parentNode.replaceChild(newBtnOpBack, btnOpBack);
  newBtnOpBack.addEventListener('click', () => {
      inputValue = '0';
      renderScoreboard();
  });
}

// Helper para actualizar el display de operaciones principal (score e historial) - Sin cambios
function updateOperationDisplay() {
    const currentScoreEl = document.getElementById('op-current-score');
    const historyEl = document.getElementById('op-history');

    currentScoreEl.textContent = scores[currentPlayerId] !== undefined ? scores[currentPlayerId] : 0;

    historyEl.innerHTML = '';
    const history = playerOperationHistory[currentPlayerId] || [];
    const recentHistory = history.slice(-3);

     for (let i = recentHistory.length - 1; i >= 0; i--) {
         const op = recentHistory[i];
         const opSpan = document.createElement('span');

         const formattedValue = (op.value === 0) ? '0' : `${op.op}${op.value}`;
         opSpan.textContent = formattedValue;

         if (op.op === '+') {
             opSpan.classList.add('history-add');
         } else if (op.op === '-') {
             opSpan.classList.add('history-subtract');
         }

         historyEl.appendChild(opSpan);
     }
}

// Helper para actualizar SOLO el display del campo de entrada central - Sin cambios
function updateInputValueDisplay() {
    document.getElementById('op-input-value').textContent = inputValue;
}


// 9. Configuración de listeners para numpad y botones de operación (solo una vez)
function setupOperationScreenListeners() {
    const numpadButtons = document.querySelectorAll('.numpad-grid-layout .num-btn:not(.placeholder-btn)');
    const btnAdd = document.getElementById('btn-add-apply');
    const btnSubtract = document.getElementById('btn-subtract-apply');
    const toggleAutoReturn = document.getElementById('toggle-auto-return');

    numpadButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const value = btn.dataset.value;

            if (value === 'del') {
                if (inputValue.length > 1 && inputValue !== '0') {
                    inputValue = inputValue.slice(0, -1);
                } else {
                    inputValue = '0';
                }
            } else {
                 if (inputValue === '0') {
                     inputValue = value;
                 } else {
                     let newValueStr = inputValue + value;
                     if (newValueStr.length <= 4) {
                         const numericValue = parseInt(newValueStr, 10);
                         if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 9999) { // Aumentado a 9999
                             inputValue = newValueStr;
                         } else if (!isNaN(numericValue) && numericValue > 9999) { // Controlar máximo 4 dígitos
                             console.warn("Valor excede el máximo (9999)");
                         }
                     } else {
                         console.warn("Número excede 4 dígitos");
                     }
                 }
            }
            updateInputValueDisplay();
        });
    });

    function applyOperation(operation) {
        const valueToApply = parseInt(inputValue, 10);

        // Check for invalid player or non-numeric/negative value input
        // Permitir valueToApply === 0 ahora, pero no se aplica la operación
        if (currentPlayerId === null || isNaN(valueToApply) || valueToApply < 0) {
             console.warn("Intento de operación inválida (jugador o valor).");
             // In these error cases, just reset input and stay on screen.
             inputValue = '0';
             updateInputValueDisplay();
             return;
        }

        // Only apply the operation if the value is greater than 0
        if (valueToApply > 0) {
             playerOperationHistory[currentPlayerId].push({
                 op: operation === 'add' ? '+' : '-',
                 value: valueToApply
             });
             // Mantener solo las últimas 3 entradas
             if (playerOperationHistory[currentPlayerId].length > 3) {
                 playerOperationHistory[currentPlayerId].shift(); // Eliminar la más antigua
             }

             if (operation === 'add') {
                 scores[currentPlayerId] += valueToApply;
                 AudioManager.playAddSound(); // Play sound for addition
             } else if (operation === 'subtract') {
                 scores[currentPlayerId] -= valueToApply;
                 AudioManager.playSubtractSound(); // Play sound for subtraction
             }

             saveGameState(); // Guardar después de la operación
        }
        // Si valueToApply es 0, no se aplica la operación, no se actualiza historial/scores/estado.
        // El código continúa aquí para resetear el input y actualizar los displays.

        // Siempre resetear el valor de entrada y su display
        inputValue = '0';
        updateInputValueDisplay();

        // Siempre actualizar el display principal de operación para mostrar el score actual/historial
        // (se actualizará si value > 0, y refrescará la UI si value = 0).
        updateOperationDisplay();


        // Si auto-return está marcado Y se aplicó un valor > 0, volver al marcador
        // MODIFICADO: Solo volver si el valor aplicado era > 0
        if (valueToApply > 0 && toggleAutoReturn.checked) {
             setTimeout(() => {
                 renderScoreboard(); // Volver al marcador (ordenado por score)
             }, 200); // Usando el delay ajustado
        }
    }

    btnAdd.addEventListener('click', () => {
        applyOperation('add');
    });

    btnSubtract.addEventListener('click', () => {
        applyOperation('subtract');
    });
}

// Configuración de listeners para la pantalla de marcador
// Listener para el botón "Terminar partida" y click en filas (usando delegación)
function setupScoreboardListeners() {
    const scoreboardScreen = document.getElementById('scoreboard-screen');
    if (scoreboardScreen) {
        // Un solo listener para manejar clics dentro de la pantalla del marcador
        scoreboardScreen.addEventListener('click', (event) => {
            // 1. Verificar si el target es el botón "Terminar partida" o un hijo suyo
            // Usamos closest para manejar clics en el texto dentro del botón
            const endGameButton = event.target.closest('#btn-end-game');
            if (endGameButton) {
                handleEndGame();
                return; // Detener el procesamiento si el botón fue clickeado
            }

            // 2. Verificar si el target es una fila del marcador o uno de sus hijos
            const row = event.target.closest('.scoreboard-row');
            if (row) {
                 // Si una fila (o algo dentro de ella) fue clickeado, detener la propagación
                 event.stopPropagation(); // <-- Añadimos esto aquí

                 const playerId = row.dataset.id;
                 if (playerId) {
                     // Navegar a la pantalla de operación para este jugador
                     renderScoreOperation(playerId);
                 }
                 return; // Detener el procesamiento si una fila fue clickeada
            }
            // Clics en otras áreas (título, footer, espacio vacío) no hacen nada.
        });
    }
}

// Función para manejar la lógica de "Terminar partida"
function handleEndGame() {
    // Reactivamos la confirmación como medida de seguridad
    if (confirm("¿Estás seguro de que quieres terminar la partida y borrar los datos?")) {
        clearGameState(); // Borrar los datos del juego (scores, history, playersOrder, selected)
        renderPlayerSelection(); // Volver a la pantalla de selección (iniciará una nueva partida)
    }
}


// Fin del script.