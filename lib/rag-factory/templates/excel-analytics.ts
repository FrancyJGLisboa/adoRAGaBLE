/**
 * Excel Analytics RAG Template
 * Complete production-ready system for Excel/XLSM file analysis
 */

export const ExcelAnalyticsTemplate = {
  id: 'excel-analytics-rag',
  name: 'Excel Analytics RAG System',
  description: 'Production-ready RAG for Excel/XLSM files with formula understanding',
  
  generateBackend: (config: any) => ({
    'src/main.py': `
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
from typing import List, Dict, Any
import os

from .services.excel_processor import ExcelProcessor
from .services.vector_store import VectorStoreService
from .services.rag_engine import RAGEngine
from .services.monitoring import MetricsCollector
from .config import settings
import os

# Initialize services with environment variables
excel_processor = ExcelProcessor()
vector_db_url = os.environ.get('VECTOR_DB_URL', settings.VECTOR_DB_URL)
vector_store = VectorStoreService(vector_db_url)
rag_engine = RAGEngine(vector_store)
metrics = MetricsCollector()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await vector_store.initialize()
    await metrics.start()
    yield
    # Shutdown
    await vector_store.close()
    await metrics.stop()

app = FastAPI(
    title="Excel Analytics RAG",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/upload")
async def upload_excel(file: UploadFile = File(...)):
    """Upload and process Excel/XLSM file"""
    try:
        # Validate file
        if not file.filename.endswith(('.xlsx', '.xlsm', '.xls')):
            raise HTTPException(400, "Invalid file format")
        
        # Process file
        content = await file.read()
        processed_data = await excel_processor.process(content, file.filename)
        
        # Generate embeddings and store
        await vector_store.index_documents(processed_data)
        
        # Track metrics
        await metrics.track_upload(file.filename, len(processed_data))
        
        return {
            "status": "success",
            "filename": file.filename,
            "sheets": processed_data["sheets"],
            "rows_processed": processed_data["total_rows"],
            "formulas_extracted": len(processed_data["formulas"]),
            "index_id": processed_data["index_id"]
        }
    except Exception as e:
        await metrics.track_error("upload", str(e))
        raise HTTPException(500, str(e))

@app.post("/api/query")
async def query_rag(query: Dict[str, Any]):
    """Query the RAG system"""
    try:
        # Execute RAG query
        result = await rag_engine.query(
            question=query["question"],
            index_id=query.get("index_id"),
            top_k=query.get("top_k", 5),
            filters=query.get("filters", {})
        )
        
        # Track metrics
        await metrics.track_query(query["question"], result["confidence"])
        
        return result
    except Exception as e:
        await metrics.track_error("query", str(e))
        raise HTTPException(500, str(e))

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "vector_store": await vector_store.health_check(),
        "metrics": metrics.get_summary()
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
`,

    'src/services/excel_processor.py': `
import pandas as pd
import openpyxl
from typing import Dict, List, Any
import json
import re
from datetime import datetime

class ExcelProcessor:
    """Advanced Excel processing with formula extraction"""
    
    def __init__(self):
        self.formula_pattern = re.compile(r'=[A-Z]+\([^)]+\)')
        
    async def process(self, content: bytes, filename: str) -> Dict[str, Any]:
        """Process Excel file and extract structured data"""
        
        # Load workbook
        workbook = openpyxl.load_workbook(
            filename=content,
            data_only=False,  # Keep formulas
            keep_vba=True     # Preserve VBA for XLSM
        )
        
        processed_data = {
            "filename": filename,
            "sheets": [],
            "data": [],
            "formulas": [],
            "macros": [],
            "metadata": {},
            "total_rows": 0,
            "index_id": f"excel_{datetime.now().timestamp()}"
        }
        
        for sheet_name in workbook.sheetnames:
            sheet = workbook[sheet_name]
            sheet_data = self._process_sheet(sheet, sheet_name)
            
            processed_data["sheets"].append(sheet_name)
            processed_data["data"].extend(sheet_data["rows"])
            processed_data["formulas"].extend(sheet_data["formulas"])
            processed_data["total_rows"] += len(sheet_data["rows"])
        
        # Extract VBA macros if present
        if hasattr(workbook, 'vba_archive'):
            processed_data["macros"] = self._extract_macros(workbook)
        
        # Generate metadata
        processed_data["metadata"] = self._generate_metadata(processed_data)
        
        return processed_data
    
    def _process_sheet(self, sheet, sheet_name: str) -> Dict[str, Any]:
        """Process individual sheet"""
        rows = []
        formulas = []
        
        # Get headers
        headers = []
        for cell in sheet[1]:
            headers.append(cell.value or f"Column_{cell.column_letter}")
        
        # Process data rows
        for row_idx, row in enumerate(sheet.iter_rows(min_row=2), start=2):
            row_data = {
                "_sheet": sheet_name,
                "_row": row_idx
            }
            
            for col_idx, cell in enumerate(row):
                if col_idx < len(headers):
                    header = headers[col_idx]
                    row_data[header] = cell.value
                    
                    # Check for formulas
                    if hasattr(cell, 'formula') and cell.formula:
                        formulas.append({
                            "sheet": sheet_name,
                            "cell": f"{cell.column_letter}{row_idx}",
                            "formula": cell.formula,
                            "value": cell.value
                        })
            
            rows.append(row_data)
        
        return {"rows": rows, "formulas": formulas}
    
    def _extract_macros(self, workbook) -> List[Dict[str, str]]:
        """Extract VBA macros from XLSM files"""
        macros = []
        # Implementation for VBA extraction
        return macros
    
    def _generate_metadata(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate metadata for the processed data"""
        return {
            "processed_at": datetime.now().isoformat(),
            "total_sheets": len(data["sheets"]),
            "total_rows": data["total_rows"],
            "total_formulas": len(data["formulas"]),
            "has_macros": len(data["macros"]) > 0
        }
`,

    'src/services/vector_store.py': `
from typing import List, Dict, Any
import numpy as np
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
import hashlib
from sentence_transformers import SentenceTransformer

class VectorStoreService:
    """Production vector store service with Qdrant"""
    
    def __init__(self, url: str):
        self.client = QdrantClient(url=url)
        self.encoder = SentenceTransformer('all-MiniLM-L6-v2')
        self.collection_name = "excel_rag"
        
    async def initialize(self):
        """Initialize vector store"""
        try:
            # Create collection if not exists
            collections = self.client.get_collections().collections
            if self.collection_name not in [c.name for c in collections]:
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(
                        size=384,  # Dimension of all-MiniLM-L6-v2
                        distance=Distance.COSINE
                    )
                )
        except Exception as e:
            print(f"Error initializing vector store: {e}")
    
    async def index_documents(self, data: Dict[str, Any]):
        """Index processed Excel data"""
        points = []
        
        for idx, row in enumerate(data["data"]):
            # Create text representation
            text = self._create_text_representation(row)
            
            # Generate embedding
            embedding = self.encoder.encode(text).tolist()
            
            # Create point
            point_id = hashlib.md5(f"{data['index_id']}_{idx}".encode()).hexdigest()
            
            points.append(PointStruct(
                id=point_id,
                vector=embedding,
                payload={
                    "text": text,
                    "sheet": row.get("_sheet"),
                    "row": row.get("_row"),
                    "index_id": data["index_id"],
                    "metadata": row
                }
            ))
        
        # Batch upload
        batch_size = 100
        for i in range(0, len(points), batch_size):
            batch = points[i:i+batch_size]
            self.client.upsert(
                collection_name=self.collection_name,
                points=batch
            )
    
    async def search(self, query: str, index_id: str = None, top_k: int = 5) -> List[Dict]:
        """Search vector store"""
        # Generate query embedding
        query_vector = self.encoder.encode(query).tolist()
        
        # Build filter
        filter_dict = {}
        if index_id:
            filter_dict["index_id"] = index_id
        
        # Search
        results = self.client.search(
            collection_name=self.collection_name,
            query_vector=query_vector,
            limit=top_k,
            query_filter=filter_dict if filter_dict else None
        )
        
        return [
            {
                "content": hit.payload["text"],
                "metadata": hit.payload["metadata"],
                "score": hit.score
            }
            for hit in results
        ]
    
    def _create_text_representation(self, row: Dict) -> str:
        """Create searchable text from row data"""
        parts = []
        for key, value in row.items():
            if not key.startswith("_") and value is not None:
                parts.append(f"{key}: {value}")
        return " | ".join(parts)
    
    async def health_check(self) -> str:
        """Check vector store health"""
        try:
            info = self.client.get_collection(self.collection_name)
            return f"healthy (vectors: {info.vectors_count})"
        except:
            return "unhealthy"
    
    async def close(self):
        """Close connections"""
        pass
`,

    'docker-compose.yml': `
version: '3.8'

services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - VECTOR_DB_URL=http://qdrant:6333
      - REDIS_URL=redis://redis:6379
    depends_on:
      - qdrant
      - redis
    volumes:
      - ./data:/app/data
    restart: unless-stopped

  qdrant:
    image: qdrant/qdrant:latest
    ports:
      - "6333:6333"
    volumes:
      - qdrant_data:/qdrant/storage
    environment:
      - QDRANT__SERVICE__HTTP_PORT=6333
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/dashboards:/etc/grafana/provisioning/dashboards
    depends_on:
      - prometheus
    restart: unless-stopped

volumes:
  qdrant_data:
  redis_data:
  prometheus_data:
  grafana_data:
`,

    'Dockerfile': `
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \\
    gcc \\
    g++ \\
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create non-root user
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

# Run application
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
`,

    'requirements.txt': `
fastapi==0.104.1
uvicorn[standard]==0.24.0
pandas==2.1.3
openpyxl==3.1.2
python-multipart==0.0.6
qdrant-client==1.7.0
sentence-transformers==2.2.2
redis==5.0.1
celery==5.3.4
pydantic==2.5.0
python-dotenv==1.0.0
prometheus-client==0.19.0
opentelemetry-api==1.21.0
opentelemetry-sdk==1.21.0
opentelemetry-instrumentation-fastapi==0.42b0
httpx==0.25.2
numpy==1.24.3
scikit-learn==1.3.2
`
  }),

  generateFrontend: (config: any) => ({
    'app/page.tsx': `
'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { QueryInterface } from '@/components/QueryInterface';
import { Analytics } from '@/components/Analytics';
import { useRAGSystem } from '@/hooks/useRAGSystem';

export default function ExcelRAGPage() {
  const { 
    uploadFile, 
    query, 
    isProcessing, 
    results,
    metrics 
  } = useRAGSystem();

  const [activeFile, setActiveFile] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    const result = await uploadFile(file);
    if (result.success) {
      setActiveFile(result.index_id);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-8">Excel Analytics RAG</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <FileUpload 
              onUpload={handleFileUpload}
              isProcessing={isProcessing}
            />
            
            {activeFile && (
              <QueryInterface
                indexId={activeFile}
                onQuery={query}
                results={results}
              />
            )}
          </div>
          
          <div>
            <Analytics metrics={metrics} />
          </div>
        </div>
      </div>
    </div>
  );
}
`
  }),

  generateInfrastructure: (config: any) => ({
    'terraform/main.tf': `
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# ECS Cluster
resource "aws_ecs_cluster" "rag_cluster" {
  name = "excel-rag-cluster"
  
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# Application Load Balancer
resource "aws_lb" "rag_alb" {
  name               = "excel-rag-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb_sg.id]
  subnets           = aws_subnet.public[*].id
}

# ECS Service
resource "aws_ecs_service" "rag_service" {
  name            = "excel-rag-service"
  cluster         = aws_ecs_cluster.rag_cluster.id
  task_definition = aws_ecs_task_definition.rag_task.arn
  desired_count   = var.app_count
  launch_type     = "FARGATE"

  network_configuration {
    security_groups = [aws_security_group.ecs_sg.id]
    subnets        = aws_subnet.private[*].id
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.rag_tg.arn
    container_name   = "excel-rag-app"
    container_port   = 8000
  }
}

# Auto Scaling
resource "aws_appautoscaling_target" "rag_target" {
  max_capacity       = 10
  min_capacity       = 2
  resource_id        = "service/\${aws_ecs_cluster.rag_cluster.name}/\${aws_ecs_service.rag_service.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"
}

resource "aws_appautoscaling_policy" "rag_policy" {
  name               = "excel-rag-scaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.rag_target.resource_id
  scalable_dimension = aws_appautoscaling_target.rag_target.scalable_dimension
  service_namespace  = aws_appautoscaling_target.rag_target.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
    target_value = 75.0
  }
}
`
  })
};