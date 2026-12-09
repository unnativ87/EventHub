package com.eventhub;

import jakarta.persistence.*;

@Entity
@Table(
    name = "eh_registrations",
    indexes = {
        @Index(
            name = "eh_reg_event_idx",
            columnList = "event_id"
        ),
        @Index(
            name = "eh_reg_ticket_idx",
            columnList = "event_id,ticket_id"
        )
    }
)
public class Registration {

    @Id
    public String id;

    @Column(name = "event_id", nullable = false)
    public String eventId;

    @Column(name = "ticket_id")
    public String ticketId;

    public String name, email, phone, registeredAt;

    @Lob
    public String answers;
}