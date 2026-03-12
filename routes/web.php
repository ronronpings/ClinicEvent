<?php

use App\Http\Controllers\Web\ClinicPortalController;
use Illuminate\Support\Facades\Route;

Route::get('/', ClinicPortalController::class);


Route::get('/v1/cms/{any?}', fn () => view('welcome'))
    ->where('any', '.*');
Route::get('/v1/cms/login', fn () => view('welcome'));
Route::get('/v1/cms/dashboard', fn () => view('welcome'));

Route::get('/v1/cms/{any?}', fn () => view('welcome'))->where('any', '.*');
