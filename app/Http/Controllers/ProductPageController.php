<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Inertia\Inertia;

class ProductPageController extends Controller
{
    public function index()
    {
        return Inertia::render('products/Index');
    }

    public function create()
    {
        return Inertia::render('products/Create');
    }

    public function edit(Product $product)
    {
        return Inertia::render('products/Edit', [
            'product' => $product,
        ]);
    }
}
