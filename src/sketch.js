import p5 from 'p5'

new p5((p) =>
{
    let particulas = []
    let explosionFinalCreada = false

    p.setup = () =>
    {
        const canvas = p.createCanvas(window.innerWidth, window.innerHeight)
        canvas.parent('canvas-container')
    }

    p.windowResized = () =>
    {
        p.resizeCanvas(window.innerWidth, window.innerHeight)
    }

    p.draw = () =>
    {
        const state = window.kraftBeatState || {
            estadoActual: "config",
            tiempoEstado: 0,
            duracionEstado: 0,
            pausado: false
        }

        p.clear()

        dibujarPlasma(state)
        actualizarParticulas()

        if (state.estadoActual === "final" && !explosionFinalCreada)
        {
            crearExplosion(p.width / 2, p.height / 2)
            explosionFinalCreada = true
        }

        if (state.estadoActual !== "final")
        {
            explosionFinalCreada = false
        }

        if (state.pausado)
        {
            dibujarPausa()
        }
    }

    function dibujarPlasma(state)
    {
        const x = p.width / 2
        const y = p.height / 2

        let intensidad = 0.45

        if (state.estadoActual === "subida") intensidad = 1.15
        if (state.estadoActual === "bajada") intensidad = 0.7
        if (state.estadoActual === "rest") intensidad = 0.3
        if (state.estadoActual === "listo") intensidad = 0.65
        if (state.estadoActual === "final") intensidad = 1.25

        const t = p.millis() / 1000
        const latido = Math.pow(Math.sin(p.TWO_PI * t) * 0.5 + 0.5, 3)
        const ruido = p.noise(t * 1.7)

        const radioBase = 36 + latido * 12 * intensidad + ruido * 8

        dibujarGlow(x, y, radioBase, intensidad, latido)
        dibujarCoronaElectrica(x, y, radioBase, intensidad, t)
        dibujarRayos(x, y, radioBase, intensidad, state.estadoActual)
        dibujarNucleo(x, y, radioBase, intensidad, latido)

        if (state.estadoActual === "subida")
        {
            for (let i = 0; i < 5; i++)
            {
                crearParticula(x, y, intensidad, true)
            }
        }
        else if (state.estadoActual === "bajada")
        {
            if (p.frameCount % 2 === 0)
            {
                crearParticula(x, y, intensidad * 0.55, false)
            }
        }
        else if (state.estadoActual === "listo")
        {
            if (p.frameCount % 3 === 0)
            {
                crearParticula(x, y, intensidad * 0.8, true)
            }
        }
        else if (state.estadoActual === "rest")
        {
            if (p.frameCount % 6 === 0)
            {
                crearParticula(x, y, intensidad * 0.35, false)
            }
        }
    }

    function dibujarGlow(x, y, radio, intensidad, latido)
    {
        p.noStroke()

        for (let i = 8; i >= 1; i--)
        {
            const tam = radio * i * 0.9 + latido * 20
            const alpha = (10 + intensidad * 14) / i

            p.fill(0, 190, 255, alpha)
            p.ellipse(x, y, tam, tam)
        }

        for (let i = 5; i >= 1; i--)
        {
            const tam = radio * i * 0.65
            const alpha = (20 + intensidad * 25) / i

            p.fill(0, 240, 255, alpha)
            p.ellipse(x, y, tam, tam)
        }
    }

    function dibujarCoronaElectrica(x, y, radio, intensidad, t)
    {
        p.noFill()

        const puntos = 96
        const capas = 3

        for (let c = 0; c < capas; c++)
        {
            p.beginShape()

            const alpha = 40 + intensidad * 35 - c * 12
            p.stroke(0, 235, 255, alpha)
            p.strokeWeight(1.2 + intensidad * 0.6)

            for (let i = 0; i <= puntos; i++)
            {
                const ang = p.map(i, 0, puntos, 0, p.TWO_PI)

                const n =
                    p.noise(
                        Math.cos(ang) * 1.4 + 10,
                        Math.sin(ang) * 1.4 + 10,
                        t * (0.8 + c * 0.2)
                    )

                const deformacion = p.map(n, 0, 1, -18, 22) * intensidad
                const r = radio * (1.5 + c * 0.28) + deformacion

                const px = x + Math.cos(ang) * r
                const py = y + Math.sin(ang) * r

                p.vertex(px, py)
            }

            p.endShape()
        }
    }

    function dibujarRayos(x, y, radio, intensidad, estado)
    {
        const cantidad = 4 + Math.floor(intensidad * 4)

        for (let i = 0; i < cantidad; i++)
        {
            if (estado === "rest" && i % 2 === 0) continue

            const ang =
                p.map(i, 0, cantidad, 0, p.TWO_PI) +
                p.noise(i, p.frameCount * 0.03) * 1.2

            const largo = p.random(18, 42) * intensidad
            const inicio = radio * p.random(0.45, 0.9)
            const fin = radio + largo

            const x1 = x + Math.cos(ang) * inicio
            const y1 = y + Math.sin(ang) * inicio
            const x2 = x + Math.cos(ang) * fin
            const y2 = y + Math.sin(ang) * fin

            rayoQuebrado(x1, y1, x2, y2, intensidad)
        }
    }

    function rayoQuebrado(x1, y1, x2, y2, intensidad)
    {
        const segmentos = 7
        const desviacion = 6 * intensidad

        p.noFill()

        p.stroke(150, 245, 255, 80 + intensidad * 80)
        p.strokeWeight(2.2)
        dibujarLineaRayo(x1, y1, x2, y2, segmentos, desviacion * 0.7)

        p.stroke(220, 255, 255, 150 + intensidad * 80)
        p.strokeWeight(0.9)
        dibujarLineaRayo(x1, y1, x2, y2, segmentos, desviacion)
    }

    function dibujarLineaRayo(x1, y1, x2, y2, segmentos, desviacion)
    {
        p.beginShape()

        for (let i = 0; i <= segmentos; i++)
        {
            const t = i / segmentos

            let px = p.lerp(x1, x2, t)
            let py = p.lerp(y1, y2, t)

            if (i !== 0 && i !== segmentos)
            {
                px += p.random(-desviacion, desviacion)
                py += p.random(-desviacion, desviacion)
            }

            p.vertex(px, py)
        }

        p.endShape()
    }

    function dibujarNucleo(x, y, radio, intensidad, latido)
    {
        p.noStroke()

        p.fill(0, 210, 255, 70)
        p.ellipse(x, y, radio * 1.9, radio * 1.9)

        p.fill(60, 230, 255, 120)
        p.ellipse(
            x,
            y,
            radio * 1.35 + latido * 10,
            radio * 1.35 + latido * 10
        )

        p.fill(160, 245, 255, 190)
        p.ellipse(
            x,
            y,
            radio * 0.95 + latido * 8,
            radio * 0.95 + latido * 8
        )

        p.fill(255, 255, 255, 255)
        p.ellipse(
            x,
            y,
            radio * 0.56 + intensidad * 5,
            radio * 0.56 + intensidad * 5
        )

        p.fill(255, 255, 255, 150)
        p.ellipse(x - radio * 0.13, y - radio * 0.13, radio * 0.18, radio * 0.18)
    }

    function crearParticula(x, y, intensidad, explosiva)
    {
        const ang = p.random(p.TWO_PI)
        const vel = p.random(explosiva ? 1.8 : 0.5, explosiva ? 4.8 : 2.0) * intensidad
        const dist = p.random(10, 34)

        particulas.push({
            x: x + Math.cos(ang) * dist,
            y: y + Math.sin(ang) * dist,
            vx: Math.cos(ang) * vel + p.random(-0.4, 0.4),
            vy: Math.sin(ang) * vel + p.random(-0.4, 0.4),
            vida: p.random(120, 240),
            tam: p.random(2, 5),
            azul: p.random() > 0.35
        })

        if (particulas.length > 180)
        {
            particulas.splice(0, particulas.length - 180)
        }
    }

    function actualizarParticulas()
    {
        p.noStroke()

        for (let i = particulas.length - 1; i >= 0; i--)
        {
            const part = particulas[i]

            part.x += part.vx
            part.y += part.vy
            part.vx *= 0.98
            part.vy *= 0.98
            part.vida -= 5

            if (part.azul)
            {
                p.fill(110, 235, 255, part.vida)
            }
            else
            {
                p.fill(255, 220, 90, part.vida)
            }

            p.ellipse(part.x, part.y, part.tam, part.tam)

            if (part.vida <= 0)
            {
                particulas.splice(i, 1)
            }
        }
    }

    function crearExplosion(x, y)
    {
        for (let i = 0; i < 90; i++)
        {
            crearParticula(x, y, 1.8, true)
        }
    }

    function dibujarPausa()
    {
        p.noStroke()
        p.fill(0, 190)
        p.rect(0, 0, p.width, p.height)

        p.fill(255)
        p.textAlign(p.CENTER, p.CENTER)
        p.textSize(34)
        p.text("PAUSA", p.width / 2, p.height / 2)
    }
})