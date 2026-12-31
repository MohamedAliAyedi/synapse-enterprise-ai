package com.example.aiorchestrator.tool;

import org.springframework.stereotype.Component;
import java.util.Map;

/**
 * Tool implementation that provides a simple document summarization capability.
 * <p>
 * In a real-world scenario this would delegate to a LLM (e.g., via the Groq API) to
 * generate a concise summary of the document's content. For the purpose of this
 * example the implementation returns a placeholder summary.
 * </p>
 */
@Component
public class SummarizeDocumentTool implements Tool {

    private static final String TOOL_NAME = "summarizeDocument";
    private static final String TOOL_DESCRIPTION = "Generates a concise summary for a given document ID.";

    public SummarizeDocumentTool() {
        // No‑arg constructor for Spring injection
    }

    @Override
    public String getName() {
        return TOOL_NAME;
    }

    @Override
    public String getDescription() {
        return TOOL_DESCRIPTION;
    }

    /**
     * Executes the summarization logic.
     *
     * @param input a {@link Map} containing the key "documentId" with the ID of the document to summarize.
     * @return a {@link String} containing the generated summary.
     */
    @Override
    public Object execute(Object input) {
        if (!(input instanceof Map)) {
            throw new IllegalArgumentException("Input must be a Map containing a 'documentId' key");
        }
        @SuppressWarnings("unchecked")
        Map<String, Object> params = (Map<String, Object>) input;
        Object docIdObj = params.get("documentId");
        if (docIdObj == null) {
            throw new IllegalArgumentException("Missing required parameter 'documentId'");
        }
        String documentId = docIdObj.toString();
        // TODO: Replace placeholder with actual LLM call via AiOrchestratorService or Groq client.
        return "Summary for document " + documentId + ": <placeholder summary>";
    }
}
