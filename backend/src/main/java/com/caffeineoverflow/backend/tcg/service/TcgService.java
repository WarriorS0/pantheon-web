package com.caffeineoverflow.backend.tcg.service;

import com.caffeineoverflow.backend.session.repository.SessionRepository;
import com.caffeineoverflow.backend.tcg.model.Card;
import com.caffeineoverflow.backend.tcg.repository.CardRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class TcgService {

    private final CardRepository cardRepository;
    private final SessionRepository sessionRepository;

    public TcgService(CardRepository cardRepository, SessionRepository sessionRepository) {
        this.cardRepository = cardRepository;
        this.sessionRepository = sessionRepository;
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

    public List<Card> getInventory(int sessionId) {
        if (!sessionRepository.existsById(sessionId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Session introuvable ou interdite : " + sessionId
            );
        }
        return cardRepository.findBySessionId(sessionId);
    }

    public Card createCard(Card card) {
        return cardRepository.insert(card);
    }

    public boolean deleteCard(int id) {
        return cardRepository.deleteById(id);
    }

    private int pickRarity(List<Integer> availableRarities) {
        int size = availableRarities.size();
        if (size == 1) {
            return availableRarities.get(0);
        }

        double roll = ThreadLocalRandom.current().nextDouble(); // [0.0, 1.0)
        double cumulative = 0.0;
        double currentShare = 0.5;

        for (int i = 0; i < size - 1; i++) {
            cumulative += currentShare;
            if (roll < cumulative) {
                return availableRarities.get(i);
            }
            currentShare /= 2.0;
        }

        return availableRarities.get(size - 1);
    }

    public int getTokens(int sessionId) {
        return sessionRepository.findTokensById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Session introuvable ou interdite : " + sessionId
                ));
    }

    @Transactional
    public Card drawCard(int sessionId, int period) {
        if (period < 1 || period > 3) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La période doit valoir 1 (Past), 2 (Present) ou 3 (Future)."
            );
        }

        if (!sessionRepository.existsById(sessionId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Session introuvable ou interdite : " + sessionId
            );
        }

        List<Card> availableCards = cardRepository.findAvailableForDraw(sessionId, period);
        if (availableCards.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Plus aucune carte disponible pour la session " + sessionId + " et la période " + period
            );
        }

        int consumed = sessionRepository.consumeToken(sessionId);
        if (consumed == 0) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Aucun token disponible pour la session : " + sessionId
            );
        }

        TreeMap<Integer, List<Card>> byRarity = new TreeMap<>();
        for (Card card : availableCards) {
            byRarity.computeIfAbsent(card.rarity(), k -> new ArrayList<>()).add(card);
        }

        int chosenRarity = pickRarity(new ArrayList<>(byRarity.keySet()));
        List<Card> pool = byRarity.get(chosenRarity);
        Card drawnCard = pool.get(ThreadLocalRandom.current().nextInt(pool.size()));

        cardRepository.addCardToSession(sessionId, drawnCard.id());
        return drawnCard;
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

    @Transactional
    public int addTokens(int sessionId, int amount) {
        if (amount <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le nombre de tokens à ajouter doit être strictement positif."
            );
        }

        int updated = sessionRepository.addTokens(sessionId, amount);
        if (updated == 0) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Session introuvable ou interdite : " + sessionId
            );
        }

        return sessionRepository.findTokensById(sessionId).orElse(0);
    }
}
