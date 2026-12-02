<?php

namespace App\Enums;

enum OrderStatus: string
{
    case PendingPayment = 'pending_payment';
    case Paid = 'paid';
    case Preparing = 'preparing';
    case ReadyForPickup = 'ready_for_pickup';
    case OutForDelivery = 'out_for_delivery';
    case Delivered = 'delivered';
    case Cancelled = 'cancelled';

    public function next(): ?self
    {
        return match ($this) {
            self::Paid => self::Preparing,
            self::Preparing => self::ReadyForPickup,
            self::ReadyForPickup => self::OutForDelivery,
            self::OutForDelivery => self::Delivered,
            default => null,
        };
    }
}
