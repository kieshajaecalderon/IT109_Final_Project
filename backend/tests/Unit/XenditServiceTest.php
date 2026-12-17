<?php
namespace Tests\Unit;

use App\Services\XenditService;
use Tests\TestCase;

class XenditServiceTest extends TestCase {
    public function test_webhook_token_is_checked_without_timing_sensitive_string_comparison(): void {
        config(['services.xendit.callback_token'=>'test-callback-token']);
        $service=new XenditService();
        $this->assertTrue($service->verifyWebhookToken('test-callback-token'));
        $this->assertFalse($service->verifyWebhookToken('wrong-token'));
        $this->assertFalse($service->verifyWebhookToken(null));
    }
}
