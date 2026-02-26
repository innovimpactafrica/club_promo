import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

export interface ExportColumn {
    header: string;
    key: string;
}

@Injectable({
    providedIn: 'root',
})
export class ExportService {
    /**
     * Export data to an Excel (.xlsx) file
     * @param data Array of objects to export
     * @param columns Column definitions with header label and data key
     * @param filename Filename without extension
     */
    exportToExcel(data: Record<string, unknown>[], columns: ExportColumn[], filename: string): void {
        const rows = data.map(item => {
            const row: Record<string, unknown> = {};
            columns.forEach(col => {
                row[col.header] = item[col.key] ?? '';
            });
            return row;
        });

        const worksheet = XLSX.utils.json_to_sheet(rows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Export');

        // Auto-size columns
        const colWidths = columns.map(col => ({
            wch: Math.max(col.header.length, 15)
        }));
        worksheet['!cols'] = colWidths;

        XLSX.writeFile(workbook, `${filename}.xlsx`);
    }
}
