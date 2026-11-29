# Política de ramas y revisión · BiblioTech U2

## Ramas (Git Flow)

| Rama | Propósito | Se crea desde | Se integra en | Quién escribe |
|---|---|---|---|---|
| `main` | Lo que está en producción. Cada push dispara el despliegue (cd.yml). | — | — | Solo por PR desde `develop` |
| `develop` | Integración de las funcionalidades terminadas. | `main` | `main` (release) | Solo por PR desde `feature/*` |
| `feature/<tema>` | Un cambio acotado (p. ej. `feature/ci`, `feature/contenedores`). | `develop` | `develop` | El autor |
| `hotfix/<tema>` | Corrección urgente de producción. | `main` | `main` y `develop` | El autor |

Nombres en minúsculas y con guiones: `feature/rendimiento-seguridad`.

## Reglas de protección

`main` y `develop` están protegidas en GitHub (Settings → Branches):

- No se permite push directo ni force-push; todo cambio entra por pull request.
- El PR debe pasar los checks obligatorios del workflow **CI**:
  `Backend · mvn verify`, `Frontend · ng test y ng build` y `SonarCloud · quality gate`.
- La rama debe estar actualizada con la rama destino antes de integrar.
- Las conversaciones de revisión deben quedar resueltas.
- No se permite borrar la rama protegida.

> El proyecto lo desarrolla un solo integrante. GitHub no permite que el autor apruebe su propio PR, así que la protección exige que CI esté en verde y que las conversaciones estén resueltas, en lugar de una aprobación. La revisión se registra como comentarios en cada PR, siguiendo la lista de abajo.

## Criterios de revisión de un PR

Un PR se aprueba (se integra) solo si cumple todo lo siguiente:

1. **Alcance:** hace una sola cosa y el título la describe; la descripción explica qué cambia y cómo probarlo.
2. **Pruebas:** las 63 pruebas del backend y las 22 de Angular pasan en CI; si cambia lógica de negocio, incluye pruebas nuevas.
3. **Cobertura:** JaCoCo se mantiene en 80 % o más (la regla de `mvn verify` falla si baja).
4. **Quality gate:** SonarCloud aprobado; sin bugs ni vulnerabilidades nuevas, y los security hotspots revisados.
5. **Secretos:** no hay contraseñas, tokens ni `.env` en el diff; los valores van en GitHub Secrets o en `.env` local.
6. **Contenedores:** si cambian los Dockerfile o el Compose, `docker compose up -d --build` levanta los tres servicios sanos.
7. **Versionado:** un PR de `develop` a `main` que deba desplegarse sube la versión en `backend/pom.xml` (SemVer: MAJOR.MINOR.PATCH).

## Flujo de trabajo

```bash
git checkout develop && git pull
git checkout -b feature/mi-cambio
# ... commits pequeños con mensajes descriptivos ...
git push -u origin feature/mi-cambio
gh pr create --base develop
# CI corre en el PR; se revisa con la lista de criterios; se integra con "Merge"
```

Release: PR `develop` → `main`. Al integrarse, CI corre sobre `main` y, en verde, cd.yml publica las imágenes `vX.Y.Z` y despliega.
