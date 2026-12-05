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
        'TARIFA_DEFINIDA',
        'ACTIVO'
    ];
    
}
