package pe.edu.upeu.bibliotech.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.edu.upeu.bibliotech.model.Libro;

import java.util.Optional;

public interface LibroRepository extends JpaRepository<Libro, Long> {
    boolean existsByIsbn(String isbn);

    /**
     * Lee el libro con bloqueo pesimista (SELECT ... FOR UPDATE).
     * Hallazgo R1 (JMeter): sin bloqueo, préstamos y devoluciones concurrentes sobre el mismo
     * libro leían el mismo valor de ejemplares y se perdían actualizaciones.
     * Con el bloqueo, las transacciones sobre un mismo libro se serializan.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Libro l where l.id = :id")
    Optional<Libro> findByIdParaActualizar(@Param("id") Long id);
}
