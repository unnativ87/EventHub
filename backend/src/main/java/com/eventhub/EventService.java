package com.eventhub;

import java.util.*;
import java.time.*;
import com.fasterxml.jackson.databind.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class EventService {
        private final EventRepository events;
        private final RegistrationRepository regs;
        final ObjectMapper json;

        public EventService(EventRepository e, RegistrationRepository r, ObjectMapper j) {
                events = e;
                regs = r;
                json = j;
        }

        static void require(boolean ok, String message) {
                if (!ok)
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }

        JsonNode config(Event e) {
                try {
                        return json.readTree(e.configuration);
                } catch (Exception x) {
                        throw new IllegalStateException(x);
                }
        }

        Event owned(String id, String owner) {
                Event e = events.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
                if (!e.ownerId.equals(owner))
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND);
                return e;
        }

        Event publicEvent(String slug) {
                Event e = events.findBySlug(slug).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
                if (!e.published)
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND);
                return e;
        }

        Map<String, Object> view(Event e) {
                JsonNode c = config(e);
                Map<String, Long> seats = new LinkedHashMap<>();
                for (JsonNode t : c.path("tickets"))
                        seats.put(t.path("id").asText(), Math.max(0,
                                        t.path("capacity").asLong() - regs.countByEventIdAndTicketId(e.id, t.path("id").asText())));
                return Map.of("id", e.id, "slug", e.slug, "published", e.published, "closed", e.closed, "config", c,
                                "registered", regs.countByEventId(e.id), "seats", seats);
        }

        @Transactional
        public Map<String, Object> save(String id, String owner, JsonNode c) {
                require(c != null && c.isObject(), "Event configuration required");
                Event e;
                if (id == null) {
                        e = new Event();
                        e.id = UUID.randomUUID().toString();
                        e.ownerId = owner;
                } else {
                        e = events.locked(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
                        if (!e.ownerId.equals(owner))
                                throw new ResponseStatusException(HttpStatus.NOT_FOUND);
                }
                String name = c.path("name").asText().trim();
                require(!name.isEmpty() && name.length() <= 200, "Event name required");
                require(c.path("capacity").isIntegralNumber() && c.path("capacity").canConvertToInt() && c.path("capacity").asInt() > 0, "Positive event capacity required");
                require(c.path("tickets").isArray() && c.path("tickets").size() > 0, "At least one ticket required");
                Set<String> ids = new HashSet<>();
                for (JsonNode t : c.path("tickets")) {
                        require(!t.path("id").asText().isBlank() && t.path("id").asText().length() <= 200 && ids.add(t.path("id").asText())
                                        && !t.path("name").asText().isBlank() && t.path("capacity").isIntegralNumber() && t.path("capacity").canConvertToInt() && t.path("capacity").asInt() > 0, "Invalid ticket");
                        require(t.path("capacity").asLong() >= regs.countByEventIdAndTicketId(e.id, t.path("id").asText()),
                                        "Ticket capacity below registrations");
                }
                for (Registration r : regs.findByEventId(e.id))
                        require(ids.contains(r.ticketId), "Cannot remove used ticket");
                require(c.path("capacity").asLong() >= regs.countByEventId(e.id), "Capacity below registrations");
                require(c.path("fields").isArray(), "Fields required");
                Set<String> fields = new HashSet<>();
                for (JsonNode f : c.path("fields")) {
                        require(fields.add(f.path("id").asText()) && !f.path("id").asText().isBlank()
                                        && !f.path("label").asText().isBlank()
                                        && Set.of("text", "textarea", "email", "tel", "number", "select", "radio", "checkbox", "date")
                                                        .contains(f.path("type").asText()),
                                        "Invalid field");
                        String fieldType = f.path("type").asText();
                        if (Set.of("select", "radio", "checkbox").contains(fieldType)) {
                                require(f.path("options").isArray() && !f.path("options").isEmpty(), "Field options required");
                                Set<String> options = new HashSet<>();
                                for (JsonNode option : f.path("options"))
                                        require(option.isTextual() && !option.asText().isBlank() && options.add(option.asText()), "Invalid or duplicate option");
                        }
                }
                require(fields.containsAll(List.of("name", "email", "phone")), "Name, email and phone fields required");
                try {
                        LocalDate.parse(c.path("date").asText());
                        LocalDate.parse(c.path("registrationStart").asText());
                        require(!LocalDate.parse(c.path("registrationEnd").asText())
                                        .isBefore(LocalDate.parse(c.path("registrationStart").asText())), "Invalid registration dates");
                } catch (java.time.format.DateTimeParseException x) {
                        require(false, "Valid dates required");
                }
                e.name = name;
                e.eventDate = c.path("date").asText();
                if (e.slug == null)
                        e.slug = name.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "") + "-"
                                        + e.id.substring(0, 8);
                e.configuration = c.toString();
                return view(events.save(e));
        }

        @Transactional
        public Registration register(String slug, JsonNode body) {
                require(body != null && body.isObject(), "Registration body required");
                Event e = events.lockedBySlug(slug)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
                if (!e.published)
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND);
                require(!e.closed, "Registration closed");
                JsonNode c = config(e);
                LocalDate now = LocalDate.now(ZoneId.of("Asia/Kolkata"));
                require(!now.isBefore(LocalDate.parse(c.path("registrationStart").asText()))
                                && !now.isAfter(LocalDate.parse(c.path("registrationEnd").asText())), "Outside registration dates");
                String ticket = body.path("ticketId").asText();
                JsonNode t = null;
                for (JsonNode item : c.path("tickets"))
                        if (item.path("id").asText().equals(ticket))
                                t = item;
                require(t != null, "Invalid ticket");
                require(regs.countByEventId(e.id) < c.path("capacity").asLong()
                                && regs.countByEventIdAndTicketId(e.id, ticket) < t.path("capacity").asLong(), "Sold out");
                JsonNode a = body.path("answers");
                require(a.isObject(), "Answers required");
                var clean = json.createObjectNode();
                for (JsonNode f : c.path("fields")) {
                        String k = f.path("id").asText(), type = f.path("type").asText();
                        JsonNode v = a.path(k);
                        if (!v.isMissingNode() && !v.isNull())
                                require(type.equals("checkbox") ? v.isArray() :
                                                (v.isTextual() || (type.equals("number") && v.isNumber())), "Invalid answer type");
                        String s = v.asText("").trim();
                        boolean empty = v.isMissingNode() || v.isNull() || (v.isArray() ? v.isEmpty() : s.isEmpty());
                        require(!(f.path("required").asBoolean() || Set.of("name", "email", "phone").contains(k)) || !empty,
                                        "Required: " + f.path("label").asText());
                        if (empty)
                                continue;
                        require(v.toString().length() <= 5000, "Answer too long");
                        if (type.equals("email") || k.equals("email"))
                                require(s.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+") && s.length() <= 200, "Invalid email");
                        if (type.equals("tel") || k.equals("phone"))
                                require(s.matches("[+0-9 ()-]{7,20}") && s.replaceAll("[^0-9]", "").length() >= 7, "Invalid phone");
                        if (k.equals("name"))
                                require(s.length() <= 200, "Name too long");
                        if (type.equals("number"))
                                try {
                                        new java.math.BigDecimal(s);
                                } catch (Exception x) {
                                        require(false, "Invalid number");
                                }
                        if (type.equals("date"))
                                try {
                                        LocalDate.parse(s);
                                } catch (Exception x) {
                                        require(false, "Invalid date");
                                }
                        if (Set.of("select", "radio", "checkbox").contains(type)) {
                                Set<String> options = new HashSet<>();
                                for (JsonNode opt : f.path("options"))
                                        options.add(opt.asText());
                                if (type.equals("checkbox")) {
                                        require(v.isArray(), "Invalid choices");
                                        for (JsonNode opt : v)
                                                require(opt.isTextual() && options.contains(opt.asText()), "Invalid choice");
                                } else
                                        require(options.contains(s), "Invalid choice");
                        }
                        clean.set(k, v);
                }
                Registration r = new Registration();
                r.id = UUID.randomUUID().toString();
                r.eventId = e.id;
                r.ticketId = ticket;
                r.name = clean.path("name").asText();
                r.email = clean.path("email").asText();
                r.phone = clean.path("phone").asText();
                r.registeredAt = Instant.now().toString();
                r.answers = clean.toString();
                return regs.save(r);
        }

        @Transactional
        public void action(String id, String owner, String action) {
                Event e = events.locked(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
                if (!e.ownerId.equals(owner))
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND);
                switch (action) {
                case "publish" -> e.published = true;
                case "unpublish" -> e.published = false;
                case "close" -> e.closed = true;
                case "reopen" -> e.closed = false;
                case "delete" -> {
                        regs.deleteByEventId(id);
                        events.delete(e);
                        return;
                }
                default -> require(false, "Invalid action");
                }
                events.save(e);
        }

        public List<Map<String, Object>> listEvents(String ownerId) {
                return events.findByOwnerId(ownerId)
                        .stream()
                        .map(this::view)
                        .toList();
        }

        public List<Registration> listParticipants(String id, String ownerId) {
                owned(id, ownerId);
                return regs.findByEventId(id);
        }

        public Map<String, Object> getPublicPage(String slug) {
                return view(publicEvent(slug));
        }
}
