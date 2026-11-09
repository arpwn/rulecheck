
# Project Title

A brief description of what this project does and who it's for

# RuleCheck
RuleCheck es una mini herramienta frontend para evaluar solicitudes internas usando reglas simples de negocio. El objetivo del proyecto es simular una herramienta real de apoyo a decisiones, mostrando riesgo, motivos y siguiente paso de una solicitud de forma clara y rápida.

# Demo del proyecto
Este proyecto permite:

Seleccionar un area de negocio
Ingresar un monto
Definir nivel de urgencia
Indicar si la documentacion esta completa
Obtener una evaluacion automatica
Ver score de riesgo, motivos y siguiente paso

RuleCheck esta pensado para mostrar:

Logica de negocio en frontend
Manejo de estado con React
Interfaces limpias y enfocadas en claridad
Uso de TypeScript para modelar reglas y resultados
Enfoque de producto, no solo de maquetacion

# Stack
React
TypeScript
Vite
Tailwind CSS

# Como correr el proyecto
npm install
npm run dev
Luego abre la URL local que te muestre Vite en la terminal, normalmente:

http://localhost:5173

# Scripts utiles
npm run dev
npm run build
npm run preview

# Logica del proyecto
La evaluacion funciona con reglas simples:

Si la documentacion esta incompleta, el riesgo aumenta
Si el monto supera cierto umbral, el riesgo aumenta
Si la urgencia es alta, el riesgo aumenta
Algunas areas tienen validaciones extra
Con base en eso, la app devuelve uno de estos estados:

Aprobado
Requiere revision
Riesgo alto

# Lo que muestra la interfaz
Formulario de captura
Evaluacion en tiempo real
Estado final de la solicitud
Score de riesgo
Motivos detectados
Siguiente paso sugerido

# Lo que aprendi con este proyecto
Este proyecto me ayudo a practicar una forma mas realista de construir frontend: no solo crear componentes visuales, sino representar reglas, estados y decisiones de negocio dentro de una interfaz simple.

# Autor
Jesus Armando Gutierrez Nery

GitHub: https://github.com/arpwn
LinkedIn: https://www.linkedin.com/in/armandonery34/

## Flujo de revisión

La demo incluye una bandeja con búsqueda y filtros, captura validada, evaluación explicable y guardado local. Las solicitudes DEMO son ejemplos. Las reglas y sus umbrales viven en `src/lib/evaluation.ts`: cualquier puntuación positiva exige revisión; desde 60 puntos se escala. El desglose muestra reglas activas e inactivas y el total de puntos.

Los datos se guardan en este navegador; no hay backend, cuentas ni sincronización entre equipos. Ejecuta `npm run test`, `npm run build` y `npm run lint` para comprobar lógica y compilación. Las pruebas usan Node.js 22 o posterior con soporte para ejecutar TypeScript.


## Idiomas

La interfaz admite español e inglés mediante el selector ES / EN. La preferencia se guarda en este navegador y también puede definirse al abrir `?lang=es` o `?lang=en`. Cambiar el idioma conserva los datos de los formularios y los filtros activos. Las etiquetas, validaciones y salidas generadas se adaptan al idioma; los textos libres escritos por el usuario se conservan.
