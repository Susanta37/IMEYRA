<?php

use App\Http\Controllers\Admin\ShopApprovalController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\OnboardingController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GlobalSearchController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\InventoryImportController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PosController;
use App\Http\Controllers\ShopManagementController;
use App\Http\Controllers\StockTransferController;
use App\Http\Controllers\SupplierController;
use App\Http\Middleware\EnsureActiveShopAccess;
use App\Models\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

Route::get('/', fn (): Response => Inertia::render('welcome', [
    'plans' => Plan::activeForOnboarding(),
]))->name('home');

// Replace default registration entry point with Shop Onboarding
Route::get('/register', fn (): RedirectResponse => redirect()->route('onboarding'))
    ->middleware('guest')
    ->name('register');

Route::middleware('guest')->group(function () {
    Route::get('/onboarding', [OnboardingController::class, 'create'])->name('onboarding');
    Route::post('/onboarding', [OnboardingController::class, 'store'])->name('onboarding.store');

    Route::post('/login', [AuthenticatedSessionController::class, 'store'])
        ->middleware('throttle:login')
        ->name('login.store');
});

Route::middleware('auth')->group(function () {
    Route::get('/onboarding/pending', [OnboardingController::class, 'status'])->name('onboarding.pending');
    Route::get('/onboarding/status', [OnboardingController::class, 'status'])->name('onboarding.status');
    Route::get('/search', GlobalSearchController::class)->name('global-search');
    Route::post('/shops/switch', [ShopManagementController::class, 'switchBranch'])->name('shops.switch');
});

Route::middleware(['auth', 'verified', EnsureActiveShopAccess::class])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::get('/shops', [ShopManagementController::class, 'index'])->name('shops.index');
    Route::post('/shops', [ShopManagementController::class, 'store'])->name('shops.store');
    Route::patch('/shops/{shop}', [ShopManagementController::class, 'update'])->name('shops.update');

    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory.index');
    Route::get('/inventory/import/template', [InventoryImportController::class, 'template'])->name('inventory.import.template');
    Route::post('/inventory/import', [InventoryImportController::class, 'store'])->name('inventory.import.store');
    Route::post('/inventory/products', [InventoryController::class, 'storeProduct'])->name('inventory.products.store');
    Route::patch('/inventory/products/{product}', [InventoryController::class, 'updateProduct'])->name('inventory.products.update');
    Route::post('/inventory/products/{product}/add-stock', [InventoryController::class, 'addStock'])->name('inventory.products.add-stock');
    Route::patch('/inventory/imeis/{imeiUnit}', [InventoryController::class, 'updateImeiUnit'])->name('inventory.imeis.update');
    Route::get('/inventory/imei/{imei}', [InventoryController::class, 'lookupImei'])->name('inventory.imei.lookup');

    Route::get('/inventory/transfers', [StockTransferController::class, 'index'])->name('inventory.transfers.index');
    Route::post('/inventory/transfers', [StockTransferController::class, 'store'])->name('inventory.transfers.store');
    Route::post('/inventory/transfers/{transfer}/receive', [StockTransferController::class, 'receive'])->name('inventory.transfers.receive');

    Route::get('/suppliers', [SupplierController::class, 'index'])->name('suppliers.index');
    Route::post('/suppliers', [SupplierController::class, 'store'])->name('suppliers.store');
    Route::patch('/suppliers/{supplier}', [SupplierController::class, 'update'])->name('suppliers.update');
    Route::delete('/suppliers/{supplier}', [SupplierController::class, 'destroy'])->name('suppliers.destroy');

    Route::get('/pos', [PosController::class, 'index'])->name('pos.index');
    Route::get('/pos/scan', [PosController::class, 'scan'])->name('pos.scan');
    Route::post('/pos/checkout', [PosController::class, 'checkout'])->name('pos.checkout');
    Route::get('/pos/invoices', [InvoiceController::class, 'index'])->name('pos.invoices.index');
    Route::get('/pos/invoices/{invoice}', [InvoiceController::class, 'show'])->name('pos.invoices.show');

    Route::get('/customers/search', [CustomerController::class, 'search'])->name('customers.search');
    Route::post('/customers', [CustomerController::class, 'store'])->name('customers.store');

    Route::redirect('/operations/pos', '/pos')->name('operations.pos');

    Route::inertia('/operations/repairs', 'shop/OperationsPlaceholder', [
        'module' => 'Repair Job Cards',
        'description' => 'Bench diagnostics, spare-part deduction sync, and WhatsApp status notifications.',
    ])->name('operations.repairs');

    Route::inertia('/operations/kyc', 'shop/OperationsPlaceholder', [
        'module' => 'Used Phone KYC',
        'description' => 'Second-hand handset buyback ledger with Aadhaar KYC and IMEI check.',
    ])->name('operations.kyc');

    Route::inertia('/staff', 'shop/OperationsPlaceholder', [
        'module' => 'Staff & Roles',
        'description' => 'Manage branch managers, cashiers, and technicians per store.',
    ])->name('staff.index');
});

Route::middleware(['auth', 'role:super_admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', [ShopApprovalController::class, 'index'])->name('dashboard');
        Route::post('/shops/{shop}/approve', [ShopApprovalController::class, 'approve'])->name('shops.approve');
        Route::post('/shops/{shop}/reject', [ShopApprovalController::class, 'reject'])->name('shops.reject');
    });

require __DIR__.'/settings.php';
