package com.caffeineoverflow.backend.tcg.controller;

import com.caffeineoverflow.backend.tcg.model.Card;
import com.caffeineoverflow.backend.tcg.service.TcgService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/tcg")
public class TcgController {

    private final TcgService tcgService;

    public TcgController(TcgService tcgService) {
        this.tcgService = tcgService;
    }

    @GetMapping("/ok")
    public ResponseEntity<?> healthCheck() {
        return ResponseEntity.ok("OK");
    }

    /** GET /api/v1/tcg/card -> { "card_list": [ ... ] } */
    @GetMapping("/card")
    public Map<String, Object> getAllCards() {
        return Map.of("card_list", tcgService.getAllCards());
    }

    /** GET /api/v1/tcg/card/{id} -> a single card, or 404 */
    @GetMapping("/card/{id}")
    public ResponseEntity<Card> getCard(@PathVariable int id) {
        return tcgService.getCard(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /** POST /api/v1/tcg/card with a JSON card body (id is ignored) -> 201 + created card */
    @PostMapping("/card")
    public ResponseEntity<Card> createCard(@RequestBody Card card) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tcgService.createCard(card));
    }

    /** DELETE /api/v1/tcg/card/{id} -> 204, or 404 */
    @DeleteMapping("/card/{id}")
    public ResponseEntity<Void> deleteCard(@PathVariable int id) {
        return tcgService.deleteCard(id)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }
}
