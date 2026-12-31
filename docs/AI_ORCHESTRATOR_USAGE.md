# AI Orchestrator Service – Usage Guide

## Overview
The **AI Orchestrator Service** coordinates LLM calls via Spring AI and the Groq API, supports Server‑Sent Events (SSE) streaming, and enables tool calling (e.g., document search).

## Base URL
```
http://localhost:8081/api
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check (returns `HealthStatus`). |
| `POST` | `/stream` | Starts an SSE stream. Accepts `ChatRequest` JSON payload. |
| `GET` | `/stream/{id}` | Retrieves an existing stream by ID (optional). |

### `/stream` Request Payload
```json
{
  "model": "groq/llama3-70b",
  "messages": [
    {"role": "user", "content": "What is the capital of France?"}
  ],
  "tools": ["searchDocument"]
}
```
- **model** – Groq model identifier.
- **messages** – Chat history.
- **tools** – Optional list of tool names registered in `ToolRegistry`.

## Streaming Response
The endpoint returns an SSE stream where each event contains a JSON fragment:
```json
{
  "type": "content",
  "content": "Paris"
}
```
Tool calls are emitted as:
```json
{
  "type": "tool",
  "name": "searchDocument",
  "arguments": {"query":"Paris history"}
}
```

## Tool Registry
Tools are discovered via `ToolRegistry`. To add a new tool:
1. Implement `com.example.aiorchestrator.tool.Tool`.
2. Register the bean in `ToolRegistryConfig`.

## Error Handling
Errors are sent as SSE events with `type: "error"` and include a `code` and `message`. See `docs/ERROR_HANDLING.md` for details.

## Local Development
```bash
docker compose up -d ai-orchestrator-service
```
The service will be reachable at `http://localhost:8081`.

For more details see the OpenAPI spec in `services/ai-orchestrator-service/src/main/resources/openapi.yml`.
