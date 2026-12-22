<?php

namespace App\Models\recempleados;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class relaciondepositoviaticosModel extends Model
{
    use HasFactory;
    protected $table = 'relaciondepositoviaticos';
    protected $primaryKey = 'ID_RELACION_DEPOSITO';
    protected $fillable = [
        'JSON_DEPOSITO',
        'FECHA_DEPOSITO',
        'MONTO_TOTAL_DEPOSITO',
        'CREO_USUARIO_ID',
        'FIRMO_USUARIO',
        'ACTIVO',
        'FIRMADO_POR'
    ];
}
