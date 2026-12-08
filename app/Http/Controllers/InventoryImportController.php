<?php

namespace App\Http\Controllers;

use App\Http\Requests\Inventory\ImportInventoryRequest;
use App\Services\InventoryImportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;

class InventoryImportController extends Controller
{
    public function __construct(public InventoryImportService $importService) {}

    /**
     * Download the formatted .xlsx Excel import template with sample IMEI & SKU rows.
     */
    public function template(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null || $user->current_shop_id === null, 403);

        $binary = $this->importService->buildTemplateXlsx();

        return response($binary, 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => 'attachment; filename="imeyra-inventory-template.xlsx"',
            'Cache-Control' => 'no-store, no-cache',
        ]);
    }

    /**
     * Import products, serialized IMEI units, and bulk SKU stock from an Excel/CSV file.
     */
    public function store(ImportInventoryRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->with('plan')->firstOrFail();

        /** @var UploadedFile $file */
        $file = $request->file('file');
        $supplierId = $request->validated('supplier_id');

        $import = $this->importService->importFromFile(
            $activeShop,
            $user,
            $file,
            $supplierId !== null ? (int) $supplierId : null,
        );

        return redirect()->back()->with(
            'status',
            "Imported {$import->rows_processed} row(s): {$import->products_created} new product(s), {$import->imei_units_imported} IMEI unit(s), {$import->sku_units_imported} SKU unit(s).",
        );
    }
}
