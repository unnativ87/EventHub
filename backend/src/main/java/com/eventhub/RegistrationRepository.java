package com.eventhub;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RegistrationRepository extends JpaRepository<Registration, String> {
	List<Registration> findByEventId(String eventId);

	long countByEventId(String eventId);

	long countByEventIdAndTicketId(String eventId, String ticketId);

	void deleteByEventId(String eventId);
}
