// Capturas de las pantallas de BiblioTech para el informe (no forma parte de la suite E2E).
const shot = (nombre) => cy.screenshot(nombre, { capture: 'fullPage', overwrite: true });

describe('Pantallas de BiblioTech', () => {
  beforeEach(() => cy.viewport(1280, 800));

  it('P1 · catálogo de libros', () => {
    cy.visit('/libros');
    cy.get('[data-cy="fila-libro"]').should('have.length.at.least', 3);
    shot('A-libros-catalogo');
  });

  it('P1 · registrar libro (RN-01)', () => {
    cy.visit('/libros');
    cy.get('[data-cy="isbn"]').type('9786073227803');
    cy.get('[data-cy="titulo"]').type('Ingeniería de Software');
    cy.get('[data-cy="autor"]').type('Ian Sommerville');
    cy.get('[data-cy="ejemplares"]').clear().type('4');
    cy.get('[data-cy="guardar-libro"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'registrado');
    shot('B-libros-registrado');
  });

  it('P1 · validaciones de RN-01', () => {
    cy.visit('/libros');
    cy.get('[data-cy="ejemplares"]').clear().type('-1');
    cy.get('[data-cy="guardar-libro"]').click();
    cy.get('[data-cy="error-isbn"]').should('be.visible');
    shot('C-libros-validacion');
  });

  it('P2 · registrar estudiante (RN-02)', () => {
    cy.visit('/prestamos');
    cy.get('[data-cy="dni"]').type('71234567');
    cy.get('[data-cy="nombre"]').type('María Apaza');
    cy.get('[data-cy="guardar-estudiante"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'María Apaza');
    shot('D-prestamos-estudiante');
  });

  it('P2 · registrar préstamo (RN-03)', () => {
    cy.visit('/prestamos');
    cy.get('[data-cy="select-estudiante"] option').contains('María Apaza').then((o) =>
      cy.get('[data-cy="select-estudiante"]').select(o.val()));
    cy.get('[data-cy="select-libro"] option').contains('Ingeniería de Software').then((o) =>
      cy.get('[data-cy="select-libro"]').select(o.val()));
    cy.get('[data-cy="prestar"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'Préstamo registrado');
    cy.get('[data-cy="fila-prestamo"]').should('have.length.at.least', 1);
    shot('E-prestamos-registrado');
  });

  it('P1 · el catálogo refleja el préstamo (4 → 3 ejemplares)', () => {
    cy.visit('/libros');
    cy.contains('[data-cy="fila-libro"]', '9786073227803')
      .find('[data-cy="ejemplares-libro"]').should('have.text', '3');
    shot('F-libros-tras-prestamo');
  });

  it('P2 · rechazo de RN-03 (libro sin ejemplares)', () => {
    cy.visit('/prestamos');
    cy.get('[data-cy="select-estudiante"] option').contains('Ana Quispe').then((o) =>
      cy.get('[data-cy="select-estudiante"]').select(o.val()));
    cy.get('[data-cy="select-libro"] option').contains('Design Patterns').then((o) =>
      cy.get('[data-cy="select-libro"]').select(o.val()));
    cy.get('[data-cy="prestar"]').click();
    cy.get('[data-cy="error"]').should('contain', 'no tiene ejemplares');
    shot('G-prestamos-rechazo');
  });

  it('P2 · devolución (RN-04)', () => {
    cy.visit('/prestamos');
    cy.contains('[data-cy="fila-prestamo"]', 'Ingeniería de Software').find('[data-cy="devolver"]').click();
    cy.get('[data-cy="mensaje"]').should('contain', 'devuelto');
    shot('H-prestamos-devolucion');
  });
});
