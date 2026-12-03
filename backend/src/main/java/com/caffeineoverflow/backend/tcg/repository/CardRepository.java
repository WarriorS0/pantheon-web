package com.caffeineoverflow.backend.tcg.repository;

import com.caffeineoverflow.backend.tcg.model.Card;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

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

    public Optional<Card> findById(int id) {
        return jdbc.sql("SELECT * FROM cards WHERE id = :id")
                .param("id", id)
                .query(CARD_MAPPER)
                .optional();
    }

    /** Inserts a card and returns it with its generated id. */
    public Card insert(Card card) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.sql("""
                        INSERT INTO cards (name, attack, hit_points, rarity, image_url, description)
                        VALUES (:name, :attack, :hitPoints, :rarity, :imageUrl, :description)
                        """)
                .param("name", card.name())
                .param("attack", card.attack())
                .param("hitPoints", card.hitPoints())
                .param("rarity", card.rarity())
                .param("imageUrl", card.imageUrl())
                .param("description", card.description() == null ? "" : card.description())
                .update(keyHolder);
        int id = keyHolder.getKey().intValue();
        return new Card(id, card.name(), card.attack(), card.hitPoints(),
                card.rarity(), card.imageUrl(), card.description());
    }

    /** Returns true if a row was deleted. */
    public boolean deleteById(int id) {
        return jdbc.sql("DELETE FROM cards WHERE id = :id")
                .param("id", id)
                .update() > 0;
    }
}
