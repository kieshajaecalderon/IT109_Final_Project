<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

use App\Http\Controllers\Api\V1\Auth\GoogleAuthController;

Route::prefix('api/v1/auth')->group(function () {

    Route::get('/google', [GoogleAuthController::class, 'redirect'])
        ->middleware('throttle:10,1');

    Route::get('/google/callback', [GoogleAuthController::class, 'callback'])
        ->middleware('throttle:10,1');

});
