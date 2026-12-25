# Jugar con amigos (online)

Hasta 8 personas en una sala con código de 5 caracteres (o enlace `?sala=CODIGO`). Modos: Steel Ball Run entera, una etapa y carrera rápida. Los huecos los llena la IA (se puede quitar).

- `src/red/mqtt.js`: cliente MQTT mínimo. `src/red/canal.js`: sala = tema MQTT en un punto de encuentro público (HiveMQ o EMQX; la primera letra del código dice cuál), con mensajes cifrados con una clave sacada del código.
- `src/red/sala.js`: estado `E` de la sala. Lo dicta el anfitrión y se repite cada segundo; si se va, hereda el siguiente. Todo lo que llega pasa por `limpiaE`.
- `src/red/carrera.js`: cada uno simula a su jinete; el primero de la lista vivo simula a la IA y a quien se desconecte. Reloj común, 10 fotos/s, el daño lo decide quien ataca y la clasificación oficial la firma el anfitrión.
- `src/red/sesion.js`: la partida sobrevive a las recargas (`sbrRed` en sessionStorage). `src/ui/sala.js` y `src/ui/carreraRed.js`: pantallas.

Diferencias con el juego en solitario: sin jefes, objetivos ni némesis; sin mejoras del establo (todos igual); todos los corredores disponibles; el menú de pausa no para la carrera. No toca el campeonato guardado.
La carrera se cierra 60 s después de que llegue la primera persona.

Pruebas: `tests/red.mjs` (en `npm test`) y `npm run e2e:red` (dos navegadores; necesita un servidor MQTT local por WebSocket en `RED_WS`).
