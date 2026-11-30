<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Canteen;
use App\Models\MenuItem;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    /**
     * Retrieve all carts belonging to the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $carts = $request->user()
            ->carts()
            ->with(['canteen', 'items.menuItem'])
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Carts retrieved successfully.',
            'data' => $carts->map(
                fn (Cart $cart) => $this->formatCart($cart)
            ),
        ]);
    }

    /**
     * Retrieve a specific cart.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $cart = $request->user()
            ->carts()
            ->with(['canteen', 'items.menuItem'])
            ->find($id);

        if (!$cart) {
            return response()->json([
                'message' => 'Cart not found.',
            ], 404);
        }

        return response()->json([
            'message' => 'Cart retrieved successfully.',
            'data' => $this->formatCart($cart),
        ]);
    }

    /**
     * Add a menu item to a canteen cart.
     */
    public function addItem(
        Request $request,
        int $canteenId
    ): JsonResponse {
        $validator = Validator::make($request->all(), [
            'menu_item_id' => [
                'required',
                'integer',
                'exists:menu_items,id',
            ],
            'quantity' => [
                'sometimes',
                'integer',
                'min:1',
                'max:100',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        $quantity = $data['quantity'] ?? 1;

        $canteen = Canteen::find($canteenId);

        if (!$canteen || !$canteen->is_active) {
            return response()->json([
                'message' => 'Canteen not found or inactive.',
            ], 404);
        }

        $menuItem = MenuItem::where('canteen_id', $canteenId)
            ->where('id', $data['menu_item_id'])
            ->where('is_available', true)
            ->first();

        if (!$menuItem) {
            return response()->json([
                'message' => 'Menu item is unavailable or does not belong to this canteen.',
            ], 422);
        }

        $user = $request->user();

        $cart = DB::transaction(function () use (
            $user,
            $canteen,
            $menuItem,
            $quantity
        ) {
            // Lock the canteen row to serialize cart creation
            // for the same canteen.
            Canteen::whereKey($canteen->id)
                ->lockForUpdate()
                ->firstOrFail();

            $cart = Cart::firstOrCreate([
                'user_id' => $user->id,
                'canteen_id' => $canteen->id,
            ]);

            $cartItem = $cart->items()
                ->where('menu_item_id', $menuItem->id)
                ->lockForUpdate()
                ->first();

            if ($cartItem) {
                $newQuantity = $cartItem->quantity + $quantity;

                if ($newQuantity > 100) {
                    throw ValidationException::withMessages([
                        'quantity' => [
                            'The maximum quantity per menu item is 100.',
                        ],
                    ]);
                }

                $cartItem->update([
                    'quantity' => $newQuantity,
                    'unit_price_centavos' => $menuItem->price_centavos,
                ]);
            } else {
                $cart->items()->create([
                    'menu_item_id' => $menuItem->id,
                    'quantity' => $quantity,
                    'unit_price_centavos' => $menuItem->price_centavos,
                ]);
            }

            return $cart->load([
                'canteen',
                'items.menuItem',
            ]);
        }, 3);

        return response()->json([
            'message' => 'Item added to cart successfully.',
            'data' => $this->formatCart($cart),
        ], 201);
    }

    /**
     * Update the quantity of a cart item.
     */
    public function updateItem(
        Request $request,
        int $cartId,
        int $itemId
    ): JsonResponse {
        $validator = Validator::make($request->all(), [
            'quantity' => [
                'required',
                'integer',
                'min:1',
                'max:100',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $cart = $request->user()
            ->carts()
            ->find($cartId);

        if (!$cart) {
            return response()->json([
                'message' => 'Cart not found.',
            ], 404);
        }

        $result = DB::transaction(function () use (
            $cart,
            $itemId,
            $validator
        ) {
            $cartItem = $cart->items()
                ->lockForUpdate()
                ->with('menuItem')
                ->find($itemId);

            if (!$cartItem) {
                return null;
            }

            if (
                !$cartItem->menuItem ||
                !$cartItem->menuItem->is_available ||
                !$cart->canteen()
                    ->where('is_active', true)
                    ->exists()
            ) {
                return false;
            }

            $cartItem->update([
                'quantity' => $validator->validated()['quantity'],
                'unit_price_centavos' => $cartItem->menuItem->price_centavos,
            ]);

            return true;
        }, 3);

        if ($result === null) {
            return response()->json([
                'message' => 'Cart item not found.',
            ], 404);
        }

        if ($result === false) {
            return response()->json([
                'message' => 'This menu item is no longer available.',
            ], 422);
        }

        $cart->load(['canteen', 'items.menuItem']);

        return response()->json([
            'message' => 'Cart item quantity updated successfully.',
            'data' => $this->formatCart($cart),
        ]);
    }

    /**
     * Remove an item from a cart.
     */
    public function removeItem(
        Request $request,
        int $cartId,
        int $itemId
    ): JsonResponse {
        $cart = $request->user()
            ->carts()
            ->find($cartId);

        if (!$cart) {
            return response()->json([
                'message' => 'Cart not found.',
            ], 404);
        }

        $removed = DB::transaction(function () use ($cart, $itemId) {
            $cartItem = $cart->items()
                ->lockForUpdate()
                ->find($itemId);

            if (!$cartItem) {
                return false;
            }

            $cartItem->delete();

            return true;
        }, 3);

        if (!$removed) {
            return response()->json([
                'message' => 'Cart item not found.',
            ], 404);
        }

        $cart->load(['canteen', 'items.menuItem']);

        return response()->json([
            'message' => 'Item removed from cart successfully.',
            'data' => $this->formatCart($cart),
        ]);
    }

    /**
     * Clear all items from a cart.
     */
    public function clear(Request $request, int $id): JsonResponse
    {
        $cart = $request->user()
            ->carts()
            ->find($id);

        if (!$cart) {
            return response()->json([
                'message' => 'Cart not found.',
            ], 404);
        }

        DB::transaction(function () use ($cart) {
            $cart->items()->delete();
        }, 3);

        $cart->load(['canteen', 'items.menuItem']);

        return response()->json([
            'message' => 'Cart cleared successfully.',
            'data' => $this->formatCart($cart),
        ]);
    }

    /**
     * Format cart response and calculate totals.
     */
    private function formatCart(Cart $cart): array
    {
        $items = $cart->items->map(function (CartItem $item) {
            $subtotal = $item->quantity
                * $item->unit_price_centavos;

            return [
                'id' => $item->id,
                'menu_item_id' => $item->menu_item_id,
                'name' => $item->menuItem?->name,
                'image_url' => $item->menuItem?->image_url,
                'quantity' => $item->quantity,
                'unit_price_centavos' => $item->unit_price_centavos,
                'subtotal_centavos' => $subtotal,
            ];
        });

        return [
            'id' => $cart->id,
            'canteen' => $cart->canteen,
            'items' => $items,
            'total_items' => $items->sum('quantity'),
            'total_centavos' => $items->sum('subtotal_centavos'),
        ];
    }
}
