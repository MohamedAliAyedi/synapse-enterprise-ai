package com.example.aiorchestrator.tool;

import java.util.Collection;
import java.util.Collections;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Registry for {@link Tool} implementations.
 *
 * <p>Previous implementation stored tools in a {@code List} and performed a linear search
 * for each lookup. This caused O(n) lookup time and was not thread‑safe when the registry
 * was accessed concurrently by multiple request threads.
 *
 * <p>The refactored version stores tools in a {@link ConcurrentHashMap} keyed by the tool
 * name, providing O(1) lookup and safe concurrent access. The map is populated once at
 * construction time via Spring's injection of all {@link Tool} beans.
 */
@Component
public class ToolRegistry {

    /**
     * Internal map of tool name to {@link Tool} instance. The map is immutable after construction.
     */
    private final Map<String, Tool> toolMap;

    /**
     * Creates a new {@code ToolRegistry} using the supplied collection of tools.
     *
     * @param tools all {@link Tool} beans discovered by Spring
     */
    public ToolRegistry(Collection<Tool> tools) {
        Map<String, Tool> map = new ConcurrentHashMap<>();
        for (Tool tool : tools) {
            String name = tool.getName();
            if (name == null || name.isBlank()) {
                throw new IllegalArgumentException("Tool name must not be null or blank: " + tool.getClass());
            }
            // If duplicate names are provided, the later one wins – this mirrors previous behaviour.
            map.put(name, tool);
        }
        this.toolMap = Collections.unmodifiableMap(map);
    }

    /**
     * Retrieves a {@link Tool} by its name.
     *
     * @param name the name of the tool
     * @return the matching {@link Tool} or {@code null} if not found
     */
    public Tool getTool(String name) {
        return toolMap.get(name);
    }

    /**
     * Returns an unmodifiable view of all registered tools.
     *
     * @return collection of tools
     */
    public Collection<Tool> getAllTools() {
        return toolMap.values();
    }
}
