import { NextRequest, NextResponse } from 'next/server';
import { OpenAIEmbeddings } from '@langchain/openai';
import { Document } from 'langchain/document';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitters';

// In-memory vector store (for demo - use Pinecone/Chroma for production)
let vectorStore: { embedding: number[]; content: string; metadata: any }[] = [];

export async function POST(request: NextRequest) {
  try {
    const { data, fileName } = await request.json();
    
    if (!data || !Array.isArray(data)) {
      return NextResponse.json(
        { error: 'Invalid data format' },
        { status: 400 }
      );
    }

    // Initialize embeddings model
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'text-embedding-3-small'
    });

    // Convert Excel data to documents
    const documents: Document[] = [];
    
    for (const row of data) {
      // Create a text representation of the row
      const content = Object.entries(row)
        .filter(([key]) => !key.startsWith('_'))
        .map(([key, value]) => `${key}: ${value}`)
        .join('\n');
      
      documents.push(new Document({
        pageContent: content,
        metadata: {
          source: fileName,
          sheet: row._sheet,
          row: row._row,
          ...row
        }
      }));
    }

    // Split documents if they're too large
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    
    const splitDocs = await textSplitter.splitDocuments(documents);

    // Generate embeddings for each document
    vectorStore = []; // Clear previous data
    
    for (const doc of splitDocs) {
      const embedding = await embeddings.embedQuery(doc.pageContent);
      vectorStore.push({
        embedding,
        content: doc.pageContent,
        metadata: doc.metadata
      });
    }

    return NextResponse.json({
      success: true,
      documentsProcessed: splitDocs.length,
      message: 'Embeddings created and stored successfully'
    });

  } catch (error) {
    console.error('Error creating embeddings:', error);
    return NextResponse.json(
      { error: 'Failed to create embeddings' },
      { status: 500 }
    );
  }
}

// Export for use in other routes
export { vectorStore };