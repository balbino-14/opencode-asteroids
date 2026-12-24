# Asteroids

Clon del clásico arcade **Asteroids** implementado en canvas HTML5 puro, sin dependencias ni bundler.

## Descripción

Nave espacial en un campo de asteroides con envolvimiento de bordes (el espacio es toroidal). Destruye asteroides para sumar puntos: los grandes se parten en medianos, los medianos en pequeños. Incluye power-ups especiales y tipos de asteroides únicos como la estrella fugaz.

## Tecnologías

- **HTML5 Canvas** — renderizado 2D
- **JavaScript (ES6+)** — lógica del juego en un solo archivo `game.js`
- Sin frameworks, sin bundler, sin dependencias

## Cómo correr

Abre `index.html` directamente en el navegador (doble clic), o usa un servidor local:

```bash
npx serve .
```

Luego visita `http://localhost:3000`.

## Controles

| Tecla     | Acción     |
| --------- | ---------- |
| `←` `→`   | Rotar nave |
| `↑`       | Propulsar  |
| `Espacio` | Disparar   |
| `S`       | Cambiar skin de la nave |

## Puntuación

| Asteroide | Puntos |
| --------- | ------ |
| Grande    | 20     |
| Mediano   | 50     |
| Pequeño   | 100    |

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos
- Partículas de explosión al destruir asteroides
- Power-up **Velocidad** (`V`): al recogerlo, la nave se mueve el doble de rápido durante 5 segundos
- Power-up **Triple disparo** (`T`): al recogerlo, la nave dispara 3 balas paralelas en línea recta durante 5 segundos
- Power-up **Escudo** (`E`): protege a la nave durante 6 segundos de los proyectiles enemigos y de colisiones con asteroides y estrellas fugaces
- **Proyectiles enemigos**: los asteroides grandes y las estrellas fugaces disparan hacia la nave
- **Estrella fugaz**: asteroide especial verde neón, más rápido, con bonus de puntos y desaparece con el tiempo
- **Skins de nave**: 5 apariencias (silueta, color y llama) seleccionables con `S` en cualquier momento; la elección se guarda en `localStorage` y también se refleja en los iconos de vidas
