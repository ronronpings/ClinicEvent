<?php

use App\Http\Controllers\Api\AiInquiryController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\ClinicController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\Api\MessageController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;



//santum cms login
Route::prefix('v1')->group(function(){
    Route::post('/cms/login', [AuthController::class,'login']);

    Route::middleware('auth:sanctum')->group(function (){
    Route::get('/cms/me', [AuthController::class, 'me']);
    Route::post('/cms/logout', [AuthController::class, 'logout']);
    });
});



Route::get('/clinics', [ClinicController::class, 'index']);
Route::get('/clinics/{clinic}', [ClinicController::class, 'show']);

Route::get('/bookings', [BookingController::class, 'index']);
Route::post('/bookings', [BookingController::class, 'store']);
Route::get('/bookings/{booking}', [BookingController::class, 'show']);
Route::patch('/bookings/{booking}/status', [BookingController::class, 'updateStatus']);

Route::get('/conversations', [ConversationController::class, 'index']);
Route::post('/conversations', [ConversationController::class, 'store']);
Route::get('/conversations/{conversation}', [ConversationController::class, 'show']);
Route::get('/conversations/{conversation}/messages', [MessageController::class, 'index']);
Route::post('/conversations/{conversation}/messages', [MessageController::class, 'store']);

Route::get('/ai-inquiries', [AiInquiryController::class, 'index']);
Route::post('/ai-inquiries', [AiInquiryController::class, 'store']);
Route::patch('/ai-inquiries/{aiInquiryLog}', [AiInquiryController::class, 'update']);
Route::post('/ai-inquiries/{aiInquiryLog}/generate-draft', [AiInquiryController::class, 'generateDraft']);



