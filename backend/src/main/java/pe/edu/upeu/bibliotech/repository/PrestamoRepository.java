package pe.edu.upeu.bibliotech.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.edu.upeu.bibliotech.model.EstadoPrestamo;
import pe.edu.upeu.bibliotech.model.Prestamo;

import java.util.Optional;

public interface PrestamoRepository extends JpaRepository<Prestamo, Long> {
    long countByEstudianteIdAndEstado(Long estudianteId, EstadoPrestamo estado);

    /** Solo el id del libro (no carga entidades): permite bloquear el libro antes de leer el préstamo. */
    @Query("select p.libro.id from Prestamo p where p.id = :prestamoId")
    Optional<Long> findLibroIdByPrestamoId(@Param("prestamoId") Long prestamoId);
}
