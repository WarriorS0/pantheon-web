package com.caffeineoverflow.backend.tcg.controller;

import com.caffeineoverflow.backend.tcg.service.TcgService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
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
}
