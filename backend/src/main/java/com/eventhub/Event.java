package com.eventhub;

import jakarta.persistence.*;

@Entity
@Table(name = "eh_events")
public class Event {
	@Id
	public String id;
	@Column(nullable = false)
	public String ownerId;
	@Column(unique = true, nullable = false)
	public String slug;
	public String name, eventDate;
	public boolean published, closed;
	@Lob
	public String configuration;
}
