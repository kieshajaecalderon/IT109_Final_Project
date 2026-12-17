<?php
namespace App\Services;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NotificationService {
    public function sendOrderUpdate(string $email,string $subject,string $message): void {
        try { Mail::raw($message,fn($mail)=>$mail->to($email)->subject($subject)); }
        catch (\Throwable $e) { Log::warning('Order email notification failed',['email'=>$email,'error'=>$e->getMessage()]); }
    }
}
