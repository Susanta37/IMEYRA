<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;
use SimpleXMLElement;
use ZipArchive;

class ExcelSpreadsheetService
{
    /**
     * Generate a minimal, standards-compliant .xlsx workbook binary string.
     *
     * @param  array<int, string>  $headers
     * @param  array<int, array<int, string|int|float>>  $rows
     */
    public function generateXlsxBinary(array $headers, array $rows): string
    {
        $tempPath = tempnam(sys_get_temp_dir(), 'imeyra_xlsx_');
        if ($tempPath === false) {
            throw ValidationException::withMessages([
                'file' => 'Unable to allocate temporary space for the Excel template.',
            ]);
        }

        $zip = new ZipArchive;
        if ($zip->open($tempPath, ZipArchive::OVERWRITE | ZipArchive::CREATE) !== true) {
            @unlink($tempPath);
            throw ValidationException::withMessages([
                'file' => 'Unable to build the Excel template archive.',
            ]);
        }

        $allRows = [$headers, ...$rows];
        $sheetRowsXml = '';

        foreach ($allRows as $rowIndex => $row) {
            $excelRowNumber = $rowIndex + 1;
            $cellsXml = '';

            foreach (array_values($row) as $colIndex => $value) {
                $colLetters = $this->columnIndexToLetters($colIndex);
                $cellRef = $colLetters.$excelRowNumber;
                $escaped = htmlspecialchars((string) $value, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $styleAttr = $rowIndex === 0 ? ' s="1"' : '';
                $cellsXml .= "<c r=\"{$cellRef}\" t=\"inlineStr\"{$styleAttr}><is><t>{$escaped}</t></is></c>";
            }

            $sheetRowsXml .= "<row r=\"{$excelRowNumber}\">{$cellsXml}</row>";
        }

        $contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            .'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            .'<Default Extension="xml" ContentType="application/xml"/>'
            .'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            .'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            .'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            .'</Types>';

        $relsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            .'</Relationships>';

        $workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            .'<sheets><sheet name="Inventory Import" sheetId="1" r:id="rId1"/></sheets>'
            .'</workbook>';

        $workbookRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            .'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            .'</Relationships>';

        $stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            .'<fonts count="2">'
            .'<font><sz val="11"/><name val="Calibri"/></font>'
            .'<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
            .'</fonts>'
            .'<fills count="3">'
            .'<fill><patternFill patternType="none"/></fill>'
            .'<fill><patternFill patternType="gray125"/></fill>'
            .'<fill><patternFill patternType="solid"><fgColor rgb="FF4F46E5"/></patternFill></fill>'
            .'</fills>'
            .'<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
            .'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            .'<cellXfs count="2">'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
            .'<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
            .'</cellXfs>'
            .'</styleSheet>';

        $worksheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            ."<sheetData>{$sheetRowsXml}</sheetData>"
            .'</worksheet>';

        $zip->addFromString('[Content_Types].xml', $contentTypesXml);
        $zip->addFromString('_rels/.rels', $relsXml);
        $zip->addFromString('xl/workbook.xml', $workbookXml);
        $zip->addFromString('xl/_rels/workbook.xml.rels', $workbookRelsXml);
        $zip->addFromString('xl/styles.xml', $stylesXml);
        $zip->addFromString('xl/worksheets/sheet1.xml', $worksheetXml);
        $zip->close();

        $binary = file_get_contents($tempPath);
        @unlink($tempPath);

        if ($binary === false) {
            throw ValidationException::withMessages([
                'file' => 'Unable to read generated Excel workbook.',
            ]);
        }

        return $binary;
    }

    /**
     * Parse an uploaded .xlsx or .csv spreadsheet into header-keyed row arrays.
     *
     * @return array<int, array<string, string>>
     */
    public function readRows(string $filePath, string $extension): array
    {
        $ext = strtolower($extension);

        $rawRows = match ($ext) {
            'xlsx' => $this->readXlsxRows($filePath),
            'csv', 'txt' => $this->readCsvRows($filePath),
            default => throw ValidationException::withMessages([
                'file' => 'Unsupported spreadsheet format. Please upload an .xlsx or .csv file.',
            ]),
        };

        if (count($rawRows) < 2) {
            throw ValidationException::withMessages([
                'file' => 'The uploaded spreadsheet has no data rows beneath the header.',
            ]);
        }

        if (count($rawRows) > 1001) {
            throw ValidationException::withMessages([
                'file' => 'A single import file can contain at most 1,000 data rows.',
            ]);
        }

        $headerRow = $rawRows[0];
        $headers = [];

        foreach ($headerRow as $index => $headerValue) {
            $normalized = $this->normalizeHeader((string) $headerValue);
            if ($normalized !== '') {
                $headers[$index] = $normalized;
            }
        }

        if ($headers === []) {
            throw ValidationException::withMessages([
                'file' => 'Could not find column headers in row 1 of the uploaded file.',
            ]);
        }

        $mappedRows = [];

        foreach (array_slice($rawRows, 1, null, true) as $rowOffset => $rowValues) {
            $assoc = ['__row' => (string) ($rowOffset + 1)];
            $hasContent = false;

            foreach ($headers as $colIndex => $headerName) {
                $cellValue = trim((string) ($rowValues[$colIndex] ?? ''));
                if ($cellValue !== '') {
                    $hasContent = true;
                }
                $assoc[$headerName] = $cellValue;
            }

            if ($hasContent) {
                $mappedRows[] = $assoc;
            }
        }

        if ($mappedRows === []) {
            throw ValidationException::withMessages([
                'file' => 'No non-empty inventory rows were found in the file.',
            ]);
        }

        return $mappedRows;
    }

    /**
     * @return array<int, array<int, string>>
     */
    private function readCsvRows(string $filePath): array
    {
        $handle = fopen($filePath, 'rb');
        if ($handle === false) {
            throw ValidationException::withMessages([
                'file' => 'Unable to open the uploaded CSV file.',
            ]);
        }

        $rows = [];
        $lineNumber = 0;

        while (($data = fgetcsv($handle, 0, ',', '"', '\\')) !== false) {
            $row = [];
            foreach ($data as $colIndex => $cell) {
                $value = (string) $cell;
                if ($lineNumber === 0 && $colIndex === 0) {
                    $value = preg_replace('/^\xEF\xBB\xBF/', '', $value) ?? $value;
                }
                $row[] = trim($value);
            }
            $rows[] = $row;
            $lineNumber++;
        }

        fclose($handle);

        return $rows;
    }

    /**
     * @return array<int, array<int, string>>
     */
    private function readXlsxRows(string $filePath): array
    {
        $zip = new ZipArchive;
        if ($zip->open($filePath) !== true) {
            throw ValidationException::withMessages([
                'file' => 'Unable to read the .xlsx Excel archive. Ensure it is a valid Excel workbook.',
            ]);
        }

        $previousErrorSetting = libxml_use_internal_errors(true);

        try {
            $sharedStrings = [];
            $sharedXmlRaw = $zip->getFromName('xl/sharedStrings.xml');
            if ($sharedXmlRaw !== false) {
                $sharedXml = simplexml_load_string($sharedXmlRaw, SimpleXMLElement::class, LIBXML_NONET);
                if ($sharedXml instanceof SimpleXMLElement) {
                    foreach ($sharedXml->si as $si) {
                        if (isset($si->t)) {
                            $sharedStrings[] = (string) $si->t;
                        } else {
                            $combined = '';
                            foreach ($si->r as $run) {
                                $combined .= (string) ($run->t ?? '');
                            }
                            $sharedStrings[] = $combined;
                        }
                    }
                }
            }

            $sheetPath = $this->resolveFirstWorksheetPath($zip);
            $sheetXmlRaw = $zip->getFromName($sheetPath);
            if ($sheetXmlRaw === false) {
                throw ValidationException::withMessages([
                    'file' => 'Worksheet data could not be found inside the Excel file.',
                ]);
            }

            $sheetXml = simplexml_load_string($sheetXmlRaw, SimpleXMLElement::class, LIBXML_NONET);
            if (! $sheetXml instanceof SimpleXMLElement || ! isset($sheetXml->sheetData)) {
                throw ValidationException::withMessages([
                    'file' => 'The Excel worksheet XML is malformed.',
                ]);
            }

            $rows = [];
            foreach ($sheetXml->sheetData->row as $rowNode) {
                $rowCells = [];
                $maxCol = -1;

                foreach ($rowNode->c as $cellNode) {
                    $ref = (string) ($cellNode['r'] ?? '');
                    $colIndex = $ref !== ''
                        ? $this->cellRefToColumnIndex($ref)
                        : $maxCol + 1;

                    if ($colIndex > $maxCol) {
                        $maxCol = $colIndex;
                    }

                    $type = (string) ($cellNode['t'] ?? '');
                    $value = '';

                    if ($type === 's') {
                        $strIndex = (int) ($cellNode->v ?? 0);
                        $value = $sharedStrings[$strIndex] ?? '';
                    } elseif ($type === 'inlineStr') {
                        if (isset($cellNode->is->t)) {
                            $value = (string) $cellNode->is->t;
                        } else {
                            foreach ($cellNode->is->r as $run) {
                                $value .= (string) ($run->t ?? '');
                            }
                        }
                    } elseif (isset($cellNode->v)) {
                        $value = (string) $cellNode->v;
                    }

                    $rowCells[$colIndex] = trim($value);
                }

                if ($maxCol >= 0) {
                    $normalizedRow = [];
                    for ($i = 0; $i <= $maxCol; $i++) {
                        $normalizedRow[$i] = $rowCells[$i] ?? '';
                    }
                    $rows[] = $normalizedRow;
                }
            }

            return $rows;
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previousErrorSetting);
            $zip->close();
        }
    }

    private function resolveFirstWorksheetPath(ZipArchive $zip): string
    {
        if ($zip->locateName('xl/worksheets/sheet1.xml') !== false) {
            return 'xl/worksheets/sheet1.xml';
        }

        $workbookRelsRaw = $zip->getFromName('xl/_rels/workbook.xml.rels');
        if ($workbookRelsRaw !== false) {
            $relsXml = simplexml_load_string($workbookRelsRaw, SimpleXMLElement::class, LIBXML_NONET);
            if ($relsXml instanceof SimpleXMLElement) {
                foreach ($relsXml->Relationship as $rel) {
                    $type = (string) ($rel['Type'] ?? '');
                    if (str_ends_with($type, '/worksheet')) {
                        $target = ltrim((string) ($rel['Target'] ?? ''), '/');

                        return str_starts_with($target, 'xl/') ? $target : 'xl/'.$target;
                    }
                }
            }
        }

        return 'xl/worksheets/sheet1.xml';
    }

    private function normalizeHeader(string $header): string
    {
        $cleaned = strtolower(trim($header));
        $cleaned = preg_replace('/[^a-z0-9]+/', '_', $cleaned) ?? $cleaned;

        return trim($cleaned, '_');
    }

    private function columnIndexToLetters(int $index): string
    {
        $letters = '';
        $num = $index + 1;

        while ($num > 0) {
            $modulo = ($num - 1) % 26;
            $letters = chr(65 + $modulo).$letters;
            $num = intdiv($num - $modulo - 1, 26);
        }

        return $letters;
    }

    private function cellRefToColumnIndex(string $cellRef): int
    {
        if (! preg_match('/^([A-Za-z]+)/', $cellRef, $matches)) {
            return 0;
        }

        $letters = strtoupper($matches[1]);
        $index = 0;
        $length = strlen($letters);

        for ($i = 0; $i < $length; $i++) {
            $index = $index * 26 + (ord($letters[$i]) - 64);
        }

        return max(0, $index - 1);
    }
}
