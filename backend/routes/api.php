<?php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\{
    UserProfileController,AddressController,PsgcController,CartController,CanteenController,
    MenuItemController,CheckoutController,OrderController,RunnerController,AdminController,
    PaymentController,XenditWebhookController
};
use App\Http\Controllers\Api\V1\Auth\{GoogleAuthController,PasswordAuthController};

// OAuth browser redirect/callback; callback exchanges a one-time code with the frontend.
Route::post('/v1/auth/google/exchange', [GoogleAuthController::class,'exchange'])->middleware('throttle:10,1');
Route::post('/v1/auth/register',[PasswordAuthController::class,'register'])->middleware('throttle:5,1');
Route::post('/v1/auth/login',[PasswordAuthController::class,'login'])->middleware('throttle:8,1');
Route::post('/v1/webhooks/xendit',XenditWebhookController::class)->middleware('throttle:120,1');

Route::prefix('v1')->group(function () {
    Route::get('/canteens',[CanteenController::class,'index']);
    Route::get('/canteens/{id}',[CanteenController::class,'show']);
    Route::get('/canteens/{canteenId}/menu-items',[MenuItemController::class,'index']);
    Route::get('/canteens/{canteenId}/menu-items/{itemId}',[MenuItemController::class,'show']);
    Route::prefix('psgc')->group(function() {
        Route::get('/regions',[PsgcController::class,'regions']);
        Route::get('/regions/{regionCode}/provinces',[PsgcController::class,'provinces']);
        Route::get('/provinces/{provinceCode}/cities',[PsgcController::class,'cities']);
        Route::get('/cities/{cityCode}/barangays',[PsgcController::class,'barangays']);
    });

    Route::middleware('auth:sanctum')->group(function() {
        Route::post('/auth/logout',[PasswordAuthController::class,'logout']);
        Route::get('/me',fn(Request $r)=>response()->json(['id'=>$r->user()->id,'name'=>$r->user()->name,'email'=>$r->user()->email,'roles'=>$r->user()->roles()->pluck('name')]));
        Route::get('/profile',[UserProfileController::class,'show']);
        Route::match(['put','patch'],'/profile',[UserProfileController::class,'update']);
        Route::apiResource('addresses',AddressController::class)->except(['create','edit']);
        Route::post('/addresses/{id}/default',[AddressController::class,'setDefault']);
        Route::get('/carts',[CartController::class,'index']);
        Route::get('/carts/{id}',[CartController::class,'show']);
        Route::delete('/carts/{id}',[CartController::class,'clear']);
        Route::post('/carts/{canteenId}/items',[CartController::class,'addItem']);
        Route::patch('/carts/{cartId}/items/{itemId}',[CartController::class,'updateItem']);
        Route::delete('/carts/{cartId}/items/{itemId}',[CartController::class,'removeItem']);
        Route::post('/checkout',[CheckoutController::class,'store'])->middleware('throttle:8,1');
        Route::get('/payments/{orderId}',[CheckoutController::class,'paymentStatus']);
        Route::post('/payments/{orderId}/sync',[PaymentController::class,'sync'])->middleware('throttle:12,1');
        Route::post('/payments/{orderId}/cancel',[PaymentController::class,'cancel'])->middleware('throttle:8,1');
        Route::get('/orders',[OrderController::class,'index']);
        Route::get('/orders/{id}',[OrderController::class,'show']);
        Route::post('/orders/{id}/cancel',[OrderController::class,'cancel']);
        Route::patch('/orders/{id}/status',[OrderController::class,'updateStatus']);

        Route::post('/canteens',[CanteenController::class,'store'])->middleware('role:admin');
        Route::match(['put','patch'],'/canteens/{id}',[CanteenController::class,'update']);
        Route::delete('/canteens/{id}',[CanteenController::class,'destroy'])->middleware('role:admin');
        Route::post('/canteens/{canteenId}/menu-items',[MenuItemController::class,'store']);
        Route::match(['put','patch'],'/canteens/{canteenId}/menu-items/{itemId}',[MenuItemController::class,'update']);
        Route::delete('/canteens/{canteenId}/menu-items/{itemId}',[MenuItemController::class,'destroy']);

        Route::middleware('role:runner')->prefix('runner')->group(function() {
            Route::get('/jobs',[RunnerController::class,'jobs']);
            Route::get('/deliveries',[RunnerController::class,'mine']);
            Route::post('/jobs/{id}/claim',[RunnerController::class,'claim']);
            Route::post('/deliveries/{id}/delivered',[RunnerController::class,'delivered']);
        });
        Route::middleware('role:admin')->prefix('admin')->group(function() {
            Route::get('/dashboard',[AdminController::class,'dashboard']);
            Route::get('/users',[AdminController::class,'users']);
            Route::patch('/users/{id}/role',[AdminController::class,'assignRole']);
            Route::post('/canteen-members',[AdminController::class,'assignCanteenMember']);
            Route::post('/payouts',[AdminController::class,'createPayout']);
            Route::get('/payouts',[AdminController::class,'payouts']);
            Route::patch('/payouts/{id}',[AdminController::class,'updatePayout']);
        });
    });
});
