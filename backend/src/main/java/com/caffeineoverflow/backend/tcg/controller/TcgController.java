package com.caffeineoverflow.backend.tcg.controller;

import com.caffeineoverflow.backend.tcg.model.Card;
import com.caffeineoverflow.backend.tcg.service.TcgService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tcg")
public class TcgController {

    public record FilterOption<T>(String name, T value) {
    }

    public record FiltersResponse(
            List<FilterOption<Integer>> rarity,
            List<FilterOption<Boolean>> exclusive,
            List<FilterOption<Integer>> period
    ) {
    }

    private final TcgService tcgService;

    public TcgController(TcgService tcgService) {
        this.tcgService = tcgService;
    }

    /** GET /api/v1/tcg/card -> { "card_list": [ ... ] } */
    @GetMapping("/card")
    public Map<String, Object> getAllCards(
            @RequestParam(name = "exclusive", required = false) Boolean exclusive,
            @RequestParam(name = "rarity", required = false) Integer rarity,
            @RequestParam(required = false) Integer period) {
        return Map.of("card_list", tcgService.getCards(exclusive, rarity, period));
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

    @GetMapping("/fight")
    public ResponseEntity<?> fight(
            @RequestParam int origin,
            @RequestParam int opponent,
            @RequestParam("origin_hp") int originHp,
            @RequestParam("opponent_hp") int opponentHp) {
        return ResponseEntity.ok(tcgService.fight(origin, opponent, originHp, opponentHp));
    }

    @GetMapping("/filters")
    public FiltersResponse getFilters() {
        List<FilterOption<Integer>> rarities = List.of(
                new FilterOption<>("Common", 1),
                new FilterOption<>("Uncommon", 2),
                new FilterOption<>("Rare", 3),
                new FilterOption<>("Epic", 4),
                new FilterOption<>("Legendary", 5)
        );

        List<FilterOption<Boolean>> exclusives = List.of(
                new FilterOption<>("Non-exclusive", false),
                new FilterOption<>("Exclusive", true)
        );

        List<FilterOption<Integer>> periods = List.of(
                new FilterOption<>("Past", 1),
                new FilterOption<>("Present", 2),
                new FilterOption<>("Future", 3)
        );

        return new FiltersResponse(rarities, exclusives, periods);
    }

    @GetMapping("/draw")
    public ResponseEntity<Card> drawCard(
            @RequestParam(name = "sessionId") int sessionId,
            @RequestParam(name = "period") int period
    ) {
        Card drawnCard = tcgService.drawCard(sessionId, period);
        return ResponseEntity.ok(drawnCard);
    }

    @GetMapping("/get-inventory")
    public ResponseEntity<List<Card>> getInventory(@RequestParam(name = "sessionId") int sessionId) {
        List<Card> inventory = tcgService.getInventory(sessionId);
        return ResponseEntity.ok(inventory);
    }

    @GetMapping("/get-tokens")
    public ResponseEntity<?> getTokens(
            @RequestParam(name = "sessionId") int sessionId
    ) {
        int tokens = tcgService.getTokens(sessionId);
        return ResponseEntity.ok(tokens);
    }

    @PostMapping("/add-token")
    public ResponseEntity<?> addToken(
            @RequestParam(name = "sessionId") int sessionId,
            @RequestParam(name = "amount", defaultValue = "1") int amount
    ) {
        int currentTokens = tcgService.addTokens(sessionId, amount);
        return ResponseEntity.ok(Map.of(
                "sessionId", sessionId,
                "tokens", currentTokens
        ));
    }
}
