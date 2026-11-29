# Estrategia de entrega y rollback · BiblioTech U2

## Opciones evaluadas

| Estrategia | Cómo funciona | A favor para BiblioTech | En contra para BiblioTech |
|---|---|---|---|
| **Rolling** | Se reemplazan las instancias de a una; la nueva recibe tráfico cuando pasa el health check. | Es lo que Render hace por defecto: no requiere infraestructura extra ni costo. Sin tiempo de caída gracias a `/actuator/health`. | Durante unos segundos conviven la versión vieja y la nueva. |
| Blue-green | Dos entornos completos; se cambia todo el tráfico de una vez. | Rollback instantáneo. | Duplica servicios y base de datos (el plan gratuito no lo permite). Con una sola base PostgreSQL, ambos entornos comparten el esquema igual. |
| Canary | Un porcentaje pequeño de usuarios recibe la versión nueva. | Detecta fallas con poco impacto. | Requiere balanceador con pesos y métricas por versión; BiblioTech tiene poco tráfico y no tendría muestras suficientes. |

## Decisión: rolling con imágenes inmutables y versionadas

BiblioTech es un sistema académico con una instancia de backend, una de frontend y una base PostgreSQL. El riesgo principal no es la carga, sino desplegar una versión defectuosa. Por eso se eligió **rolling** (el despliegue nativo de Render) con tres salvaguardas:

1. **Solo se despliega lo que pasó CI.** cd.yml se dispara con `workflow_run` cuando CI termina en verde sobre `main`: pruebas de la Unidad 1, JaCoCo ≥ 80 % y quality gate de SonarCloud.
2. **Health check antes de recibir tráfico.** Render solo enruta a la instancia nueva cuando `/actuator/health` (backend) y `/salud` (frontend) responden. Si no arranca (p. ej. no conecta con PostgreSQL), la versión anterior sigue atendiendo.
3. **Imágenes inmutables por versión.** Cada versión se publica una sola vez como `ghcr.io/yheysonxdxd/bibliotech-u2-backend:vX.Y.Z` (y `-frontend`). cd.yml se niega a sobrescribir una versión existente, así que `v1.0.0` siempre es exactamente el mismo binario.

Después de desplegar, cd.yml verifica por HTTPS que el backend responda `UP` y que el frontend devuelva `/api/libros` desde el backend desplegado. Si falla, el job queda en rojo y avisa.

## Rollback

Como cada versión es una imagen inmutable, volver atrás es desplegar la etiqueta anterior; no se reconstruye nada:

- **Desde GitHub (recomendado):** Actions → **CD** → *Run workflow* → `version = v1.0.0`. El job valida que la etiqueta exista y llama a los deploy hooks de Render con `imgURL=...:v1.0.0`.
- **Desde Render:** servicio → *Deploys* → versión anterior → *Rollback*.
- **Código:** se revierte el commit en `develop` con `git revert`, se sube un PATCH (p. ej. `v1.0.1`) y se integra en `main` por PR.

**Base de datos:** Hibernate usa `ddl-auto=update`, que solo agrega columnas y tablas. Una versión anterior sigue funcionando con el esquema más nuevo, así que el rollback de la aplicación no requiere revertir la base. Si en el futuro se eliminan o renombran columnas, se debe migrar en dos pasos (expandir y luego contraer), o con Flyway.
