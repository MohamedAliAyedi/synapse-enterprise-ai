package com.example.documentindexer.port;

/**
 * Represents a single result from a vector similarity search.
 * Contains the vector identifier, similarity score, and associated metadata.
 */
public class VectorSearchResult {
    private final String id;
    private final float score;
    private final String metadata;

    public VectorSearchResult(String id, float score, String metadata) {
        this.id = id;
        this.score = score;
        this.metadata = metadata;
    }

    public String getId() {
        return id;
    }

    public float getScore() {
        return score;
    }

    public String getMetadata() {
        return metadata;
    }
}
