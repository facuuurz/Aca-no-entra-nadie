# Investigación de tecnologías

Revisado el 31/12/2026. La existencia, el último commit y la licencia se leyeron de cada repositorio con `git`. Las versiones y tamaños salen del registro de npm. Dos enlaces del pedido apuntaban a organizaciones y se resolvió el repositorio útil. `mcp-for-blender` es el nombre actual de `blender-mcp`.

## Aplicables al motor web

| Proyecto | Resuelve | Último commit | Licencia | Uso comercial | Costo para el juego | Decisión |
|---|---|---|---|---|---|---|
| [Rapier](https://github.com/dimforge/rapier) | Cuerpos rígidos y choques | 2026-10 | Apache-2.0 | Sí | 1,65 MB comprimido, 3,8 ms por paso | Evaluado y descartado por ahora. Ver [físicas](fisicas.md) |
| [cannon-es](https://github.com/pmndrs/cannon-es) | Cuerpos rígidos en JS | 2024-01 | MIT | Sí | 774 kB sin comprimir | Descartado: sin controlador de personajes, npm sin cambios desde 2022 |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) | Física de gran escala | 2026-12 | MIT | Sí | Paquete web de 47 MB sin comprimir | Descartado: desproporcionado para cápsulas en piso plano |
| [three.js](https://github.com/mrdoob/three.js) | Render y animación | 2026-12 | MIT | Sí | Ya incluido | Se mantiene |
| [recast-navigation-js](https://github.com/isaac-mason/recast-navigation-js) | Malla de navegación | 2026-10 | MIT | Sí | Otro módulo WebAssembly | Descartado: el costo de cada celda cambia por ladrón (miedo, ruido, trabas) y eso ya lo resuelve la grilla propia |
| [three-pathfinding](https://github.com/donmccurdy/three-pathfinding) | Rutas sobre malla | 2026-10 | MIT | Sí | 368 kB sin comprimir | Descartado: no admite costos por persona ni por abertura |
| [Yuka](https://github.com/Mugen87/yuka) | IA y movimiento autónomo | ver nota | MIT | Sí | 1 MB sin comprimir | Descartado como dependencia, npm sin cambios desde 2022. Se tomó la idea de percepción con memoria |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | Rayos contra mallas | 2026-12 | MIT | Sí | 2,6 MB sin comprimir | Descartado: los únicos rayos son los del puntero contra paredes |
| [tween.js](https://github.com/tweenjs/tween.js) | Interpolaciones | 2026-11 | MIT | Sí | 224 kB sin comprimir | Descartado: las transiciones son CSS y curvas propias |
| [howler.js](https://github.com/goldfire/howler.js) | Audio | 2025-11 | MIT | Sí | 318 kB sin comprimir | Descartado: el juego ya mezcla cuatro canales con Web Audio |
| [Playwright](https://github.com/microsoft/playwright) | Pruebas en navegador | 2026-12 | Apache-2.0 | Sí | Solo desarrollo | Se usa en CI |

## Personajes, modelos y sonido

| Proyecto | Resuelve | Último commit | Licencia | Decisión |
|---|---|---|---|---|
| [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) | Personajes y captura de movimiento | n/d | MIT | **Incorporado**: más clips reales para el mismo esqueleto que ya usa el juego |
| [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app) | Animaciones y esqueletos | 2026-11 | Recursos CC0 | Alternativa futura. Usa otro esqueleto y exigiría adaptar cada clip |
| [KayKit](https://github.com/KayKit-Game-Assets) | Personajes y muebles de estilo bloque | 2023-09 | Ver archivo de cada paquete | Descartado: no combina con el estilo realista |
| [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | Manejar Blender con IA | 2026-12 | GPL-3.0 | Descartado: es una herramienta de escritorio y no hay Blender en este entorno |
| [TRELLIS](https://github.com/microsoft/TRELLIS) | Imagen a 3D | 2026-10 | MIT | Descartado: necesita GPU |
| [TripoSR](https://github.com/VAST-AI-Research/TripoSR) | Imagen a 3D | 2026-06 | MIT | Descartado: necesita GPU para trabajar en tiempo razonable |
| [Hunyuan3D-2](https://github.com/Tencent-Hunyuan/Hunyuan3D-2) | Imagen a 3D | 2025-10 | Licencia propia de Tencent | Descartado: licencia con condiciones, no apta sin revisión legal |
| [MagicArticulate](https://github.com/Seed3D/MagicArticulate) | Esqueletos automáticos | 2025-09 | Apache-2.0 | Descartado: los modelos ya tienen esqueleto |
| [model-viewer](https://github.com/google/model-viewer) | Visor web de modelos | 2026-12 | Apache-2.0 | Descartado: el catálogo dibuja con el motor del juego |
| [Material Maker](https://github.com/RodZill4/material-maker) | Texturas procedurales | 2026-12 | MIT | Descartado: alcanzan las texturas CC0 actuales |
| [ACE-Step](https://github.com/ace-step/ACE-Step) | Música generada | 2026-12 | Apache-2.0 | Descartado: necesita GPU |
| [jsfxr](https://github.com/chr15m/jsfxr) | Efectos retro | 2026-05 | Dominio público | Descartado: el sintetizador propio cubre lo mismo |
| [Kokoro](https://github.com/hexgrad/kokoro) | Voz sintética | 2025-08 | Apache-2.0 | Alternativa futura para grabar las frases en lugar de usar la voz del navegador |

## Otros motores y herramientas de agentes

| Proyecto | Último commit | Licencia | Decisión |
|---|---|---|---|
| [Godot](https://github.com/godotengine/godot), [LimboAI](https://github.com/limbonaut/limboai), [Terrain3D](https://github.com/TokisanGames/Terrain3D) | 2026-12 | MIT | Sin migración: se perdería el juego sin descarga y las pruebas actuales, sin ganancia demostrada |
| [Effekseer](https://github.com/effekseer/Effekseer) | 2026-10 | MIT | Descartado: las partículas propias alcanzan |
| [unity-mcp](https://github.com/CoplayDev/unity-mcp), [Unreal_mcp](https://github.com/ChiR24/Unreal_mcp), [genex-desktop](https://github.com/genex-games/genex-desktop) | 2026-12 | MIT | No aplican a un juego web sin motor externo |
| [Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios), [threejs-skills](https://github.com/CloudAI-X/threejs-skills) | 2026-11 y 2026-12 | MIT | Consultados como referencia. No se instalaron ni se ejecutaron sus instrucciones |
| [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | 2026-12 | Apache-2.0 | Lista de recursos, sin uso directo |
| [webgpu-claude-skill](https://github.com/dgreenheck/webgpu-claude-skill) | 2026-04 | Sin archivo de licencia | Descartado: sin licencia no se puede reutilizar |
| [Sangria](https://github.com/facuuurz/Sangria) | 2026-12 | Sin archivo de licencia | Proyecto propio de Facundo. No se copió nada |

La búsqueda se concentró en problemas concretos del juego. No se probaron los generadores que exigen GPU porque este entorno no tiene.
