package com.caffeineoverflow.backend.session.repository;

import com.caffeineoverflow.backend.session.model.Session;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class SessionRepository {

    private final JdbcClient jdbc;

    public SessionRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Session create() {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.sql("INSERT INTO session DEFAULT VALUES")
                .update(keyHolder);

        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Impossible de récupérer l'id généré pour la session créée.");
        }

        return new Session(key.intValue());
    }

    public boolean existsById(int id) {
        Integer count = jdbc.sql("SELECT COUNT(*) FROM session WHERE id = :id")
                .param("id", id)
                .query(Integer.class)
                .single();
        return count != null && count > 0;
    }

    public Optional<Integer> findTokensById(int sessionId) {
        return jdbc.sql("""
                    SELECT tokens
                    FROM session
                    WHERE id = :sessionId
                    """)
                .param("sessionId", sessionId)
                .query(Integer.class)
                .optional();
    }

    public int consumeToken(int sessionId) {
        return jdbc.sql("""
                    UPDATE session
                    SET tokens = tokens - 1
                    WHERE id = :sessionId AND tokens > 0
                    """)
                .param("sessionId", sessionId)
                .update();
    }

    public int addTokens(int sessionId, int amount) {
        return jdbc.sql("""
                    UPDATE session
                    SET tokens = tokens + :amount
                    WHERE id = :sessionId
                    """)
                .param("sessionId", sessionId)
                .param("amount", amount)
                .update();
    }
}