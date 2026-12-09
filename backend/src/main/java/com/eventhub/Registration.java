package com.eventhub;

import jakarta.persistence.*;

@Entity
@Table(name = "eh_registrations", indexes = @Index(name = "eh_reg_event_idx", columnList = "event_id"))
public class Registration {
	@Id
	public String id;
	@Column(name = "event_id", nullable = false)
	public String eventId;
	public String ticketId, name, email, phone, registeredAt;
	@Lob
	public String answers;
}
