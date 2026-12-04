package com.caffeineoverflow.backend.tcg.service;

import com.caffeineoverflow.backend.tcg.model.Card;
import com.caffeineoverflow.backend.tcg.repository.CardRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class TcgService {

    private final CardRepository cardRepository;

    public TcgService(CardRepository cardRepository) {
        this.cardRepository = cardRepository;
    }

    public List<Card> getAllCards() {
        return cardRepository.findAll();
    }

    public List<Card> getCards(Boolean exclusive, Integer rarity, Integer period) {
        if (rarity != null && rarity < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La rareté ne peut pas être négative."
            );
        }
        if (period != null && (period < 1 || period > 3)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La période doit valoir 1 (Past), 2 (Present) ou 3 (Future)."
            );
        }
        return cardRepository.findFiltered(exclusive, rarity, period);
    }

    public Optional<Card> getCard(int id) {
        return cardRepository.findById(id);
    }

    public Card createCard(Card card) {
        return cardRepository.insert(card);
    }

    public boolean deleteCard(int id) {
        return cardRepository.deleteById(id);
    }

    public Map<String, Integer> fight(int originId, int opponentId,
                                      int currentOriginHp, int currentOpponentHp) {
        if (currentOriginHp < 0 || currentOpponentHp < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Les points de vie courants ne peuvent pas être négatifs."
            );
        }

        Card origin = cardRepository.findById(originId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Carte origin introuvable avec l'id " + originId));

        cardRepository.findById(opponentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Carte opponent introuvable avec l'id " + opponentId));

        if (currentOriginHp == 0) {
            return Map.of(
                    "hit_points_origin", 0,
                    "hit_points_opponent", currentOpponentHp
            );
        }

        int remainingOpponentHp = Math.max(0, currentOpponentHp - origin.attack());

        return Map.of(
                "hit_points_origin", currentOriginHp,
                "hit_points_opponent", remainingOpponentHp
        );
    }
    private void validatePeriod(int period) {
        if (period < 1 || period > 3) {
            throw new IllegalArgumentException("La période doit valoir 1 (Past), 2 (Present) ou 3 (Future).");
        }
    }
}
