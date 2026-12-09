package com.eventhub;

import jakarta.persistence.*;

@Entity
@Table(
    name = "eh_events",
    indexes = {
        @Index(
            name = "eh_event_owner_idx",
            columnList = "owner_id"
        )
    }
)
public class Event {

    @Id
    public String id;

    @Column(name = "owner_id", nullable = false)
    public String ownerId;

    @Column(unique = true, nullable = false)
    public String slug;

    public String name, eventDate;

    public boolean published, closed;

    @Lob
    public String configuration;
}