import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file || !file.name.endsWith('.xlsm')) {
      return NextResponse.json(
        { error: 'Please upload a valid XLSM file' },
        { status: 400 }
      );
    }

    // Create temp file path
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `upload-${Date.now()}.xlsm`);
    
    // Save file temporarily
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await fs.writeFile(tempFilePath, buffer);
    
    // Read XLSM file
    const workbook = XLSX.readFile(tempFilePath, {
      cellFormula: true,
      cellHTML: true,
      cellText: true,
      cellDates: true
    });
    
    // Extract data from all sheets
    const extractedData: any[] = [];
    
    workbook.SheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: '',
        blankrows: false
      });
      
      // Process and structure the data
      if (jsonData.length > 0) {
        const headers = jsonData[0] as string[];
        const rows = jsonData.slice(1);
        
        rows.forEach((row: any, rowIndex: number) => {
          const rowData: any = {
            _sheet: sheetName,
            _row: rowIndex + 2, // Excel rows start at 1, plus header
          };
          
          headers.forEach((header: string, colIndex: number) => {
            if (header) {
              rowData[header] = row[colIndex] || '';
            }
          });
          
          extractedData.push(rowData);
        });
      }
    });
    
    // Clean up temp file
    await fs.unlink(tempFilePath);
    
    // Return structured data
    return NextResponse.json({
      success: true,
      fileName: file.name,
      sheetsCount: workbook.SheetNames.length,
      sheets: workbook.SheetNames,
      rowsCount: extractedData.length,
      data: extractedData,
      metadata: {
        uploadedAt: new Date().toISOString(),
        fileSize: file.size,
        mimeType: file.type
      }
    });
    
  } catch (error) {
    console.error('Error processing XLSM file:', error);
    return NextResponse.json(
      { error: 'Failed to process XLSM file' },
      { status: 500 }
    );
  }
}