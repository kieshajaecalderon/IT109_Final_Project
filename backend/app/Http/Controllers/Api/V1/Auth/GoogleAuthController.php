<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    public function redirect()
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback()
    {
        $googleUser = Socialite::driver('google')
            ->user();

        // Require a verified Google email.
        $emailVerified = $googleUser->user['verified_email']
            ?? $googleUser->user['email_verified']
            ?? false;

        if (!filter_var($emailVerified, FILTER_VALIDATE_BOOLEAN)) {
            abort(403, 'Google email address is not verified.');
        }

        $user = User::where('google_id', $googleUser->getId())
            ->first();

        if (!$user) {
            $user = User::where('email', $googleUser->getEmail())
                ->first();

            if ($user && $user->google_id !== null) {
                abort(403, 'This account is linked to another Google account.');
            }
        }

        $isNewUser = !$user;

        if ($isNewUser) {
            $user = User::create([
                'name' => $googleUser->getName(),
                'email' => $googleUser->getEmail(),
                'google_id' => $googleUser->getId(),
                'password' => Str::random(40),
            ]);

            $customerRole = Role::where('name', 'customer')->firstOrFail();

            $user->roles()->attach($customerRole->id);
        } else {
            $user->update([
                'google_id' => $googleUser->getId(),
            ]);
        }

        // Generate a one-time authentication code.
        $code = Str::random(48);

        Cache::put(
            'google_auth_code:' . $code,
            $user->id,
            now()->addMinutes(2)
        );

        return redirect(rtrim(config('app.frontend_url'), '/') . '/auth/callback?code=' . urlencode($code));
    }

    public function exchange(\Illuminate\Http\Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'size:48'],
        ]);

        // Retrieve and immediately delete the one-time code.
        $userId = Cache::pull(
            'google_auth_code:' . $validated['code']
        );

        if (!$userId) {
            return response()->json([
                'message' => 'Invalid or expired authentication code.',
            ], 422);
        }

        $user = User::find($userId);

        if (!$user) {
            return response()->json([
                'message' => 'User account not found.',
            ], 404);
        }

        if ($user->roles()->count() === 0) {
            $role = Role::firstOrCreate(['name' => 'customer']);
            $user->roles()->syncWithoutDetaching([$role->id]);
        }

        // Generate a Sanctum personal access token.
        $token = $user->createToken('canteen-hub')->plainTextToken;

        return response()->json([
            'message' => 'Authentication successful.',
            'token_type' => 'Bearer',
            'access_token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles()->pluck('name'),
            ],
        ]);
    }
}
