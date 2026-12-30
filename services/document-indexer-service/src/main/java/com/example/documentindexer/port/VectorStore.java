package com.example.documentindexer.port;

import java.util.List;

/**
 * Port interface for vector storage operations.
 * This port defines the contract for storing and querying vector embeddings.
 * Implementations can be backed by various vector databases (e.g., Pinecone, Weaviate, Milvus).
 */
public interface VectorStore {
    /**
     * Stores a single vector embedding with its associated metadata.
     * @param id the unique identifier for the vector
     * @param embedding the vector embedding
     * @param metadata additional metadata associated with the vector
     */
    void store(String id, float[] embedding, String metadata);

    /**
     * Retrieves the most similar vectors based on the query embedding.
     * @param queryEmbedding the query vector embedding
     * @param topK the number of most similar vectors to return
     * @return a list of vector search results
     */
    List<VectorSearchResult> searchSimilar(float[] queryEmbedding, int topK);

    /**
     * Deletes a vector embedding by its identifier.
     * @param id the unique identifier for the vector
     */
    void delete(String id);
}
