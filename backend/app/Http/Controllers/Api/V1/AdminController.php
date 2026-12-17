<?php
namespace App\Http\Controllers\Api\V1;
use App\Http\Controllers\Controller;
use App\Models\{Canteen,DeliveryJob,Order,Payout,User};
use Illuminate\Http\Request;

class AdminController extends Controller {
    public function dashboard() {
        return response()->json(['data'=>[
            'users_count'=>User::count(),'canteens_count'=>Canteen::count(),
            'orders_count'=>Order::count(),'pending_orders'=>Order::whereIn('status',['pending_payment','paid','preparing'])->count(),
            'delivered_orders'=>Order::where('status','delivered')->count(),
            'runner_completion_rate'=>DeliveryJob::count()?round(DeliveryJob::where('status','delivered')->count()/DeliveryJob::count()*100,2):0,
            'pending_payouts'=>Payout::where('status','pending')->count()
        ]]);
    }
    public function users() { return response()->json(['data'=>User::with('roles','profile')->latest()->paginate(25)]); }
    public function assignRole(Request $request,int $id) {
        $data=$request->validate(['role'=>['required','in:customer,vendor,runner,admin']]);
        $user=User::findOrFail($id); $role=\App\Models\Role::where('name',$data['role'])->firstOrFail();
        $user->roles()->syncWithoutDetaching([$role->id]);
        return response()->json(['message'=>'Role assigned.','data'=>$user->load('roles')]);
    }
    public function assignCanteenMember(Request $request) {
        $data=$request->validate([
            'user_id'=>['required','integer','exists:users,id'],
            'canteen_id'=>['required','integer','exists:canteens,id'],
            'position'=>['required','in:owner,manager,staff'],
            'is_active'=>['sometimes','boolean']
        ]);
        $member=\App\Models\CanteenUser::updateOrCreate(
            ['user_id'=>$data['user_id'],'canteen_id'=>$data['canteen_id']],
            ['position'=>$data['position'],'is_active'=>$data['is_active']??true]
        );
        $vendorRole=\App\Models\Role::firstOrCreate(['name'=>'vendor']);
        \App\Models\User::findOrFail($data['user_id'])->roles()->syncWithoutDetaching([$vendorRole->id]);
        return response()->json(['message'=>'Canteen membership assigned.','data'=>$member],201);
    }
    public function createPayout(Request $request) {
        $data=$request->validate([
            'user_id'=>['required','integer','exists:users,id'],
            'recipient_type'=>['required','in:vendor,runner'],
            'amount_centavos'=>['required','integer','min:1'],
            'reference_number'=>['nullable','string','max:100','unique:payouts,reference_number'],
            'remarks'=>['nullable','string','max:1000']
        ]);
        $payout=Payout::create($data+['currency'=>'PHP','status'=>'pending']);
        return response()->json(['message'=>'Payout record created.','data'=>$payout],201);
    }

    public function payouts() { return response()->json(['data'=>Payout::with('user')->latest()->paginate(25)]); }
    public function updatePayout(Request $request,int $id) {
        $data=$request->validate(['status'=>['required','in:pending,processed,failed'],'remarks'=>['nullable','string','max:1000']]);
        $payout=Payout::findOrFail($id);
        $payout->update(['status'=>$data['status'],'remarks'=>$data['remarks']??$payout->remarks,'processed_at'=>$data['status']==='processed'?now():null]);
        return response()->json(['message'=>'Payout updated.','data'=>$payout]);
    }
}
