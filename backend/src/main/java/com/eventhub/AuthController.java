package com.eventhub;

import java.util.*;
import java.time.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
        private final OrganizationRepository repo;
        private final BCryptPasswordEncoder bcrypt;
        private final JwtEncoder jwt;

        public AuthController(OrganizationRepository repo, BCryptPasswordEncoder bcrypt, JwtEncoder jwt) {
                this.repo = repo;
                this.bcrypt = bcrypt;
                this.jwt = jwt;
        }

        private static String value(Map<String, String> body, String key) {
                return Objects.toString(body.get(key), "");
        }

        @PostMapping("/signup")
        public Map<String, Object> signup(@RequestBody Map<String, String> b) {
                String email = value(b, "email").trim().toLowerCase(Locale.ROOT), p = value(b, "password");
                if (!email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+") || email.length() > 200 || p.length() < 8
                                || p.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
                                || value(b, "name").isBlank() || value(b, "name").trim().length() > 200)
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "Valid name, email and password (8+ characters) required");
                String phone = value(b, "phone").trim();
                if (!phone.isEmpty() && (!phone.matches("[+0-9 ()-]{7,20}")
                                || phone.replaceAll("[^0-9]", "").length() < 7))
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid phone");
                if (repo.findByEmail(email).isPresent())
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
                Organization o = new Organization();
                o.id = UUID.randomUUID().toString();
                o.email = email;
                o.name = value(b, "name").trim();
                o.phone = phone;
                o.description = b.get("description");
                o.logo = b.get("logo");
                o.passwordHash = bcrypt.encode(p);
                repo.save(o);
                return token(o);
        }

        @PostMapping("/login")
        public Map<String, Object> login(@RequestBody Map<String, String> b) {
                String password = value(b, "password");
                if (password.isEmpty() || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
                        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
                Organization o = repo.findByEmail(value(b, "email").trim().toLowerCase(Locale.ROOT))
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
                if (!bcrypt.matches(password, o.passwordHash))
                        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
                return token(o);
        }

        private Map<String, Object> token(Organization o) {
                Instant now = Instant.now();
                JwtClaimsSet claims = JwtClaimsSet.builder().subject(o.id).issuedAt(now).expiresAt(now.plusSeconds(28800))
                                .build();
                return Map.of("token", jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                                .getTokenValue(), "name", o.name);
        }
}
