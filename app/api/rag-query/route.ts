import { NextRequest, NextResponse } from 'next/server';
import { OpenAIEmbeddings } from '@langchain/openai';
import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

// Import vector store from embeddings route
import { vectorStore } from '../create-embeddings/route';

function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}

export async function POST(request: NextRequest) {
  try {
    const { query, topK = 5 } = await request.json();
    
    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    if (vectorStore.length === 0) {
      return NextResponse.json(
        { error: 'No data loaded. Please upload an XLSM file first.' },
        { status: 400 }
      );
    }

    // Generate embedding for the query
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'text-embedding-3-small'
    });
    
    const queryEmbedding = await embeddings.embedQuery(query);

    // Find most similar documents
    const similarities = vectorStore.map((doc, index) => ({
      index,
      similarity: cosineSimilarity(queryEmbedding, doc.embedding),
      ...doc
    }));

    // Sort by similarity and get top K
    const topResults = similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK);

    // Build context from top results
    const context = topResults
      .map((result, idx) => {
        const metadata = result.metadata;
        return `[Document ${idx + 1} - Sheet: ${metadata.sheet}, Row: ${metadata.row}]\n${result.content}\n`;
      })
      .join('\n---\n');

    // Generate response using context
    const systemPrompt = `You are a helpful assistant that answers questions based on data from Excel files. 
    Use the following context from the uploaded XLSM file to answer the user's question.
    If the answer cannot be found in the context, say so clearly.
    Always cite which sheet and row number your information comes from.
    
    Context from Excel data:
    ${context}`;

    const result = await streamText({
      model: openai('gpt-4-turbo'),
      system: systemPrompt,
      prompt: query,
      temperature: 0.3,
      maxTokens: 2000,
    });

    // Return streaming response
    return result.toDataStreamResponse();

  } catch (error) {
    console.error('Error processing RAG query:', error);
    return NextResponse.json(
      { error: 'Failed to process query' },
      { status: 500 }
    );
  }
}