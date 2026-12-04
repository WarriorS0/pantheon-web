package com.caffeineoverflow.backend.tcg.model;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * A TCG card, mirroring one row of the {@code cards} table.
 * JSON field names follow entrypoint.md (snake_case).
 */
public record Card(
        Integer id,
        String name,
        int attack,
        @JsonProperty("hit_points") int hitPoints,
        int rarity,
        boolean exclusive,
        int period,
        @JsonProperty("image_url") String imageUrl,
        String description
) {
}
