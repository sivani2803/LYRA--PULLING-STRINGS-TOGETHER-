
package com.sample.lyra.ai;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:3000")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    public ResponseEntity<AiResponse> chat(
            @RequestBody AiRequest request,
            Authentication authentication) {

        if (authentication == null ||
            !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Please login first."
            );
        }

        String role = getUserRole(authentication);

        try {

            AiResponse response =
                aiService.getAiResponse(role, request);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                e.getMessage()
            );

        } catch (Exception e) {

            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Unable to generate AI response."
            );
        }
    }

    private String getUserRole(
            Authentication authentication) {

        for (GrantedAuthority authority :
                authentication.getAuthorities()) {

            String role = authority.getAuthority()
                .toUpperCase();

            if (role.contains("ADMIN")) {
                return "ADMIN";
            }

            if (role.contains("PARTNER")) {
                return "PARTNER";
            }

            if (role.contains("COORDINATOR")) {
                return "COORDINATOR";
            }

            if (role.contains("VOLUNTEER")) {
                return "VOLUNTEER";
            }
        }

        throw new ResponseStatusException(
            HttpStatus.FORBIDDEN,
            "No supported LYRA role found."
        );
    }
}
