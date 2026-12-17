<?php
namespace App\Http\Controllers\Api\V1;
use App\Http\Controllers\Controller;
use App\Models\{DeliveryJob,Order,OrderStatusHistory};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\NotificationService;

class RunnerController extends Controller {
    public function jobs() {
        return response()->json(['data'=>DeliveryJob::with(['order.items','order.canteen','order.address'])->whereNull('runner_id')->where('status','pending')->whereHas('order',fn($q)=>$q->where('status','ready_for_pickup'))->latest()->paginate(20)]);
    }
    public function mine(Request $request) {
        return response()->json(['data'=>DeliveryJob::with(['order.items','order.canteen','order.address'])->where('runner_id',$request->user()->id)->latest()->paginate(20)]);
    }
    public function claim(Request $request,int $id) {
        $job=DB::transaction(function() use($request,$id) {
            $job=DeliveryJob::lockForUpdate()->findOrFail($id);
            abort_unless($job->runner_id===null && $job->status==='pending' && $job->order()->where('status','ready_for_pickup')->exists(),409,'This delivery job is no longer available.');
            $job->update(['runner_id'=>$request->user()->id,'status'=>'claimed','assigned_at'=>now()]);
            $order=$job->order;
            $order->update(['status'=>'out_for_delivery']);
            OrderStatusHistory::create(['order_id'=>$order->id,'changed_by'=>$request->user()->id,'status'=>'out_for_delivery','remarks'=>'Runner claimed delivery job.']);
            return $job->fresh('order');
        });
        return response()->json(['message'=>'Delivery job claimed.','data'=>$job]);
    }
    public function delivered(Request $request,int $id, NotificationService $notifications) {
        $data=$request->validate(['delivery_notes'=>['nullable','string','max:1000']]);
        $job=DeliveryJob::where('runner_id',$request->user()->id)->findOrFail($id);
        abort_unless($job->status==='claimed',422,'Only claimed jobs can be marked delivered.');
        DB::transaction(function() use($job,$data,$request) {
            $job->update(['status'=>'delivered','delivered_at'=>now(),'delivery_notes'=>$data['delivery_notes']??null]);
            $order=$job->order;
            $order->update(['status'=>'delivered']);
            OrderStatusHistory::create(['order_id'=>$order->id,'changed_by'=>$request->user()->id,'status'=>'delivered','remarks'=>'Runner marked order delivered.']);
        });
        $order=$job->order()->with('user')->first();
        if ($order) $notifications->sendOrderUpdate($order->user->email,'Canteen Hub: Order delivered','Your order '.$order->order_number.' has been marked delivered.');
        return response()->json(['message'=>'Delivery marked complete.','data'=>$job->fresh('order')]);
    }
}
