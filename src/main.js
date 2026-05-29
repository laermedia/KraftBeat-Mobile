import './style.css'
import './sketch'
import { Haptics } from '@capacitor/haptics'
import { App } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'

StatusBar.setBackgroundColor({ color: '#020712' })
StatusBar.setStyle({ style: Style.Dark })

const ESTADOS =
{
    CONFIG: "config",
    LISTO: "listo",
    SUBIDA: "subida",
    BAJADA: "bajada",
    REST: "rest",
    FINAL: "final"
}

let estadoActual = ESTADOS.CONFIG

let seriesTotales = 3
let repsTotales = 8
let descansoTotal = 60

let serieActual = 1
let repActual = 1

let tiempoEstado = 0
let duracionEstado = 0

document.querySelector('#app').innerHTML = `
    <main>
        <h1>KraftBeat Mobile</h1>

        <div class="contenido">
            <section class="config-panel" id="configPanel">
                <div class="field">
                    <label for="seriesInput">Series</label>
                    <input id="seriesInput" type="number" value="3">
                </div>

                <div class="field">
                    <label for="repsInput">Repeticiones</label>
                    <input id="repsInput" type="number" value="8">
                </div>

                <div class="field">
                    <label for="restInput">Descanso (s)</label>
                    <input id="restInput" type="number" value="60">
                </div>

                <button id="startBtn" type="button">Empezar</button>
            </section>

            <section class="training-panel hidden" id="trainingPanel">
                <div id="canvas-container"></div>

                <div class="training-info">
                    <p id="stateText">LISTO</p>
                    <p id="seriesText">Serie 1 / 3</p>
                    <p id="repsText">Rep 1 / 8</p>
                </div>

                <div class="actions">
                    <button id="pauseBtn" type="button">Pausar</button>
                    <button id="cancelBtn" type="button">Cancelar</button>
                </div>
            </section>

            <section class="final-panel hidden" id="finalPanel">
                <h2>Ejercicio terminado</h2>
                <button id="restartBtn" type="button">Nuevo ejercicio</button>
            </section>            
        </div>
    </main>
`

const configPanel = document.getElementById("configPanel")
const trainingPanel = document.getElementById("trainingPanel")
const finalPanel = document.getElementById("finalPanel")

const seriesInput = document.getElementById("seriesInput")
const repsInput = document.getElementById("repsInput")
const restInput = document.getElementById("restInput")

const startBtn = document.getElementById("startBtn")
const pauseBtn = document.getElementById("pauseBtn")
const cancelBtn = document.getElementById("cancelBtn")
const restartBtn = document.getElementById("restartBtn")

const stateText = document.getElementById("stateText")
const seriesText = document.getElementById("seriesText")
const repsText = document.getElementById("repsText")

let pausado = false
let intervalo = null
let vibracionLoop = null

startBtn.addEventListener("click", iniciarEntrenamiento)
pauseBtn.addEventListener("click", pausarEntrenamiento)
cancelBtn.addEventListener("click", volverAlInicio)
restartBtn.addEventListener("click", volverAlInicio)

function iniciarEntrenamiento()
{
    detenerVibracionSubida()

    seriesTotales = parseInt(seriesInput.value) || 3
    repsTotales = parseInt(repsInput.value) || 8
    descansoTotal = parseInt(restInput.value) || 60

    serieActual = 1
    repActual = 1
    pausado = false

    pauseBtn.textContent = "Pausar"

    configPanel.classList.add("hidden")
    finalPanel.classList.add("hidden")
    trainingPanel.classList.remove("hidden")

    cambiarEstado(ESTADOS.LISTO, 10)
    iniciarTemporizador()
    guardarDatos()
}

function iniciarTemporizador()
{
    if (intervalo) clearInterval(intervalo)

    intervalo = setInterval(() =>
    {
        if (pausado) return

        if (estadoActual === ESTADOS.CONFIG || estadoActual === ESTADOS.FINAL) return

        tiempoEstado--

        if (tiempoEstado <= 0)
        {
            avanzarEstado()
        }

        actualizarUI()
        guardarDatos()
    }, 1000)
}

function cambiarEstado(nuevoEstado, duracion)
{
    detenerVibracionSubida()

    estadoActual = nuevoEstado
    duracionEstado = duracion
    tiempoEstado = duracion

    if (estadoActual === ESTADOS.SUBIDA)
    {
        iniciarVibracionSubida()
    }

    actualizarUI()
    guardarDatos()
}

function avanzarEstado()
{
    if (estadoActual === ESTADOS.LISTO)
    {
        cambiarEstado(ESTADOS.SUBIDA, 3)
        return
    }

    if (estadoActual === ESTADOS.SUBIDA)
    {
        cambiarEstado(ESTADOS.BAJADA, 6)
        return
    }

    if (estadoActual === ESTADOS.BAJADA)
    {
        if (repActual < repsTotales)
        {
            repActual++
            cambiarEstado(ESTADOS.SUBIDA, 3)
        }
        else
        {
            if (serieActual < seriesTotales)
            {
                cambiarEstado(ESTADOS.REST, descansoTotal)
            }
            else
            {
                finalizarEntrenamiento()
            }
        }

        return
    }

    if (estadoActual === ESTADOS.REST)
    {
        serieActual++
        repActual = 1
        cambiarEstado(ESTADOS.SUBIDA, 3)
    }
}

function finalizarEntrenamiento()
{
    detenerVibracionSubida()

    estadoActual = ESTADOS.FINAL

    if (intervalo) clearInterval(intervalo)

    trainingPanel.classList.add("hidden")
    finalPanel.classList.remove("hidden")

    vibracionFinal()
    guardarDatos()
}

function pausarEntrenamiento()
{
    pausado = !pausado
    pauseBtn.textContent = pausado ? "Reanudar" : "Pausar"

    if (pausado)
    {
        detenerVibracionSubida()
    }
    else if (estadoActual === ESTADOS.SUBIDA)
    {
        iniciarVibracionSubida()
    }

    guardarDatos()
}

function volverAlInicio()
{
    if (intervalo) clearInterval(intervalo)

    detenerVibracionSubida()

    estadoActual = ESTADOS.CONFIG
    pausado = false

    serieActual = 1
    repActual = 1
    tiempoEstado = 0
    duracionEstado = 0

    pauseBtn.textContent = "Pausar"

    configPanel.classList.remove("hidden")
    trainingPanel.classList.add("hidden")
    finalPanel.classList.add("hidden")

    localStorage.removeItem("kraftBeatMobileData")
    actualizarUI()
}

function actualizarUI()
{
    if (estadoActual === ESTADOS.LISTO)
    {
        stateText.textContent = "LISTO"
    }
    else if (estadoActual === ESTADOS.SUBIDA)
    {
        stateText.textContent = "ARRIBA"
    }
    else if (estadoActual === ESTADOS.BAJADA)
    {
        stateText.textContent = "ABAJO"
    }
    else if (estadoActual === ESTADOS.REST)
    {
        stateText.textContent = "REST"
    }

    seriesText.textContent = `Serie ${serieActual} / ${seriesTotales}`
    repsText.textContent = `Rep ${repActual} / ${repsTotales}`

    window.kraftBeatState = {
        estadoActual,
        serieActual,
        repActual,
        seriesTotales,
        repsTotales,
        tiempoEstado,
        duracionEstado,
        pausado
    }
}

function guardarDatos()
{
    localStorage.setItem("kraftBeatMobileData", JSON.stringify({
        estadoActual,
        pausado,
        seriesTotales,
        repsTotales,
        descansoTotal,
        serieActual,
        repActual,
        tiempoEstado,
        duracionEstado
    }))
}

function cargarDatos()
{
    const guardado = localStorage.getItem("kraftBeatMobileData")

    if (!guardado) return

    const data = JSON.parse(guardado)

    estadoActual = data.estadoActual ?? ESTADOS.CONFIG
    pausado = data.pausado ?? false
    seriesTotales = data.seriesTotales ?? 3
    repsTotales = data.repsTotales ?? 8
    descansoTotal = data.descansoTotal ?? 60
    serieActual = data.serieActual ?? 1
    repActual = data.repActual ?? 1
    tiempoEstado = data.tiempoEstado ?? 0
    duracionEstado = data.duracionEstado ?? 0

    seriesInput.value = seriesTotales
    repsInput.value = repsTotales
    restInput.value = descansoTotal

    if (estadoActual === ESTADOS.CONFIG)
    {
        configPanel.classList.remove("hidden")
        trainingPanel.classList.add("hidden")
        finalPanel.classList.add("hidden")
    }
    else if (estadoActual === ESTADOS.FINAL)
    {
        configPanel.classList.add("hidden")
        trainingPanel.classList.add("hidden")
        finalPanel.classList.remove("hidden")
    }
    else
    {
        configPanel.classList.add("hidden")
        trainingPanel.classList.remove("hidden")
        finalPanel.classList.add("hidden")

        if (estadoActual === ESTADOS.SUBIDA && !pausado)
        {
            iniciarVibracionSubida()
        }

        iniciarTemporizador()
    }

    pauseBtn.textContent = pausado ? "Reanudar" : "Pausar"
    actualizarUI()
}

function iniciarVibracionSubida()
{
    detenerVibracionSubida()

    Haptics.vibrate({ duration: 180 })

    vibracionLoop = setInterval(() =>
    {
        Haptics.vibrate({ duration: 180 })
    }, 230)
}

function detenerVibracionSubida()
{
    if (vibracionLoop)
    {
        clearInterval(vibracionLoop)
        vibracionLoop = null
    }

    if ("vibrate" in navigator)
    {
        navigator.vibrate(0)
    }
}

function vibracionFinal()
{
    detenerVibracionSubida()

    Haptics.vibrate({ duration: 250 })

    setTimeout(() =>
    {
        Haptics.vibrate({ duration: 250 })
    }, 350)

    setTimeout(() =>
    {
        Haptics.vibrate({ duration: 400 })
    }, 700)
}

App.addListener("appStateChange", ({ isActive }) =>
{
    if (isActive)
    {
        if (estadoActual === ESTADOS.SUBIDA && !pausado)
        {
            iniciarVibracionSubida()
        }
    }
    else
    {
        detenerVibracionSubida()
    }
})

cargarDatos()