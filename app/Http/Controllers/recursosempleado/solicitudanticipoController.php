<?php

namespace App\Http\Controllers\recursosempleado;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;


use Illuminate\Support\Facades\Storage;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

use Carbon\Carbon;

use DB;

use App\Models\recempleados\recemplaedosModel;
use App\Models\organizacion\catalogocategoriaModel;
use App\Models\capacitacion\monedaModel;
use App\Models\organizacion\catalogoviaticosModel;


class solicitudanticipoController extends Controller
{

    public function index()
    {
        $moneda = monedaModel::where('ACTIVO', 1)->get();
        $viatico = catalogoviaticosModel::where('ACTIVO', 1)->get();
        return view('RH.RecEmpleados.solicitudanticipovobo', compact('moneda', 'viatico'));
    }




    




    





}
