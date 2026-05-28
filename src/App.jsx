export default function BBRacingMVP() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 overflow-hidden">
      <div className="w-full max-w-7xl rounded-3xl border border-white/10 bg-zinc-950 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-widest uppercase bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              BB Racing MVP
            </h1>
            <p className="text-zinc-400 mt-2">
              Modern neon highway racing game with nitro, drifting, AI traffic and real supercar stats.
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 font-bold transition"
            >
              Restart Game
            </button>
          </div>
        </div>

        <ModernRacingGame />
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'

function ModernRacingGame() {
  const canvasRef = useRef(null)

  const [score, setScore] = useState(0)
  const [coins, setCoins] = useState(0)
  const [speed, setSpeed] = useState(120)
  const [nitro, setNitro] = useState(100)
  const [selectedCar, setSelectedCar] = useState(0)

  const cars = [
    {
      name: 'Lamborghini Huracan',
      color: '#ff4444',
      maxSpeed: 340,
      acceleration: 0.22,
      handling: 0.92,
    },
    {
      name: 'Nissan GTR R35',
      color: '#3b82f6',
      maxSpeed: 320,
      acceleration: 0.20,
      handling: 0.95,
    },
    {
      name: 'Bugatti Chiron',
      color: '#8b5cf6',
      maxSpeed: 420,
      acceleration: 0.28,
      handling: 0.88,
    },
  ]

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    canvas.width = 430
    canvas.height = 760

    const road = {
      x: 65,
      width: 300,
      laneCount: 3,
    }

    const laneWidth = road.width / road.laneCount

    const player = {
      width: 60,
      height: 110,
      x: canvas.width / 2 - 30,
      y: canvas.height - 160,
      speed: 8,
      nitro: 100,
    }

    let traffic = []
    let particles = []
    let laneOffset = 0
    let animation
    let gameOver = false

    const keys = {
      ArrowLeft: false,
      ArrowRight: false,
      ArrowUp: false,
      ArrowDown: false,
      ShiftLeft: false,
    }

    const createTraffic = () => {
      const lane = Math.floor(Math.random() * 3)

      traffic.push({
        x: road.x + lane * laneWidth + laneWidth / 2 - 28,
        y: -120,
        width: 56,
        height: 110,
        speed: 6 + Math.random() * 4,
        color: ['#38bdf8', '#fb7185', '#22c55e', '#f59e0b'][Math.floor(Math.random() * 4)],
      })
    }

    const createNitroParticles = () => {
      for (let i = 0; i < 4; i++) {
        particles.push({
          x: player.x + player.width / 2,
          y: player.y + player.height,
          radius: Math.random() * 6,
          alpha: 1,
          speed: 2 + Math.random() * 3,
        })
      }
    }

    const drawBackground = () => {
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#020617')
      gradient.addColorStop(1, '#0f172a')

      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.07)'
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
      }
    }

    const drawRoad = () => {
      ctx.fillStyle = '#111827'
      ctx.fillRect(road.x, 0, road.width, canvas.height)

      ctx.fillStyle = '#1e293b'
      ctx.fillRect(road.x - 12, 0, 12, canvas.height)
      ctx.fillRect(road.x + road.width, 0, 12, canvas.height)

      laneOffset += player.speed

      ctx.strokeStyle = 'white'
      ctx.lineWidth = 5
      ctx.setLineDash([30, 25])

      for (let i = 1; i < road.laneCount; i++) {
        const laneX = road.x + laneWidth * i

        ctx.beginPath()
        ctx.moveTo(laneX, -canvas.height + (laneOffset % canvas.height))
        ctx.lineTo(laneX, canvas.height * 2)
        ctx.stroke()
      }

      ctx.setLineDash([])
    }

    const roundRect = (x, y, width, height, radius) => {
      if (ctx.roundRect) {
        ctx.roundRect(x, y, width, height, radius)
        return
      }
      const r = Math.min(radius, width / 2, height / 2)
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.lineTo(x + width - r, y)
      ctx.quadraticCurveTo(x + width, y, x + width, y + r)
      ctx.lineTo(x + width, y + height - r)
      ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
      ctx.lineTo(x + r, y + height)
      ctx.quadraticCurveTo(x, y + height, x, y + height - r)
      ctx.lineTo(x, y + r)
      ctx.quadraticCurveTo(x, y, x + r, y)
      ctx.closePath()
    }

    const drawCar = (x, y, color, glow = false) => {
      if (glow) {
        ctx.shadowColor = color
        ctx.shadowBlur = 30
      }

      ctx.fillStyle = color
      roundRect(x, y, 60, 110, 18)
      ctx.fill()

      ctx.fillStyle = '#dbeafe'
      ctx.fillRect(x + 10, y + 12, 40, 24)

      ctx.fillStyle = '#111827'
      ctx.fillRect(x + 6, y + 20, 8, 26)
      ctx.fillRect(x + 46, y + 20, 8, 26)
      ctx.fillRect(x + 6, y + 70, 8, 26)
      ctx.fillRect(x + 46, y + 70, 8, 26)

      ctx.shadowBlur = 0
    }

    const drawTraffic = () => {
      traffic.forEach((car) => {
        drawCar(car.x, car.y, car.color)
      })
    }

    const drawParticles = () => {
      particles.forEach((particle, index) => {
        ctx.fillStyle = `rgba(59,130,246,${particle.alpha})`

        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        ctx.fill()

        particle.y += particle.speed
        particle.alpha -= 0.03

        if (particle.alpha <= 0) {
          particles.splice(index, 1)
        }
      })
    }

    const update = () => {
      if (gameOver) return

      const currentCar = cars[selectedCar]

      if (keys.ArrowLeft) {
        player.x -= 7 * currentCar.handling
      }

      if (keys.ArrowRight) {
        player.x += 7 * currentCar.handling
      }

      if (keys.ArrowUp) {
        player.speed += currentCar.acceleration
      }

      if (keys.ArrowDown) {
        player.speed -= 0.35
      }

      if (keys.ShiftLeft && player.nitro > 0) {
        player.speed += 0.7
        player.nitro -= 0.5
        createNitroParticles()
      } else {
        player.nitro += 0.05
      }

      player.nitro = Math.max(0, Math.min(100, player.nitro))

      player.speed = Math.max(6, Math.min(currentCar.maxSpeed / 22, player.speed))

      setNitro(Math.floor(player.nitro))
      setSpeed(Math.floor(player.speed * 20))

      if (player.x < road.x + 10) player.x = road.x + 10
      if (player.x > road.x + road.width - player.width - 10) {
        player.x = road.x + road.width - player.width - 10
      }

      traffic.forEach((car, index) => {
        car.y += player.speed + car.speed

        if (
          player.x < car.x + car.width &&
          player.x + player.width > car.x &&
          player.y < car.y + car.height &&
          player.y + player.height > car.y
        ) {
          gameOver = true

          setTimeout(() => {
            alert(`Race Over! Final Score: ${score}`)
          }, 100)
        }

        if (car.y > canvas.height + 100) {
          traffic.splice(index, 1)

          setScore((prev) => prev + 100)
          setCoins((prev) => prev + 5)
        }
      })
    }

    let spawnTimer = 0

    const drawGameOver = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 32px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 10)
      ctx.font = '16px sans-serif'
      ctx.fillText('Refresh to restart', canvas.width / 2, canvas.height / 2 + 26)
    }

    const gameLoop = () => {
      drawBackground()
      drawRoad()
      update()

      spawnTimer++

      if (spawnTimer > 50) {
        createTraffic()
        spawnTimer = 0
      }

      drawTraffic()
      drawParticles()

      drawCar(player.x, player.y, cars[selectedCar].color, true)

      ctx.fillStyle = 'white'
      ctx.font = 'bold 22px sans-serif'
      ctx.fillText(`${Math.floor(player.speed * 20)} KM/H`, 20, 40)

      if (!gameOver) {
        animation = requestAnimationFrame(gameLoop)
      } else {
        drawGameOver()
      }
    }

    const keyDown = (e) => {
      if (e.code in keys) {
        keys[e.code] = true
      }
    }

    const keyUp = (e) => {
      if (e.code in keys) {
        keys[e.code] = false
      }
    }

    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)

    gameLoop()

    return () => {
      cancelAnimationFrame(animation)
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
    }
  }, [selectedCar])

  return (
    <div className="grid lg:grid-cols-[340px_1fr] gap-6 p-6">
      <div className="space-y-5">
        <div className="rounded-3xl bg-zinc-900 border border-white/10 p-5">
          <h2 className="text-xl font-bold mb-4">Race Stats</h2>

          <div className="space-y-4">
            <Stat label="Speed" value={`${speed} KM/H`} />
            <Stat label="Nitro" value={`${nitro}%`} />
            <Stat label="Score" value={score} />
            <Stat label="Coins" value={coins} />
          </div>
        </div>

        <div className="rounded-3xl bg-zinc-900 border border-white/10 p-5">
          <h2 className="text-xl font-bold mb-4">Garage</h2>

          <div className="space-y-3">
            {cars.map((car, index) => (
              <button
                key={car.name}
                onClick={() => setSelectedCar(index)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selectedCar === index
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-white/10 bg-zinc-950 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">{car.name}</h3>
                    <p className="text-sm text-zinc-400 mt-1">
                      Top Speed: {car.maxSpeed} KM/H
                    </p>
                  </div>

                  <div
                    className="w-5 h-5 rounded-full"
                    style={{ background: car.color }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-zinc-900 border border-white/10 p-5 text-sm text-zinc-400 leading-7">
          <p>
            Controls:
          </p>

          <ul className="mt-3 space-y-2">
            <li>⬅️ ➡️ — Steer</li>
            <li>⬆️ — Accelerate</li>
            <li>⬇️ — Brake</li>
            <li>SHIFT — Nitro Boost</li>
          </ul>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="relative rounded-[40px] overflow-hidden border border-cyan-500/20 shadow-[0_0_80px_rgba(59,130,246,0.25)]">
          <canvas
            ref={canvasRef}
            className="w-[430px] max-w-full bg-black"
          />

          <div className="absolute top-4 right-4 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/10 px-4 py-3 text-right">
            <div className="text-xs uppercase tracking-widest text-zinc-400">
              Current Car
            </div>

            <div className="font-bold text-lg mt-1">
              {cars[selectedCar].name}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-zinc-950 border border-white/10 p-4 flex items-center justify-between">
      <span className="text-zinc-400">{label}</span>
      <span className="font-black text-lg">{value}</span>
    </div>
  )
}
