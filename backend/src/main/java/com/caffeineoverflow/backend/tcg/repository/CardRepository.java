package com.caffeineoverflow.backend.tcg.repository;

import com.caffeineoverflow.backend.tcg.model.Card;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Data access for the {@code cards} table, using plain SQL through JdbcClient.
 */
@Repository
public class CardRepository {

    private static final RowMapper<Card> CARD_MAPPER = (rs, rowNum) -> new Card(
            rs.getInt("id"),
            rs.getString("name"),
            rs.getInt("attack"),
            rs.getInt("hit_points"),
            rs.getInt("rarity"),
            rs.getBoolean("exclusive"),
            rs.getInt("period"),
            rs.getString("image_url"),
            rs.getString("description")
    );

    private final JdbcClient jdbc;

    public CardRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<Card> findAll() {
        return jdbc.sql("SELECT * FROM cards ORDER BY id")
                .query(CARD_MAPPER)
                .list();
    }

    public List<Card> findFiltered(Boolean exclusive, Integer rarity, Integer period) {
        StringBuilder sql = new StringBuilder("SELECT * FROM cards");
        List<String> conditions = new ArrayList<>();

        if (exclusive != null) {
            conditions.add("exclusive = :exclusive");
        }
        if (rarity != null) {
            conditions.add("rarity = :rarity");
        }
        if (period != null) {
            conditions.add("period = :period");
        }
        if (!conditions.isEmpty()) {
            sql.append(" WHERE ").append(String.join(" AND ", conditions));
        }
        sql.append(" ORDER BY id");

        JdbcClient.StatementSpec stmt = jdbc.sql(sql.toString());
        if (exclusive != null) {
            stmt = stmt.param("exclusive", exclusive ? 1 : 0, Types.INTEGER);
        }
        if (rarity != null) {
            stmt = stmt.param("rarity", rarity, Types.INTEGER);
        }
        if (period != null) {
            stmt = stmt.param("period", period, Types.INTEGER);
        }

        return stmt.query(CARD_MAPPER).list();
    }

    public Optional<Card> findById(int id) {
        return jdbc.sql("SELECT * FROM cards WHERE id = :id")
                .param("id", id)
                .query(CARD_MAPPER)
                .optional();
    }

    public List<Card> findBySessionId(int sessionId) {
        return jdbc.sql("""
                    SELECT c.id, c.name, c.attack, c.hit_points, c.rarity, c.exclusive, c.period, c.image_url, c.description
                    FROM cards c
                    INNER JOIN session_cards sc ON sc.card_id = c.id
                    WHERE sc.session_id = :sessionId
                    ORDER BY c.id ASC
                    """)
                .param("sessionId", sessionId)
                .query(CARD_MAPPER)
                .list();
    }

    public List<Card> findAvailableForDraw(int sessionId, int period) {
        return jdbc.sql("""
                    SELECT c.*
                    FROM cards c
                    WHERE c.exclusive = 0
                      AND c.period = :period
                      AND c.rarity BETWEEN 1 AND 5
                      AND NOT EXISTS (
                          SELECT 1
                          FROM session_cards sc
                          WHERE sc.session_id = :sessionId
                            AND sc.card_id = c.id
                      )
                    ORDER BY c.rarity ASC, c.id ASC
                    """)
                .param("sessionId", sessionId)
                .param("period", period)
                .query(CARD_MAPPER)
                .list();
    }

    public void addCardToSession(int sessionId, int cardId) {
        jdbc.sql("""
                    INSERT INTO session_cards (session_id, card_id)
                    VALUES (:sessionId, :cardId)
                    """)
                .param("sessionId", sessionId)
                .param("cardId", cardId)
                .update();
    }

    /** Inserts a card and returns it with its generated id. */
    public Card insert(Card card) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.sql("""
                        INSERT INTO cards (name, attack, hit_points, rarity, exclusive, period, image_url, description)
                        VALUES (:name, :attack, :hitPoints, :rarity, :exclusive, :period, :imageUrl, :description)
                        """)
                .param("name", card.name())
                .param("attack", card.attack())
                .param("hitPoints", card.hitPoints())
                .param("rarity", card.rarity())
                .param("exclusive", card.exclusive() ? 1 : 0)
                .param("period", card.period())
                .param("imageUrl", card.imageUrl())
                .param("description", card.description() == null ? "" : card.description())
                .update(keyHolder);
        int id = keyHolder.getKey().intValue();
        return new Card(id, card.name(), card.attack(), card.hitPoints(),
                card.rarity(), card.exclusive(), card.period(), card.imageUrl(), card.description());
    }

    /** Returns true if a row was deleted. */
    public boolean deleteById(int id) {
        return jdbc.sql("DELETE FROM cards WHERE id = :id")
                .param("id", id)
                .update() > 0;
    }
}
