<?php

namespace App\Models\organizacion;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class catalogoviaticosModel extends Model
{
    use HasFactory;

    protected $primaryKey = 'ID_CATALOGO_VIATICO';
    protected $table = 'catalogo_viaticos';
    protected $fillable = [
        'NOMBRE_CONCEPTO',
        'TARIFA_DIARIA_NACIONAL',
        'TARIFA_DIARIA_INTERNACIONAL',
        'TARIFA_DIARIA_DESAYUNO',
        'ANIO_HISTORIAL',
        'CUAL_APLICA',
        'ACTIVO'
    ];
    
}
