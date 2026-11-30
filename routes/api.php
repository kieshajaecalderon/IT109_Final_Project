<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\V1\Auth\GoogleAuthController;
use App\Http\Controllers\Api\V1\UserProfileController;
use App\Http\Controllers\Api\V1\AddressController;
use App\Http\Controllers\Api\V1\PsgcController;
use App\Http\Controllers\Api\V1\CartController;
use App\Http\Controllers\Api\V1\CanteenController;
use App\Http\Controllers\Api\V1\MenuItemController;

Route::prefix('v1')->group(function () {

    // Google OAuth authentication code exchange
    Route::post('/auth/google/exchange', [
        GoogleAuthController::class,
        'exchange'
    ])->middleware('throttle:10,1');

    // Public canteen routes
    Route::get('/canteens', [
        CanteenController::class,
        'index'
    ]);

    Route::get('/canteens/{id}', [
        CanteenController::class,
        'show'
    ]);

    // Public menu routes
    Route::get('/canteens/{canteenId}/menu-items', [
        MenuItemController::class,
        'index'
    ]);

    Route::get('/canteens/{canteenId}/menu-items/{itemId}', [
        MenuItemController::class,
        'show'
    ]);

    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {

        // Authenticated user
        Route::get('/me', function (Request $request) {
            $user = $request->user();

            return response()->json([
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles()->pluck('name'),
            ]);
        });

        // User profile
        Route::get('/profile', [
            UserProfileController::class,
            'show'
        ]);

        Route::put('/profile', [
            UserProfileController::class,
            'update'
        ]);

        Route::patch('/profile', [
            UserProfileController::class,
            'update'
        ]);

        // Address management
        Route::get('/addresses', [
            AddressController::class,
            'index'
        ]);

        Route::post('/addresses', [
            AddressController::class,
            'store'
        ]);

        Route::get('/addresses/{id}', [
            AddressController::class,
            'show'
        ]);

        Route::put('/addresses/{id}', [
            AddressController::class,
            'update'
        ]);

        Route::patch('/addresses/{id}', [
            AddressController::class,
            'update'
        ]);

        Route::delete('/addresses/{id}', [
            AddressController::class,
            'destroy'
        ]);

        Route::post('/addresses/{id}/default', [
            AddressController::class,
            'setDefault'
        ]);

        // Cart management
        Route::get('/carts', [
            CartController::class,
            'index'
        ]);

        Route::get('/carts/{id}', [
            CartController::class,
            'show'
        ]);

        Route::delete('/carts/{id}', [
            CartController::class,
            'clear'
        ]);

        // Cart items
        Route::post('/carts/{canteenId}/items', [
            CartController::class,
            'addItem'
        ]);

        Route::patch('/carts/{cartId}/items/{itemId}', [
            CartController::class,
            'updateItem'
        ]);

        Route::delete('/carts/{cartId}/items/{itemId}', [
            CartController::class,
            'removeItem'
        ]);

        // Canteen management
        Route::post('/canteens', [
            CanteenController::class,
            'store'
        ]);

        Route::put('/canteens/{id}', [
            CanteenController::class,
            'update'
        ]);

        Route::patch('/canteens/{id}', [
            CanteenController::class,
            'update'
        ]);

        Route::delete('/canteens/{id}', [
            CanteenController::class,
            'destroy'
        ]);

        // Menu item management
        Route::post('/canteens/{canteenId}/menu-items', [
            MenuItemController::class,
            'store'
        ]);

        Route::put('/canteens/{canteenId}/menu-items/{itemId}', [
            MenuItemController::class,
            'update'
        ]);

        Route::patch('/canteens/{canteenId}/menu-items/{itemId}', [
            MenuItemController::class,
            'update'
        ]);

        Route::delete('/canteens/{canteenId}/menu-items/{itemId}', [
            MenuItemController::class,
            'destroy'
        ]);
    });

    // Public PSGC geographic data
    Route::prefix('psgc')->group(function () {

        Route::get('/regions', [
            PsgcController::class,
            'regions'
        ]);

        Route::get('/regions/{regionCode}/provinces', [
            PsgcController::class,
            'provinces'
        ]);

        Route::get('/provinces/{provinceCode}/cities', [
            PsgcController::class,
            'cities'
        ]);

        Route::get('/cities/{cityCode}/barangays', [
            PsgcController::class,
            'barangays'
        ]);
    });
});
