<?php

namespace App\Models\recempleados;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class conceptoscomprobacionModel extends Model
{
    use HasFactory;
    protected $table = 'conceptos_comprobacion';
    protected $primaryKey = 'ID_CONCEPTOS_COMPROBACION';
    protected $fillable = [
        'COMPROBACION_GASTOS_ID',
        'FECHA',
        'CONCEPTO',
        'DESCRIPCION',
        'NUMERO_PERSONAS',
        'CANTIDAD_GASTADA',
        'TOTAL',
        'JUSTIFICACION',
        'TIENE_XML',
        'ARCHIVO_XML',
        'ARCHIVO_PDF',
        'TOTAL_XML',

        'TASA_CAMBIO',
        'MONEDA',
        'TOTAL_USD',
        
        'ACTIVO'

    ];
}
