<?php

namespace App\Models\organizacion;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class historialcatalogoconceptoModel extends Model
{
    use HasFactory;
    protected $primaryKey = 'ID_HISTORIAL_CATALOGO_CONCEPTO';
    protected $table = 'historial_catalogo_concepto';
    protected $fillable = [
        'CONCEPTO_ID',
        'ANIO_HISTORIAL',
        'DIARIO_NACIONAL',
        'DIARIO_INTERNACIONAL',
        'DIARIO_DESAYUNO',
        'ACTIVO'
    ];

}
