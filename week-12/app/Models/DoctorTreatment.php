<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DoctorTreatment extends Model
{
    use HasFactory;

    protected $table = 'doctor_treatments';

    protected $fillable = [
        'doctor_id',
        'service_id',
        'patient_name',
        'notes',
        'before_image',
        'after_image',
    ];

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function getBeforeImageUrlAttribute(): string
    {
        return asset('storage/' . ltrim($this->before_image, '/'));
    }

    public function getAfterImageUrlAttribute(): string
    {
        return asset('storage/' . ltrim($this->after_image, '/'));
    }
}
