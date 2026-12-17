<?php
namespace App\Http\Controllers\Api\V1\Auth;
use App\Http\Controllers\Controller;
use App\Models\{Role,User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class PasswordAuthController extends Controller {
    private function verifyCaptcha(Request $request): void {
        if (!config('services.turnstile.secret_key')) return; // local setup only; configure secret to enforce.
        $token=$request->input('captcha_token');
        abort_unless($token,422,'CAPTCHA verification is required.');
        $response=Http::asForm()->timeout(10)->post('https://challenges.cloudflare.com/turnstile/v0/siteverify',[
            'secret'=>config('services.turnstile.secret_key'),'response'=>$token,'remoteip'=>$request->ip()
        ]);
        abort_unless($response->ok() && $response->json('success')===true,422,'CAPTCHA verification failed.');
    }
    public function register(Request $request) {
        $this->verifyCaptcha($request);
        $data=$request->validate([
            'name'=>['required','string','max:120','regex:/^[\pL\pM\s.\'-]+$/u'],
            'email'=>['required','email:rfc','max:190','unique:users,email'],
            'password'=>['required','string','min:8','confirmed','regex:/^(?=.*[A-Za-z])(?=.*\d).+$/'],
        ]);
        $user=User::create(['name'=>$data['name'],'email'=>strtolower($data['email']),'password'=>$data['password']]);
        $role=Role::firstOrCreate(['name'=>'customer']); $user->roles()->sync([$role->id]);
        return response()->json(['message'=>'Account created.','access_token'=>$user->createToken('canteen-hub')->plainTextToken,'token_type'=>'Bearer','user'=>$user->load('roles')],201);
    }
    public function login(Request $request) {
        $this->verifyCaptcha($request);
        $data=$request->validate(['email'=>['required','email'],'password'=>['required','string']]);
        $user=User::where('email',strtolower($data['email']))->first();
        if (!$user || !Hash::check($data['password'],$user->password)) throw ValidationException::withMessages(['email'=>['The supplied credentials are incorrect.']]);
        return response()->json(['access_token'=>$user->createToken('canteen-hub')->plainTextToken,'token_type'=>'Bearer','user'=>[
            'id'=>$user->id,'name'=>$user->name,'email'=>$user->email,'roles'=>$user->roles()->pluck('name')
        ]]);
    }
    public function logout(Request $request) { $request->user()->currentAccessToken()?->delete(); return response()->json(['message'=>'Signed out.']); }
}
