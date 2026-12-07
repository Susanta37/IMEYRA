<?php

use App\Http\Controllers\Admin\ShopApprovalController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\OnboardingController;
use App\Http\Controllers\GlobalSearchController;
use App\Http\Controllers\ShopSwitcherController;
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
    Route::post('/shops/switch', ShopSwitcherController::class)->name('shops.switch');
});

Route::middleware(['auth', 'verified', 'active.shop'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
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
