package com.example.aiorchestrator.controller;

import org.springframework.http.MediaType;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.example.aiorchestrator.service.AiOrchestratorService;
import reactor.core.publisher.Flux;

/**
 * REST controller that streams AI responses to the client using Server‑Sent Events (SSE).
 *
 * <p>Fix: The endpoint now explicitly declares {@code produces = MediaType.TEXT_EVENT_STREAM_VALUE}
 * to ensure Spring sets the correct {@code Content‑Type: text/event-stream} header. Without this
 * header many browsers and the Angular SSE client ignore the stream, causing the UI to never
 * receive updates.
 */
@RestController
public class StreamController {

    private final AiOrchestratorService orchestratorService;

    public StreamController(AiOrchestratorService orchestratorService) {
        this.orchestratorService = orchestratorService;
    }

    /**
     * Streams the AI model's response for the given {@code prompt}.
     *
     * @param prompt the user prompt sent to the model
     * @return a {@link Flux} of {@link ServerSentEvent} containing the streamed text chunks
     */
    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<String>> stream(@RequestParam String prompt) {
        return orchestratorService.streamResponse(prompt)
                .map(chunk -> ServerSentEvent.builder(chunk).build())
                .onErrorResume(e -> Flux.just(
                        ServerSentEvent.<String>builder()
                                .event("error")
                                .data(e.getMessage())
                                .build()
                ));
    }
}
