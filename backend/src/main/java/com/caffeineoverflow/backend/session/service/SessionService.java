package com.caffeineoverflow.backend.session.service;

import com.caffeineoverflow.backend.session.model.Session;
import com.caffeineoverflow.backend.session.repository.SessionRepository;
import org.springframework.stereotype.Service;

@Service
public class SessionService {

    private final SessionRepository sessionRepository;

    public SessionService(SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    public Session createSession() {
        return sessionRepository.create();
    }

    public boolean sessionExists(int id) {
        return sessionRepository.existsById(id);
    }
}