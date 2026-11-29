// Evidencias de las pantallas de BiblioTech para el informe (no forma parte de la suite E2E).
// Ejecuta operaciones reales contra el backend (datos iniciales recién cargados) y captura la pantalla.
// Uso (en e2e/): npx cypress run --spec cypress/capturas/pantallas.cy.js
//   --config "specPattern=cypress/capturas/*.cy.js,screenshotsFolder=cypress/capturas/out"
const shot = (nombre) => cy.screenshot(nombre, { capture: 'fullPage', overwrite: true });
const elegir = (selector, texto) =>
  cy.get(`${selector} option`).contains(texto).then((o) => cy.get(selector).select(o.val()));

describe('Pantallas de BiblioTech', () => {
  beforeEach(() => cy.viewport(1280, 800));

  it('P1 · catálogo inicial', () => {
    cy.visit('/libros');
    cy.get('[data-cy="fila-libro"]').should('have.length', 3);
    shot('app_01_catalogo_inicial');
  });

  it('RN-01 · registrar libro válido', () => {
    cy.visit('/libros');
    cy.get('[data-cy="isbn"]').type('9786073227803');
    cy.get('[data-cy="titulo"]').type('Ingeniería de Software');
    cy.get('[data-cy="autor"]').type('Ian Sommerville');
    cy.get('[data-cy="ejemplares"]').clear().type('4');
    cy.get('[data-cy="guardar-libro"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'registrado');
    cy.contains('[data-cy="fila-libro"]', '9786073227803').should('contain', 'DISPONIBLE');
    shot('app_02_RN01_libro_registrado');
  });

  it('RN-01 · rechazo por validación', () => {
    cy.visit('/libros');
    cy.get('[data-cy="ejemplares"]').clear().type('-1');
    cy.get('[data-cy="guardar-libro"]').click();
    cy.get('[data-cy="error-isbn"]').should('be.visible');
    shot('app_03_RN01_rechazo_validacion');
  });

  it('RN-01 · rechazo por ISBN duplicado', () => {
    cy.visit('/libros');
    cy.get('[data-cy="isbn"]').type('9780132350884');
    cy.get('[data-cy="titulo"]').type('Clean Code (copia)');
    cy.get('[data-cy="autor"]').type('Robert C. Martin');
    cy.get('[data-cy="ejemplares"]').clear().type('1');
    cy.get('[data-cy="guardar-libro"]').click();
    cy.contains('Ya existe un libro con el ISBN').should('be.visible');
    shot('app_04_RN01_rechazo_isbn_duplicado');
  });

  it('RN-02 · registrar estudiante', () => {
    cy.visit('/prestamos');
    cy.get('[data-cy="dni"]').type('71234567');
    cy.get('[data-cy="nombre"]').type('María Apaza');
    cy.get('[data-cy="guardar-estudiante"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'María Apaza').and('contain', 'ACTIVO');
    cy.get('[data-cy="select-estudiante"]').should('contain', '71234567');
    shot('app_05_RN02_estudiante_registrado');
  });

  it('RN-02 · rechazo por DNI duplicado', () => {
    cy.visit('/prestamos');
    cy.get('[data-cy="dni"]').type('71234567');
    cy.get('[data-cy="nombre"]').type('Duplicado');
    cy.get('[data-cy="guardar-estudiante"]').click();
    cy.get('[data-cy="error"]').should('contain', 'Ya existe un estudiante');
    shot('app_06_RN02_rechazo_dni_duplicado');
  });

  it('RN-03 · préstamo registrado', () => {
    cy.visit('/prestamos');
    elegir('[data-cy="select-estudiante"]', 'María Apaza');
    elegir('[data-cy="select-libro"]', 'Ingeniería de Software');
    cy.get('[data-cy="prestar"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'Préstamo registrado');
    cy.contains('[data-cy="fila-prestamo"]', 'María Apaza').should('contain', 'ACTIVO');
    cy.get('[data-cy="select-libro"]').should('contain', 'Ingeniería de Software · 3 ejemplares');
    shot('app_07_RN03_prestamo_registrado');
  });

  it('RN-03 · el catálogo descuenta el ejemplar (4 → 3)', () => {
    cy.visit('/libros');
    cy.contains('[data-cy="fila-libro"]', '9786073227803').find('[data-cy="ejemplares-libro"]').should('have.text', '3');
    shot('app_08_RN03_catalogo_descuenta_ejemplar');
  });

  it('RN-03 · rechazo: libro sin ejemplares', () => {
    cy.visit('/prestamos');
    elegir('[data-cy="select-estudiante"]', 'Ana Quispe');
    elegir('[data-cy="select-libro"]', 'Design Patterns');
    cy.get('[data-cy="prestar"]').click();
    cy.get('[data-cy="error"]').should('contain', 'no tiene ejemplares');
    shot('app_09_RN03_rechazo_sin_ejemplares');
  });

  it('RN-03 · rechazo: estudiante INACTIVO', () => {
    cy.visit('/prestamos');
    elegir('[data-cy="select-estudiante"]', 'Rosa Condori');
    elegir('[data-cy="select-libro"]', 'Clean Code');
    cy.get('[data-cy="prestar"]').click();
    cy.get('[data-cy="error"]').should('contain', 'no está ACTIVO');
    shot('app_10_RN03_rechazo_estudiante_inactivo');
  });

  it('RN-03 · rechazo: más de 3 préstamos activos', () => {
    cy.visit('/prestamos');
    ['Clean Code', 'Effective Java', 'Ingeniería de Software'].forEach((libro) => {
      elegir('[data-cy="select-estudiante"]', 'Luis Mamani');
      elegir('[data-cy="select-libro"]', libro);
      cy.get('[data-cy="prestar"]').click();
      cy.get('[data-cy="mensaje"]').should('contain', 'Préstamo registrado');
    });
    elegir('[data-cy="select-estudiante"]', 'Luis Mamani');
    elegir('[data-cy="select-libro"]', 'Clean Code');
    cy.get('[data-cy="prestar"]').click();
    cy.get('[data-cy="error"]').should('contain', '3 préstamos activos');
    cy.get('[data-cy="fila-prestamo"]').should('have.length', 4);
    shot('app_11_RN03_rechazo_limite_3_prestamos');
  });

  it('RN-04 · devolución', () => {
    cy.visit('/prestamos');
    cy.contains('[data-cy="fila-prestamo"]', 'María Apaza').find('[data-cy="devolver"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'devuelto');
    cy.contains('[data-cy="fila-prestamo"]', 'María Apaza').should('contain', 'DEVUELTO')
      .find('[data-cy="devolver"]').should('not.exist');
    shot('app_12_RN04_devolucion');
  });
});
