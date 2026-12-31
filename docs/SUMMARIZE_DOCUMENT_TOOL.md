# SummarizeDocumentTool

The `SummarizeDocumentTool` is a built‑in tool of the AI Orchestrator service that generates a concise summary of a given document using the Groq LLM.

## Purpose
- Provide a quick overview of large documents.
- Reduce token usage for downstream processing.
- Expose via the streaming `/api/v1/stream` endpoint with tool calling.

## API Integration

When the orchestrator receives a request with `tool: "summarizeDocument"` the tool is invoked.

### Request payload (JSON)

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Summarize the following document..."
    }
  ],
  "tools": [
    {
      "name": "summarizeDocument",
      "description": "Summarizes a plain‑text document.",
      "parameters": {
        "type": "object",
        "properties": {
          "document": {
            "type": "string",
            "description": "The full text to be summarized."
          },
          "maxLength": {
            "type": "integer",
            "description": "Maximum number of characters for the summary.",
            "default": 500
          }
        },
        "required": ["document"]
      }
    }
  ]
}
```

### Streaming response (SSE)

The orchestrator streams partial LLM output. When the tool finishes, a final event with `toolResult` is emitted:

```
event: toolResult
data: {"tool":"summarizeDocument","output":"<summary text>"}
```

## Implementation details
- Located at `services/ai-orchestrator-service/src/main/java/com/example/aiorchestrator/tool/SummarizeDocumentTool.java`.
- Uses `GroqChatModel` via Spring AI.
- Registers itself in `ToolRegistry` via `ToolRegistryConfig`.

## Example usage (cURL)

```bash
curl -N -X POST http://localhost:8080/api/v1/stream \
  -H "Content-Type: application/json" \
  -d @summarize-request.json
```

where `summarize-request.json` contains the payload above.

## Testing

Integration tests are located in `services/ai-orchestrator-service/src/test/java/com/example/aiorchestrator/tool/SummarizeDocumentToolTest.java`.

---

For more details on the overall streaming API, see `docs/STREAMING_API.md`.
