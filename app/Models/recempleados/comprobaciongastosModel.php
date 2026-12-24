<?php

namespace App\Models\recempleados;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class comprobaciongastosModel extends Model
{
    use HasFactory;
    protected $table = 'comprobacion_gastos';
    protected $primaryKey = 'ID_COMPROBACION_GASTOS';
    protected $fillable = [
        'SOLICITUD_ID',
        'FECHA_INICIO_COMPROBACION',
        'FECHA_FIN_COMPROBACION',
        'TOTAL_ANTICIPO_COMPROBACION',
        'CLIENTE_COMPROBACION',
        'PROYECTO_COMPROBACION',
        'LUGAR_COMPROBACION',
        'TOTAL_COMPROBADO',
        'TOTAL_FACTURAS_XML',
        'ACTIVO,',
        'FINALIZAR_COMPROBACION',



        'TIPO_COMPROBACION',
        'TASA_CAMBIO_COMPROBACION',
        'TOTAL_CAMBIO_COMPROBACION',
        'TOTAL_COMPROBADO_USD'

    ];
}
