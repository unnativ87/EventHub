package com.eventhub;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationRepository extends JpaRepository<Organization, String> {
	Optional<Organization> findByEmail(String email);
}
