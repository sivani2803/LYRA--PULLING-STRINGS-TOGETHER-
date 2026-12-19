
package com.sample.lyra.ai;

import org.springframework.stereotype.Service;

@Service
public class AiService {

    private final AiApiClient aiApiClient;

    private final AiContextBuilder contextBuilder;

    private final AiPromptBuilder promptBuilder;

    public AiService(
            AiApiClient aiApiClient,
            AiContextBuilder contextBuilder,
            AiPromptBuilder promptBuilder) {

        this.aiApiClient = aiApiClient;
        this.contextBuilder = contextBuilder;
        this.promptBuilder = promptBuilder;
    }

    public AiResponse getAiResponse(
            String role, AiRequest request) {

        if (request == null ||
            request.getMessage() == null ||
            request.getMessage().isBlank()) {

            throw new IllegalArgumentException(
                "Message cannot be empty."
            );
        }

        String normalizedRole = role.toUpperCase();

        String context =
            contextBuilder.buildContext(normalizedRole);

        String prompt =
            promptBuilder.buildPrompt(
                normalizedRole,
                context
            );

        String reply =
            aiApiClient.generateResponse(
                prompt,
                request.getMessage()
            );

        return new AiResponse(
            normalizedRole,
            reply
        );
    }
}
