<?php

namespace App\Models\recempleados;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class recemplaedosModel extends Model
{
    use HasFactory;
    protected $primaryKey = 'ID_FORMULARIO_RECURSOS_EMPLEADOS';
    protected $table = 'formulario_recempleados';
    protected $fillable = [

        'USUARIO_ID',
        'TIPO_SOLICITUD',
        'SOLICITANTE_SALIDA',
        'FECHA_SALIDA',
        'MATERIAL_RETORNA_SALIDA',
        'FECHA_ESTIMADA_SALIDA',
        'MATERIALES_JSON',
        'SOLICITANTE_PERMISO',
        'FECHA_PERMISO',
        'CARGO_PERMISO',
        'NOEMPLEADO_PERMISO',
        'CONCEPTO_PERMISO',
        'NODIAS_PERMISO',
        'NOHORAS_PERMISO',
        'FECHA_INICIAL_PERMISO',
        'FECHA_FINAL_PERMISO',
        'EXPLIQUE_PERMISO',
        'OBSERVACIONES_REC',
        'ACTIVO',
        'DAR_BUENO',
        'CURP',
        'FIRMO_USUARIO',
        'FIRMADO_POR',
        'GOCE_PERMISO',
        'VISTO_BUENO',
        'FECHA_VISTO_SOLICITUD',
        'MOTIVO_RECHAZO_JEFE',
        'FIRMO_JEFE',
        'JEFE_ID',
        'FIRMO_APROBACION',
        'ESTADO_APROBACION',
        'MOTIVO_RECHAZO',
        'QUIEN_APROBACION',
        'FECHA_APRUEBA_SOLICITUD',
        'AUTORIZO_ID',
        'FIRMA_ALMACEN',
        'FECHA_ALMACEN_SOLICITUD',
        'FIRMO_ALMACENISTA',
        'FINALIZAR_SOLICITUD_ALMACEN',
        'GUARDO_SALIDA_INVENTARIO',
        'GUARDO_RETORNO_INVENTARIO',
        'NOEMPLEADO_PERMISO_VACACIONES',
        'FECHA_INGRESO_VACACIONES',
        'ANIO_SERVICIO_VACACIONES',
        'DIAS_CORRESPONDEN_VACACIONES',
        'DIAS_DISFRUTAR_VACACIONES',
        'FECHA_INICIO_VACACIONES',
        'FECHA_TERMINACION_VACACIONES',
        'FECHA_INICIALABORES_VACACIONES',
        'DIAS_PENDIENTES_VACACIONES',
        'DESDE_ANIO_VACACIONES',
        'HASTA_ANIO_VACACIONES',
        'AREA_VACACIONES',
        'DOCUMENTO_SOLICITUD',
        'SUBIR_DOCUMENTO',
        'CONTRATO_ID',
        'APLAZAR_RETORNO_ALMACEN',
        'FECHA_APLAZAMIENTO',
        'MOTIVO_APLAZAMIENTO',


        //// SOLICITUD DE ANTICIPO
        'CARGO_ANTICIPO',
        'CANTIDAD_ANTICIPO',
        'MONEDA_ANTICIPO',
        'CONCEPTOS_JSON',
        'TOTAL_CONCEPTO',
        'FECHA_INICIO_ANTICIPO',
        'FECHA_FIN_ANTICIPO',
        'DAR_BUENO_ANTICIPO',
        'VO_BO_ANTICIPO_USUARIO',
        'VO_BO_ANTICIPO_USUARIO_ID',
        'FECHA_VO_BO_ANTICIPO',
        'MOTIVO_RECHAZO_VOBO_ANTICIPO',
        'FIRMO_VOBO_ANTICIPO'




    ];
}
