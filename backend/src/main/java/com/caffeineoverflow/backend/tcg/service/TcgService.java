package com.caffeineoverflow.backend.tcg.service;

import com.caffeineoverflow.backend.tcg.model.Card;
import com.caffeineoverflow.backend.tcg.repository.CardRepository;
import org.springframework.stereotype.Service;

import java.util.List;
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

    public Optional<Card> getCard(int id) {
        return cardRepository.findById(id);
    }

    public Card createCard(Card card) {
        return cardRepository.insert(card);
    }

    public boolean deleteCard(int id) {
        return cardRepository.deleteById(id);
    }
}
