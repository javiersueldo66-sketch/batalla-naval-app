# Batalla Naval

Juego de Batalla Naval — grilla 12×12, modo un jugador vs IA (listo) y
multijugador online por sala con código (próximo paso, vía Supabase
Realtime). PWA instalable.

## Flota
- 1 × Portaaviones (6 casilleros)
- 2 × Acorazado (5)
- 3 × Crucero (4)
- 4 × Destructor (2)
- 5 × Submarino (1)

## Estructura
```
index.html            → único punto de entrada, 3 pantallas (menú / colocación / batalla)
css/styles.css         → tema oscuro "campo de batalla" (naranja/azul)
js/config.js            → grilla y flota (fuente única de verdad)
js/models/Ship.js       → modelo de barco
js/models/Board.js      → modelo de tablero (colocar, atacar, hundir)
js/ai/random-placement.js → colocación aleatoria de flota (la usan IA y botón "Azar")
js/ai/AIPlayer.js       → IA con estrategia caza/objetivo
js/game/LocalGame.js    → orquesta una partida local (jugador vs IA)
js/ui/board-view.js     → renderiza tableros en el DOM
js/main.js              → arma todo: navegación, colocación, batalla, PWA
manifest.json, sw.js, icons/ → PWA instalable + funcionamiento offline
```

## Probar en local
Los módulos JS (`type="module"`) necesitan servirse por http, no funcionan
abriendo el archivo directo (`file://`). Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Y abrir `http://localhost:8000` en el navegador.

## Estado actual
- [x] Estructura del proyecto
- [x] Tablero 12×12 + colocación de flota (manual con preview, o al azar)
- [x] Modo un jugador vs IA (con IA caza/objetivo), grilla completa jugable
- [x] PWA (manifest + service worker, ícono instalable)
- [ ] Multijugador online (Supabase Realtime, salas con código)
- [ ] Deploy en Netlify

## Próximos pasos
1. Conectar este repo a GitHub (`batalla-naval-app`).
2. Deploy en Netlify (conectado al repo).
3. Multijugador online con Supabase Realtime: salas con código de 6
   caracteres, sincronización de tableros y turnos.
