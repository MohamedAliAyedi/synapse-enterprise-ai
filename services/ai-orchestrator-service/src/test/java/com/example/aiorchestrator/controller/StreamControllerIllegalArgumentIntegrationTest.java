package com.example.aiorchestrator.controller;

import com.example.aiorchestrator.exception.ErrorResponse;
import com.example.aiorchestrator.service.AiOrchestratorService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.willThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration test for {@link StreamController} verifying that an {@link IllegalArgumentException}
 * thrown by the service layer is translated into a 400 Bad Request response with a proper
 * {@link ErrorResponse} JSON payload.
 */
@WebMvcTest(controllers = StreamController.class)
class StreamControllerIllegalArgumentIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AiOrchestratorService aiOrchestratorService;

    @Test
    @DisplayName("GET /stream with invalid prompt returns 400 with error payload")
    void whenInvalidPrompt_thenBadRequestReturned() throws Exception {
        // Arrange: service throws IllegalArgumentException for the given prompt
        willThrow(new IllegalArgumentException("Prompt cannot be empty"))
                .given(aiOrchestratorService).streamChat(anyString());

        // Act & Assert
        mockMvc.perform(get("/api/stream")
                        .param("prompt", "") // empty prompt triggers the error
                        .accept(MediaType.TEXT_EVENT_STREAM))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.message").value("Invalid request parameters."))
                .andExpect(jsonPath("$.detail").value("Prompt cannot be empty"));
    }
}
