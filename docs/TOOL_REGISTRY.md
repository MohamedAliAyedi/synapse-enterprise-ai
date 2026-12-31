# Tool Registry

The **Tool Registry** is a core component of the AI Orchestrator Service that manages the lifecycle and discovery of *tools* that can be invoked by the LLM during a conversation. A *tool* is a small, stateless, domain‑specific operation that can be called with a JSON payload and returns a JSON response. The registry keeps a map of tool names to their implementation and exposes a simple API for the orchestrator to look up and execute a tool.

## Tool Definition

```java
public interface Tool {
    /**
     * Unique name of the tool used by the LLM to reference it.
     */
    String name();

    /**
     * Human‑readable description of what the tool does.
     */
    String description();

    /**
     * The JSON schema of the input parameters.
     */
    String inputSchema();

    /**
     * The JSON schema of the output.
     */
    String outputSchema();

    /**
     * Execute the tool with the provided input.
     */
    Object execute(Object input);
}
```

A tool implementation must be a Spring component so that it can be auto‑registered.

## Registering a Tool

Tools are registered automatically via the `ToolRegistry` bean. When a new `Tool` bean is present in the application context, it is added to the registry on startup.

```java
@Component
public class SearchDocumentTool implements Tool {
    // Implementation omitted for brevity
}
```

If you need to register a tool programmatically (e.g., from a configuration class), you can do so in `ToolRegistryConfig`:

```java
@Configuration
public class ToolRegistryConfig {
    @Bean
    public ToolRegistry toolRegistry(List<Tool> tools) {
        ToolRegistry registry = new ToolRegistry();
        tools.forEach(registry::registerTool);
        return registry;
    }
}
```

## Using the Registry in the Orchestrator

The `AiOrchestratorService` retrieves a tool by name and executes it:

```java
public Object callTool(String toolName, Object payload) {
    Tool tool = toolRegistry.getTool(toolName)
            .orElseThrow(() -> new IllegalArgumentException("Unknown tool: " + toolName));
    return tool.execute(payload);
}
```

## Exposed API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/tools` | `GET` | Returns a list of registered tools with their metadata (name, description, schemas). |
| `/tools/{name}` | `GET` | Returns the metadata for a single tool. |
| `/tools/{name}/invoke` | `POST` | Invokes the tool with the provided JSON payload. The request body must match the tool’s `inputSchema`. The response will be the tool’s output. |

> **Note**: The `/tools` endpoints are currently internal and not exposed publicly. They are intended for debugging and tooling purposes. If you wish to expose them, add the appropriate security configuration.

## Example: Invoking `SearchDocumentTool`

```bash
curl -X POST \
  http://localhost:8080/tools/search-document/invoke \
  -H "Content-Type: application/json" \
  -d '{"query": "synapse architecture", "maxResults": 5}'
```

**Response**

```json
{
  "results": [
    {
      "id": "doc-123",
      "title": "Synapse Enterprise AI",
      "snippet": "..."
    },
    ...
  ]
}
```

## Adding a New Tool

1. Create a new class that implements `Tool` and annotate it with `@Component`.
2. Provide the required metadata (name, description, schemas).
3. Implement the `execute` method.
4. The tool will be automatically registered.

## Troubleshooting

- **Tool not found**: Ensure the tool bean is loaded and the name matches exactly.
- **Schema validation errors**: The payload must conform to the `inputSchema`. Use JSON Schema validators to check.

---

For more details on the AI Orchestrator Service, see the [AI Orchestrator API documentation](./AI_ORCHESTRATOR_API.md) and the [Usage guide](./AI_ORCHESTRATOR_USAGE.md).
