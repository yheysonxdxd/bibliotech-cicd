# Informe · Producto Académico U1 · Estrategia integral de pruebas · BiblioTech

**Universidad Peruana Unión · E.P. Ingeniería de Sistemas**  
**Curso:** Gobierno de Tecnologías de Información  
**Integrante:** Yheyson Cristofer Cala Choquepata  
**Repositorio:** https://github.com/yheysonxdxd/bibliotech-u1  
**Fecha de ejecución de las pruebas:** 28/11/2026

> Versión en Markdown del informe. Los entregables son `docs/informe.pdf` y `docs/informe.docx`; todas las capturas están en `docs/evidencias/`.

## 1. Estrategia de pruebas

Las pruebas de BiblioTech se organizaron por niveles, desde las validaciones de las clases del backend hasta los flujos que realiza el usuario en el navegador. Se priorizaron las reglas de negocio relacionadas con libros (RN-01), estudiantes (RN-02), préstamos (RN-03) y devoluciones (RN-04).

| Nivel de prueba | Herramienta | Cantidad |
|---|---|---|
| Extremo a extremo (E2E) | Cypress | 6 pruebas (3 flujos) |
| API REST | Postman / Newman | 16 solicitudes y 32 aserciones |
| Frontend | Angular TestBed / HTTP | 22 pruebas |
| Integración | Spring Boot / MockMvc | 17 pruebas (12 + 5) |
| Pruebas con objetos simulados | Mockito | 17 pruebas |
| Unitarias y camino básico | JUnit 5 | 25 métodos; 29 ejecuciones |

#### Justificación de la distribución

La base de la estrategia reúne 42 métodos de prueba entre JUnit 5 y Mockito (46 ejecuciones). Se centra en LibroValidador, EstudianteValidador y PrestamoService, donde se aplican las reglas RN-01 a RN-04. Estas pruebas son rápidas y no necesitan una base de datos. Las 17 pruebas de integración comprueban el mapeo JPA, la unicidad de ISBN y DNI, las respuestas JSON y los códigos HTTP (200, 201, 400 y 404).

Las 22 pruebas de Angular revisan los formularios y las solicitudes a la API mediante HttpTestingController, sin necesidad de un backend real. En el último nivel se utilizan Cypress (6 pruebas en 3 flujos) y Newman (16 solicitudes) con el sistema en ejecución.

#### Entorno de ejecución

| Componente | Versión / herramienta |
|---|---|
| Backend | Spring Boot 3.3.5 · Java 21.0.7 (Microsoft OpenJDK) · Maven 3.9.9 · H2 en memoria |
| Frontend | Angular (ng serve) · Node.js 22.11.0 · Karma + Chrome 158 |
| Pruebas | JUnit 5, Mockito, MockMvc, JaCoCo 0.8.12, Cypress 13.17.0, Newman |
| Sistema | Windows 11 · Microsoft Edge · Visual Studio Code |

## 2. Método del camino básico

Se analizaron dos métodos de PrestamoService: registrarPrestamo() y devolverLibro(). La complejidad ciclomática permite determinar cuántos caminos independientes se deben considerar en las pruebas.

| Método | Decisiones | V(G) | Caminos |
|---|---|---|---|
| registrarPrestamo() | Existencia del libro, ejemplares disponibles, estado ACTIVO y menos de 3 préstamos activos. | 5 | 5 |
| devolverLibro() | Existencia del préstamo y estado ACTIVO. | 3 | 3 |

Cálculo: V(G) = decisiones + 1. En el primer método, 4 + 1 = 5; en el segundo, 2 + 1 = 3. Los casos se implementaron en CaminoBasicoRegistrarPrestamoTest y CaminoBasicoDevolverLibroTest, respectivamente.

**Figura 1.** Grafos de flujo de registrarPrestamo() y devolverLibro().

![Figura 1](grafos/grafo1.png)
![Figura 1](grafos/grafo2.png)

**Figura 2.** Código fuente de PrestamoService en VS Code: decisiones D1–D4 de registrarPrestamo() y D1–D2 de devolverLibro().

![Figura 2](evidencias/13_codigo_PrestamoService_RN03_RN04.png)

## 3. Ejecución del sistema BiblioTech

El 28/11/2026 se levantó el sistema completo en consolas de Windows: el backend con mvn spring-boot:run (Tomcat en el puerto 8080, base H2 con los datos iniciales) y el frontend con npm start (ng serve en el puerto 4200). Después se abrió la aplicación en Microsoft Edge.

**Figura 3.** Backend: Started BibliotechApplication, Tomcat en el puerto 8080.

![Figura 3](evidencias/04_terminal_backend_spring_boot_run.png)

**Figura 4.** Frontend: ng serve disponible en http://localhost:4200/.

![Figura 4](evidencias/05_terminal_frontend_npm_start.png)

**Figura 5.** Pantalla 1 · Catálogo de libros en Microsoft Edge.

![Figura 5](evidencias/06_navegador_edge_catalogo_libros.png)

**Figura 6.** Pantalla 2 · Préstamos en Microsoft Edge, después de las operaciones de la sección 5.

![Figura 6](evidencias/07_navegador_edge_prestamos.png)

## 4. Resultados por nivel

La siguiente tabla reúne las cantidades obtenidas, los mínimos establecidos y los resultados de la ejecución del 28/11/2026. Cada resultado está respaldado por una captura real de la consola.

| Nivel | Herramienta | Cantidad | Mínimo | Resultado | Figura |
|---|---|---|---|---|---|
| Unitarias | JUnit 5 (AAA) | 17 métodos / 21 ejec. | 5 | 21/21 correctas | 7 |
| Camino básico | JUnit 5 | 8 (5 + 3) | 2 métodos | 8/8 correctas | 7 |
| Mockito | @Mock, @InjectMocks, verify, never() | 17 | 4 | 17/17 correctas | 7 |
| Cobertura | JaCoCo | 98 % líneas; 100 % ramas | 80 % | Cumple | 8, 13 |
| Controlador | @WebMvcTest + MockMvc | 12 | 2 | 12/12 correctas | 8 |
| Integración | @SpringBootTest + H2 | 5 | 2 | 5/5 correctas | 8 |
| Angular | TestBed / HttpTestingController | 22 | 4 | 22/22 correctas | 9 |
| E2E | Cypress | 6 (3 flujos) | 2 | 6/6 correctas | 11 |
| API | Postman / Newman | 16 solicitudes / 32 aserciones | 8 | 0 fallos | 12 |

En el backend, mvn test ejecutó 46 pruebas y mvn verify añadió 17 pruebas de integración: 63 pruebas sin fallos ni errores, con BUILD SUCCESS en ambos casos y la verificación de cobertura de JaCoCo superada.

**Figura 7.** mvn clean test: 46 pruebas (unitarias, camino básico y Mockito), 0 fallos, BUILD SUCCESS.

![Figura 7](evidencias/01_terminal_mvn_test_46_pruebas.png)

**Figura 8.** mvn verify: 17 pruebas de integración, «All coverage checks have been met» y BUILD SUCCESS.

![Figura 8](evidencias/02_terminal_mvn_verify_17_integracion_jacoco.png)

**Figura 9.** ng test --watch=false --code-coverage: TOTAL 22 SUCCESS.

![Figura 9](evidencias/03_terminal_ng_test_22_pruebas_angular.png)

**Figura 10.** Reporte de cobertura de Angular: 100 % de sentencias y líneas, 90 % de ramas.

![Figura 10](evidencias/12_angular_reporte_cobertura_istanbul.png)

**Figura 11.** npx cypress run: 3 flujos, 6 pruebas, All specs passed.

![Figura 11](evidencias/09_terminal_cypress_run_3_flujos.png)

**Figura 12.** newman run postman/coleccion.json: 16 solicitudes, 32 aserciones, 0 fallos.

![Figura 12](evidencias/08_terminal_newman_16_requests_32_aserciones.png)

## 5. Verificación de las reglas de negocio en la aplicación

Con el backend recién iniciado (datos iniciales: 3 libros y 3 estudiantes, uno de ellos INACTIVO) se realizaron en la aplicación operaciones reales de registro, préstamo y devolución, con casos exitosos y rechazados. Se automatizaron con Cypress (e2e/cypress/capturas/pantallas.cy.js), que verificó cada mensaje y capturó la pantalla (Anexo B).

| # | Regla | Operación en la aplicación | Tipo | Resultado obtenido | Fig. |
|---|---|---|---|---|---|
| 1 | — | Abrir el catálogo de libros | Consulta | 3 libros iniciales | 21 |
| 2 | RN-01 | Registrar «Ingeniería de Software», 4 ejemplares | Exitoso | Libro registrado (DISPONIBLE) | 22 |
| 3 | RN-01 | Registrar sin ISBN, título ni autor y con −1 ejemplares | Rechazo | 4 mensajes de validación | 23 |
| 4 | RN-01 | Registrar ISBN repetido 9780132350884 | Rechazo | «Ya existe un libro con el ISBN…» | 24 |
| 5 | RN-02 | Registrar estudiante María Apaza (DNI 71234567) | Exitoso | Registrada con estado ACTIVO | 25 |
| 6 | RN-02 | Registrar otra vez el DNI 71234567 | Rechazo | «Ya existe un estudiante con el DNI…» | 26 |
| 7 | RN-03 | Prestar «Ingeniería de Software» a María Apaza | Exitoso | Préstamo registrado (ACTIVO) | 27 |
| 8 | RN-03 | Ver el catálogo después del préstamo | Exitoso | Ejemplares: 4 → 3 | 28 |
| 9 | RN-03 | Prestar «Design Patterns» (0 ejemplares) | Rechazo | «El libro no tiene ejemplares disponibles» | 29 |
| 10 | RN-03 | Prestar a Rosa Condori (INACTIVO) | Rechazo | «El estudiante no está ACTIVO» | 30 |
| 11 | RN-03 | Cuarto préstamo a Luis Mamani | Rechazo | «El estudiante ya tiene 3 préstamos activos» | 31 |
| 12 | RN-04 | Devolver el préstamo de María Apaza | Exitoso | Estado DEVUELTO; ejemplar restituido | 32 |

Las 12 operaciones dieron el resultado esperado. Devolver un préstamo ya devuelto (RN-04 D2) y los recursos inexistentes (404) se verificaron por API con Newman (Figura 12), ya que la interfaz oculta el botón Devolver.

## 6. Cobertura de código

El reporte generado por mvn verify en backend/target/site/jacoco/index.html registra 192 de 195 líneas cubiertas (98 %), 98 % de instrucciones y 56 de 56 ramas cubiertas (100 %), sobre 19 clases analizadas.

**Figura 13.** Reporte JaCoCo por paquete, abierto en Microsoft Edge.

![Figura 13](evidencias/10_jacoco_reporte_general.png)

**Figura 14.** Reporte JaCoCo del paquete service: 100 % de instrucciones y ramas en las 5 clases.

![Figura 14](evidencias/11_jacoco_paquete_service.png)

### 6.1. Análisis de la cobertura

| Paquete | Instrucciones | Ramas |
|---|---|---|
| service | 100 % | 100 % |
| controller | 100 % | 100 % |
| exception | 100 % | No aplica |
| config | 100 % | No aplica |
| dto | 100 % | No aplica |
| model | 94 % | 100 % |

Las tres líneas que quedaron sin cubrir pertenecen a la clase Prestamo: setFechaPrestamo(), setEstudiante() y setLibro(). El préstamo se crea mediante su constructor; estos métodos de asignación no contienen lógica de negocio.

En la primera medición se obtuvo 97 % de líneas y 98 % de ramas. El paquete controller tenía 88 % de instrucciones y 75 % de ramas. Al revisar el reporte se identificaron solicitudes y condiciones que todavía no se habían probado. Se añadieron tres pruebas en PrestamoControllerTest y el paquete alcanzó el 100 % de instrucciones y ramas. También se añadieron casos de libro nulo, ejemplares nulos, libro vacío, JSON malformado (400) y libro inexistente (404). Se excluyeron BibliotechApplication y DatosIniciales por no contener lógica de negocio. El pom.xml exige un mínimo del 80 % de cobertura de líneas para que mvn verify finalice correctamente.

## 7. Hallazgos y riesgos

El 28/11/2026 se ejecutaron 63 pruebas del backend, 22 de Angular, 6 de Cypress (3 flujos) y 32 aserciones de Newman sin fallos, y las 12 operaciones manuales de la sección 5 se comportaron según las reglas RN-01 a RN-04. No se detectaron defectos funcionales. Se registran dos hallazgos:

| ID | Aspecto | Detalle |
|---|---|---|
| H1 | Riesgo detectado | No se probaban GET /api/estudiantes ni GET /api/prestamos. En POST /api/prestamos faltaba verificar la solicitud sin estudianteId. |
|  | Detección | JaCoCo: controller tenía 88 % de instrucciones y 75 % de ramas; líneas sin cubrir en EstudianteController.listar(), PrestamoController.listar() y PrestamoController.registrar(). |
|  | Corrección | Tres pruebas @WebMvcTest en PrestamoControllerTest: listarPrestamos_200, listarEstudiantes_200 y registrar_sinEstudianteId_400 (Figura 17). |
|  | Resultado | controller alcanzó 100 % de instrucciones y ramas. El proyecto pasó de 97 % a 98 % de líneas y de 98 % a 100 % de ramas. |
| H2 | Defecto de interfaz | Al abrir la aplicación en Edge, la pestaña mostraba «Frontend» (nombre por defecto de Angular) y la página estaba declarada en inglés (lang="en"), por lo que el navegador ofrecía traducirla. |
|  | Corrección | En frontend/src/index.html se cambió el título a «BiblioTech» y el idioma a lang="es". |
|  | Resultado | La pestaña muestra «BiblioTech» y no aparece la oferta de traducción (Figuras 5 y 6). La suite E2E se volvió a ejecutar después del cambio: 6/6 correctas (Figura 11). |

## Conclusión

Las pruebas realizadas superaron los mínimos establecidos. En el backend se obtuvo un 98 % de cobertura de líneas y un 100 % de ramas, y en el frontend un 100 % de líneas y 90 % de ramas. El análisis de JaCoCo permitió completar las pruebas que faltaban en el controlador REST, y la ejecución del sistema en el navegador confirmó con casos exitosos y rechazados las reglas RN-01 a RN-04. Los resultados respaldan el funcionamiento de los casos evaluados, aunque no garantizan que el sistema esté libre de errores.

## Anexo A. Código fuente de las pruebas

Capturas del código de las pruebas abierto en Visual Studio Code, una por cada nivel de la estrategia.

**Figura 15.** JUnit 5 · CaminoBasicoRegistrarPrestamoTest: caminos C2 a C4 con sus rechazos.

![Figura 15](evidencias/14_codigo_test_camino_basico_JUnit5.png)

**Figura 16.** Mockito · PrestamoServiceTest: verify(save) en el caso exitoso y verify(never()) en los rechazos.

![Figura 16](evidencias/15_codigo_test_Mockito_verify_never.png)

**Figura 17.** MockMvc · PrestamoControllerTest: las tres pruebas agregadas por el hallazgo H1.

![Figura 17](evidencias/16_codigo_test_MockMvc_PrestamoController.png)

**Figura 18.** Angular · prestamos.component.spec.ts: HttpTestingController para RN-03 y RN-04.

![Figura 18](evidencias/17_codigo_test_Angular_prestamos_spec.png)

**Figura 19.** Cypress · flujo3_prestar_libro.cy.js: prestar, ver el ejemplar descontado y devolver.

![Figura 19](evidencias/18_codigo_test_Cypress_flujo3.png)

**Figura 20.** Postman · coleccion.json: pruebas de «Devolver dos veces (400)».

![Figura 20](evidencias/19_codigo_Postman_coleccion.png)

## Anexo B. Capturas de la aplicación (sección 5)

**Figura 21.** Catálogo inicial con los datos de prueba.

![Figura 21](evidencias/20_app_catalogo_inicial.png)

**Figura 22.** RN-01 · Libro «Ingeniería de Software» registrado.

![Figura 22](evidencias/21_app_RN01_libro_registrado.png)

**Figura 23.** RN-01 · Rechazo por validación del formulario.

![Figura 23](evidencias/22_app_RN01_rechazo_validacion.png)

**Figura 24.** RN-01 · Rechazo por ISBN duplicado.

![Figura 24](evidencias/23_app_RN01_rechazo_isbn_duplicado.png)

**Figura 25.** RN-02 · Estudiante María Apaza registrada (ACTIVO).

![Figura 25](evidencias/24_app_RN02_estudiante_registrado.png)

**Figura 26.** RN-02 · Rechazo por DNI duplicado.

![Figura 26](evidencias/25_app_RN02_rechazo_dni_duplicado.png)

**Figura 27.** RN-03 · Préstamo registrado.

![Figura 27](evidencias/26_app_RN03_prestamo_registrado.png)

**Figura 28.** RN-03 · El catálogo descuenta el ejemplar (4 → 3).

![Figura 28](evidencias/27_app_RN03_catalogo_descuenta_ejemplar.png)

**Figura 29.** RN-03 · Rechazo: libro sin ejemplares.

![Figura 29](evidencias/28_app_RN03_rechazo_sin_ejemplares.png)

**Figura 30.** RN-03 · Rechazo: estudiante INACTIVO.

![Figura 30](evidencias/29_app_RN03_rechazo_estudiante_inactivo.png)

**Figura 31.** RN-03 · Rechazo: límite de 3 préstamos activos.

![Figura 31](evidencias/30_app_RN03_rechazo_limite_3_prestamos.png)

**Figura 32.** RN-04 · Devolución: préstamo en estado DEVUELTO.

![Figura 32](evidencias/31_app_RN04_devolucion.png)
