package com.eventhub;

import java.util.*;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.http.*;

@RestController
@RequestMapping("/api")
public class EventController {
	final EventService service;
	final JavaMailSender mail;
	final boolean enabled;
	final String sender;

	public EventController(EventService s, JavaMailSender m, @Value("${app.mail-enabled}") boolean enabled,
			@Value("${spring.mail.username}") String sender) {
		service = s;
		mail = m;
		this.enabled = enabled;
		this.sender = sender;
	}

	@GetMapping("/events")
	public List<Map<String, Object>> list(@AuthenticationPrincipal Jwt j) {
		return service.listEvents(j.getSubject());
	}

	@PostMapping("/events")
	public Map<String, Object> create(@AuthenticationPrincipal Jwt j, @RequestBody JsonNode c) {
		return service.save(null, j.getSubject(), c);
	}

	@PutMapping("/events/{id}")
	public Map<String, Object> update(@AuthenticationPrincipal Jwt j, @PathVariable String id,
			@RequestBody JsonNode c) {
		return service.save(id, j.getSubject(), c);
	}

	@PostMapping("/events/{id}/{action}")
	public void action(@AuthenticationPrincipal Jwt j, @PathVariable String id, @PathVariable String action) {
		service.action(id, j.getSubject(), action);
	}

	@GetMapping("/events/{id}/participants")
	public List<Registration> participants(@AuthenticationPrincipal Jwt j, @PathVariable String id) {
		return service.listParticipants(id, j.getSubject());
	}

	@GetMapping("/public/{slug}")
	public Map<String, Object> page(@PathVariable String slug) {
		return service.getPublicPage(slug);
	}

	@PostMapping("/public/{slug}/register")
	public Map<String, Object> register(@PathVariable String slug, @RequestBody JsonNode b) {
		Registration r = service.register(slug, b);
		boolean sent = false;
		if (enabled)
			try {
				SimpleMailMessage msg = new SimpleMailMessage();
				msg.setFrom(sender);
				msg.setTo(r.email);
				msg.setSubject("EventHub registration confirmed");
				msg.setText("Your registration ID: " + r.id);
				mail.send(msg);
				sent = true;
			} catch (Exception ex) {
				org.slf4j.LoggerFactory.getLogger(getClass()).warn("Confirmation email failed for registration {}",
						r.id);
			}
		return Map.of("registrationId", r.id, "emailSent", sent);
	}
}
