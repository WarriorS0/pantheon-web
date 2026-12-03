package com.caffeineoverflow.backend.session.controller;

import com.caffeineoverflow.backend.session.model.Session;
import com.caffeineoverflow.backend.session.service.SessionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    @GetMapping("/create-session")
    public ResponseEntity<Session> createSession() {
        Session created = sessionService.createSession();
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/get-session")
    public ResponseEntity<Void> getSession(@RequestParam(name = "id") int id) {
        if (sessionService.sessionExists(id)) {
            return ResponseEntity.status(HttpStatus.CREATED).build();
        }
        return ResponseEntity.notFound().build();
    }
}