
package com.sample.lyra.ai;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

@Component
public class AiApiClient {

    @Value("${lyra.ai.api-key:}")
    private String apiKey;

    @Value("${lyra.ai.model:gpt-4o-mini}")
    private String model;

    private final RestTemplate restTemplate = new RestTemplate();

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String generateResponse(String prompt, String message) {

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                "OpenAI API key is not configured."
            );
        }

        try {

            String url =
                "https://api.openai.com/v1/chat/completions";

            HttpHeaders headers = new HttpHeaders();

            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            ObjectNode requestBody =
                objectMapper.createObjectNode();

            requestBody.put("model", model);

            ArrayNode messages =
                requestBody.putArray("messages");

            ObjectNode systemMessage = messages.addObject();
            systemMessage.put("role", "system");
            systemMessage.put("content", prompt);

            ObjectNode userMessage = messages.addObject();
            userMessage.put("role", "user");
            userMessage.put("content", message);

            requestBody.put("max_completion_tokens", 700);

            HttpEntity<ObjectNode> entity =
                new HttpEntity<>(requestBody, headers);

            ResponseEntity<JsonNode> response =
                restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    JsonNode.class
                );

            JsonNode responseBody = response.getBody();

            String answer = responseBody
                .path("choices")
                .path(0)
                .path("message")
                .path("content")
                .asText();

            if (answer == null || answer.isBlank()) {
                throw new IllegalStateException(
                    "AI returned an empty response."
                );
            }

            return answer;

        } catch (Exception e) {

            throw new RuntimeException(
                "Failed to communicate with AI API: "
                + e.getMessage(), e
            );
        }
    }
}
