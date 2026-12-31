package com.example.aiorchestrator.config;

import com.example.aiorchestrator.tool.SearchDocumentTool;
import com.example.aiorchestrator.tool.SummarizeDocumentTool;
import com.example.aiorchestrator.tool.Tool;
import com.example.aiorchestrator.tool.ToolRegistry;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration class that creates and wires the {@link ToolRegistry} along with all
 * available {@link Tool} implementations. New tools can be added by defining a bean
 * method in this class and including it in the registry.
 */
@Configuration
public class ToolRegistryConfig {

    @Bean
    public SearchDocumentTool searchDocumentTool() {
        return new SearchDocumentTool();
    }

    @Bean
    public SummarizeDocumentTool summarizeDocumentTool() {
        return new SummarizeDocumentTool();
    }

    @Bean
    public ToolRegistry toolRegistry(SearchDocumentTool searchDocumentTool,
                                     SummarizeDocumentTool summarizeDocumentTool) {
        ToolRegistry registry = new ToolRegistry();
        registry.register(searchDocumentTool);
        registry.register(summarizeDocumentTool);
        return registry;
    }
}
