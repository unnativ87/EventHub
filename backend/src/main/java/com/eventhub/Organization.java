package com.eventhub;

import jakarta.persistence.*;

@Entity
@Table(name = "eh_organizations")
public class Organization {
	@Id
	public String id;
	@Column(nullable = false, unique = true)
	public String email;
	public String name, phone, passwordHash;
	@Lob
	public String description;
	@Lob
	public String logo;
}
