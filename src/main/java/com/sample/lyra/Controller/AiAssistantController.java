package com.sample.lyra.Controller;

import com.sample.lyra.dto.AiChatRequest;
import com.sample.lyra.dto.AiChatResponse;

import com.sample.lyra.service.AiAssistantService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/ai")
public class AiAssistantController {

    private final AiAssistantService aiAssistantService;

    public AiAssistantController(
            AiAssistantService aiAssistantService) {

        this.aiAssistantService = aiAssistantService;
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponse> chat(

            @Valid @RequestBody AiChatRequest request,

            Authentication authentication) {

        return ResponseEntity.ok(
                aiAssistantService.chat(
                        authentication.getName(),
                        request
                )
        );
    }
}