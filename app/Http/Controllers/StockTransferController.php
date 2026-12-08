<?php

namespace App\Http\Controllers;

use App\Enums\ImeiStatus;
use App\Enums\ShopStatus;
use App\Enums\TrackingType;
use App\Http\Requests\Inventory\StoreStockTransferRequest;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use App\Models\StockTransfer;
use App\Services\InventoryService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StockTransferController extends Controller
{
    public function __construct(public InventoryService $inventoryService) {}

    /**
     * Display inter-branch stock transfers for the active branch.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();

        $transfers = StockTransfer::query()
            ->with([
                'fromShop:id,name,city',
                'toShop:id,name,city',
                'initiator:id,name',
                'receiver:id,name',
                'items.product:id,name,brand,sku_code',
                'items.imeiUnit:id,imei_1,color,ram_storage',
            ])
            ->where(function (Builder $query) use ($activeShop): void {
                $query->where('from_shop_id', $activeShop->id)
                    ->orWhere('to_shop_id', $activeShop->id);
            })
            ->latest()
            ->get()
            ->map(fn (StockTransfer $transfer): array => [
                'id' => $transfer->id,
                'status' => $transfer->status->value,
                'status_label' => $transfer->status->label(),
                'notes' => $transfer->notes,
                'created_at' => $transfer->created_at?->toFormattedDateString(),
                'from_shop' => [
                    'id' => $transfer->fromShop->id,
                    'name' => $transfer->fromShop->name,
                    'city' => $transfer->fromShop->city,
                ],
                'to_shop' => [
                    'id' => $transfer->toShop->id,
                    'name' => $transfer->toShop->name,
                    'city' => $transfer->toShop->city,
                ],
                'initiated_by' => $transfer->initiator->name,
                'received_by' => $transfer->receiver?->name,
                'can_receive' => $transfer->to_shop_id === $activeShop->id && $transfer->status->value === 'in_transit',
                'items' => $transfer->items->map(fn ($item): array => [
                    'id' => $item->id,
                    'product_name' => $item->product->name,
                    'sku_code' => $item->product->sku_code,
                    'imei_1' => $item->imeiUnit?->imei_1,
                    'variant' => $item->imeiUnit
                        ? trim(($item->imeiUnit->ram_storage ?? '').' · '.($item->imeiUnit->color ?? ''), ' ·')
                        : null,
                    'quantity' => $item->quantity,
                ])->values()->all(),
            ])
            ->values()
            ->all();

        $otherBranches = $user->shops()
            ->where('shops.status', ShopStatus::Active)
            ->where('shops.id', '!=', $activeShop->id)
            ->get(['shops.id', 'shops.name', 'shops.city'])
            ->map(fn (Shop $branch): array => [
                'id' => $branch->id,
                'name' => $branch->name,
                'city' => $branch->city,
            ])
            ->values()
            ->all();

        $availableImeis = ProductImeiUnit::query()
            ->with('product:id,name,brand')
            ->where('shop_id', $activeShop->id)
            ->where('status', ImeiStatus::InStock)
            ->latest()
            ->get()
            ->map(fn (ProductImeiUnit $unit): array => [
                'id' => $unit->id,
                'imei_1' => $unit->imei_1,
                'product_name' => $unit->product->name,
                'color' => $unit->color,
                'ram_storage' => $unit->ram_storage,
            ])
            ->values()
            ->all();

        $availableSkus = Product::query()
            ->where('shop_id', $activeShop->id)
            ->where('tracking_type', TrackingType::Sku)
            ->where('stock_quantity', '>', 0)
            ->orderBy('name')
            ->get(['id', 'name', 'sku_code', 'stock_quantity'])
            ->values()
            ->all();

        return Inertia::render('shop/Transfers/Index', [
            'transfers' => $transfers,
            'otherBranches' => $otherBranches,
            'availableImeis' => $availableImeis,
            'availableSkus' => $availableSkus,
        ]);
    }

    /**
     * Dispatch stock from the current active branch to another branch owned/accessible by the user.
     */
    public function store(StoreStockTransferRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $fromShop = $user->currentShop()->firstOrFail();

        /** @var Shop|null $toShop */
        $toShop = $user->shops()
            ->where('shops.id', (int) $request->validated('to_shop_id'))
            ->where('shops.status', ShopStatus::Active)
            ->first();

        abort_if($toShop === null, 403, 'You do not have access to the destination branch.');

        $transfer = $this->inventoryService->createTransfer($fromShop, $toShop, $user, $request->validated());

        return redirect()->back()->with('status', "Transfer #{$transfer->id} dispatched to {$toShop->name}.");
    }

    /**
     * Confirm receipt of an incoming transfer at the active branch.
     */
    public function receive(Request $request, StockTransfer $transfer): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);
        abort_if($transfer->to_shop_id !== $user->current_shop_id, 403, 'Switch to the destination branch before receiving this transfer.');

        $this->inventoryService->receiveTransfer($transfer, $user);

        return redirect()->back()->with('status', "Transfer #{$transfer->id} received into active branch stock.");
    }
}
