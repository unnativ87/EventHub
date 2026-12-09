package com.eventhub;

import java.util.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface EventRepository
        extends JpaRepository<Event, String> {

    List<Event> findByOwnerId(String ownerId);

    Optional<Event> findBySlug(String slug);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Event e where e.id = :id")
    Optional<Event> locked(@Param("id") String id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Event e where e.slug = :slug")
    Optional<Event> lockedBySlug(@Param("slug") String slug);
}