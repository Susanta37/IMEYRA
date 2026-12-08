<?php

namespace App\Http\Controllers;

use App\Http\Requests\Pos\StoreCustomerRequest;
use App\Models\Customer;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    /**
     * Search customers scoped to the active branch by phone or name.
     */
    public function search(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();
        $rawQuery = trim($request->string('q')->toString());

        $query = Customer::query()->where('shop_id', $activeShop->id);

        if ($rawQuery !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $rawQuery);
            $like = "%{$escaped}%";

            $query->where(function (Builder $builder) use ($like): void {
                $builder->where('phone', 'like', $like)
                    ->orWhere('name', 'like', $like)
                    ->orWhere('gst_number', 'like', $like);
            });
        }

        $customers = $query
            ->orderBy('name')
            ->limit(15)
            ->get()
            ->map(fn (Customer $customer): array => [
                'id' => $customer->id,
                'name' => $customer->name,
                'phone' => $customer->phone,
                'email' => $customer->email,
                'gst_number' => $customer->gst_number,
                'address' => $customer->address,
                'credit_balance' => (float) $customer->credit_balance,
            ])
            ->values()
            ->all();

        return response()->json(['customers' => $customers]);
    }

    /**
     * Quick-add a customer scoped to the active branch.
     */
    public function store(StoreCustomerRequest $request): JsonResponse|RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $activeShop = $user->currentShop()->firstOrFail();
        $validated = $request->validated();

        $customer = Customer::query()->create([
            'shop_id' => $activeShop->id,
            'name' => $validated['name'],
            'phone' => $validated['phone'],
            'email' => $validated['email'] ?? null,
            'gst_number' => $validated['gst_number'] ?? null,
            'address' => $validated['address'] ?? null,
            'credit_balance' => 0,
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'customer' => [
                    'id' => $customer->id,
                    'name' => $customer->name,
                    'phone' => $customer->phone,
                    'email' => $customer->email,
                    'gst_number' => $customer->gst_number,
                    'address' => $customer->address,
                    'credit_balance' => (float) $customer->credit_balance,
                ],
            ], 201);
        }

        return redirect()->back()->with('status', "Customer {$customer->name} added.");
    }
}
