@extends('principal.maestra')

@section('contenido')




<style>
    .bg-verde-suave {
        background-color: #d1e7dd !important;
    }

    .bg-rojo-suave {
        background-color: #f8d7da !important;
    }

    .color-vo {
        transition: background-color 0.3s ease;
    }
</style>



<div class="contenedor-contenido">
    <ol class="breadcrumb mb-5" style="display: flex; justify-content: center; align-items: center;">
        <h3 style="color: #ffffff; margin: 0;"> <i class="bi bi-check2-circle"></i>&nbsp;Solicitud de anticipo de gastos de viaje - Aprobación</h3>
    </ol>
    <div class="card-body">
        <table id="Tablasolicitudanticipoaprobacion" class="table table-hover bg-white table-bordered text-center w-100 TableCustom">
        </table>
    </div>
</div>

<div class="modal fade" id="miModal_RECURSOSEMPLEADOS" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl">
        <div class="modal-content">
            <form method="post" enctype="multipart/form-data" id="formularioRECURSOSEMPLEADO" style="background-color: #ffffff;">
                <div class="modal-header">
                    <h1 class="modal-title fs-5" id="exampleModalLabel">Recursos empleados</h1>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    {!! csrf_field() !!}


                    <div class="col-12 mb-3">
                        <label class="form-label">Seleccione el tipo *</label>
                        <select class="form-control" id="TIPO_SOLICITUD" name="TIPO_SOLICITUD" style="pointer-events:none; background-color:#e9ecef;">
                            <option value="" selected disabled>Seleccione una opción</option>
                            <option value="1">Aviso de ausencia y/o permiso</option>
                            <option value="2">Salida de almacén de materiales y/o equipos</option>
                            <option value="3">Solicitud de Vacaciones</option>
                            <option value="4">Solicitud de anticipo de gastos de viaje</option>
                        </select>
                    </div>

                    <div class="col-12 mt-3">
                        <div class="row">
                            <div class="col-9">
                                <label class="form-label">Solicitante </label>
                                <input type="text" class="form-control" id="SOLICITANTE_SALIDA" name="SOLICITANTE_SALIDA" readonly>
                            </div>

                            <div class="col-3">
                                <label class="form-label">Fecha de solicitud *</label>
                                <div class="input-group">
                                    <input type="text" class="form-control mydatepicker" placeholder="aaaa-mm-dd" id="FECHA_SALIDA" name="FECHA_SALIDA"
                                        style="pointer-events:none; background-color:#e9ecef;" required>
                                    <span class="input-group-text"><i class="bi bi-calendar-event"></i></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div id="SOLICITUD_ANTICIPO">
                        <div class="col-12 mt-3">
                            <div class="row">
                                <div class="col-4">
                                    <label class="form-label">Cargo *</label>
                                    <input type="text" class="form-control" id="CARGO_ANTICIPO" name="CARGO_ANTICIPO" readonly>
                                </div>
                                <div class="col-4">
                                    <label class="form-label">Solicitud *</label>
                                    <select class="form-control" id="SOLICITUD_TIPO" name="SOLICITUD_TIPO" required>
                                        <option value="" selected disabled>Seleccione una opción</option>
                                        <option value="1">Nacional</option>
                                        <option value="2">Extranjera</option>
                                    </select>
                                </div>
                                <div class="col-4">
                                    <label class="form-label">Moneda *</label>
                                    <select class="form-control" id="MONEDA_ANTICIPO" name="MONEDA_ANTICIPO" required>
                                        <option value="" disabled selected>Seleccione una opción</option>
                                        @foreach ($moneda as $catalogo)
                                        <option value="{{ $catalogo->ID_MONEDA }}">{{ $catalogo->TIPO_MONEDA }}</option>
                                        @endforeach
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="col-12 mt-3">
                            <div class="row">
                                <div class="col-6">
                                    <label class="form-label">Fecha inicio *</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control mydatepicker" placeholder="aaaa-mm-dd" id="FECHA_INICIO_ANTICIPO" name="FECHA_INICIO_ANTICIPO" required>
                                        <span class="input-group-text"><i class="bi bi-calendar-event"></i></span>
                                    </div>
                                </div>
                                <div class="col-6">
                                    <label class="form-label">Fecha fin *</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control mydatepicker" placeholder="aaaa-mm-dd" id="FECHA_FIN_ANTICIPO" name="FECHA_FIN_ANTICIPO" required>
                                        <span class="input-group-text"><i class="bi bi-calendar-event"></i></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="mt-3">
                            <div class="conceptodiv mt-4"></div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-4 mx-auto  text-center">
                                <div class="form-group">
                                    <label>Total</label>
                                    <input type="number" class="form-control floating-input text-center" id="TOTAL_CONCEPTO" name="TOTAL_CONCEPTO" step="0.01"
                                        value="0.00" readonly>
                                </div>
                            </div>
                        </div>

                        <div class="row mb-3" id="TASA_DIV" style="display: none;">
                            <div class="col-8 mx-auto">
                                <div class="d-flex">
                                    <div class="form-group w-50 text-center px-2">
                                        <label>Tasa de cambio</label>
                                        <input type="number" class="form-control text-center" id="TASA_CAMBIO" name="TASA_CAMBIO" step="0.01" value="0.00">
                                    </div>
                                    <div class="form-group w-50 text-center px-2">
                                        <label>Total pesos</label>
                                        <input type="number" class="form-control text-center" id="TOTAL_CONVERSION" name="TOTAL_CONVERSION" step="0.01" value="0.00" readonly>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="mt-3">
                        <label>Observaciones / motivo *</label>
                        <textarea class="form-control" id="OBSERVACIONES_REC" name="OBSERVACIONES_REC" rows="3"></textarea>
                    </div>

                    <input type="hidden" id="FIRMO_USUARIO" name="FIRMO_USUARIO" value="">

                    <div class="mt-3">
                        <label class="form-label">Firmado por</label>
                        <input type="text" id="FIRMADO_POR" name="FIRMADO_POR" class="form-control" readonly required>
                    </div>
                    <div id="VO_BO_ANTICIPO" style="display: block;">
                        <div class="col-12 mt-3 text-center">
                            <label class="form-label">Vo.Bo</label>
                            <select class="form-control" id="DAR_BUENO_ANTICIPO" name="DAR_BUENO_ANTICIPO" required>
                                <option value="0" selected disabled>Seleccione una opción</option>
                                <option value="1">Aprobada</option>
                                <option value="2">Rechazada</option>
                            </select>
                        </div>
                        <div class="col-12 mt-3" id="MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV" style="display: none;">
                            <label class="form-label">Motivo del rechazo </label>
                            <textarea class="form-control" id="MOTIVO_RECHAZO_VOBO_ANTICIPO" name="MOTIVO_RECHAZO_VOBO_ANTICIPO" rows="3" placeholder="Escriba el motivo de rechazo..."></textarea>
                        </div>

                        <div class="col-12 mt-3">
                            <div class="row">
                                <div class="col-8">
                                    <label class="form-label">Visto bueno</label>
                                    <input type="text" class="form-control" id="VO_BO_ANTICIPO_USUARIO" name="VO_BO_ANTICIPO_USUARIO" readonly required>
                                </div>
                                <div class="col-4">
                                    <label class="form-label">Fecha Vo.Bo*</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control mydatepicker" placeholder="aaaa-mm-dd" id="FECHA_VO_BO_ANTICIPO" name="FECHA_VO_BO_ANTICIPO" style="pointer-events:none; background-color:#e9ecef;" required>
                                        <span class="input-group-text"><i class="bi bi-calendar-event"></i></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <input type="hidden" id="FIRMO_VOBO_ANTICIPO" name="FIRMO_VOBO_ANTICIPO" value="">


                    <div id="APROBACION_ANTICIPO" style="display: block;">
                        <div class="col-12 mt-3">
                            <label>Estado de Aprobación</label>
                            <select class="form-control" id="ESTADO_APROBACION_ANTICIPO" name="ESTADO_APROBACION_ANTICIPO" required>
                                <option value="" selected disabled>Seleccione una opción</option>
                                <option value="Aprobada">Aprobada</option>
                                <option value="Rechazada">Rechazada</option>
                            </select>
                        </div>

                        <div class="col-12 mt-3" id="motivo-rechazo-anticipo" style="display: none;">
                            <label>Motivo del rechazo del que aprobo</label>
                            <textarea class="form-control" id="MOTIVO_RECHAZO_APROBACION_ANTICIPO" name="MOTIVO_RECHAZO_APROBACION_ANTICIPO" rows="3" placeholder="Escriba el motivo de rechazo..."></textarea>
                        </div>

                        <div class="col-12 mt-3">
                            <div class="row">
                                <div class="col-8">
                                    <label for="APROBACION">Quien aprueba</label>
                                    <input type="text" class="form-control" id="APROBACION_ANTICIPO_USUARIO" name="APROBACION_ANTICIPO_USUARIO" readonly required>
                                </div>
                                <div class="col-4">
                                    <label>Fecha *</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control mydatepicker" placeholder="aaaa-mm-dd" id="FECHA_APROBACION_ANTICIPO" name="FECHA_APROBACION_ANTICIPO" style="pointer-events:none; background-color:#e9ecef;" required>
                                        <span class="input-group-text"><i class="bi bi-calendar-event"></i></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-12 mt-3" id="DIV_FIRMAR_APROBACION" style="display:none; margin-top:10px;">
                        <div class="row justify-content-center">
                            <div class="col-6 text-center">
                                <button type="button"
                                    id="FIRMAR_ANTICIPO_APROBACION"
                                    class="btn btn-info"
                                    data-usuario="{{ Auth::user()->EMPLEADO_NOMBRE }} {{ Auth::user()->EMPLEADO_APELLIDOPATERNO }} {{ Auth::user()->EMPLEADO_APELLIDOMATERNO }}">
                                    <i class="bi bi-pen-fill"></i> Firmar aprobación
                                </button>
                            </div>
                        </div>
                    </div>

                    <input type="hidden" id="FIRMO_APROBACION_ANTICIPO" name="FIRMO_APROBACION_ANTICIPO" value="">


                    <div class="col-12 mt-3">
                        <label>Subir documento </label>
                        <div id="estado-container" class="p-2 rounded">
                            <select class="form-control" id="SUBIR_SOLICITUD_PDF" name="SUBIR_SOLICITUD_PDF">
                                <option value="" selected disabled>Seleccione una opción</option>
                                <option value="Sí">Sí</option>
                                <option value="No">No</option>
                            </select>
                        </div>
                    </div>

                    <div class="mb-3" id="SUBIR_DOCUMENTOS_SOLICITUDES" style="display: none;">
                        <label>Subir documento *</label>
                        <div class="input-group">
                            <input type="file" class="form-control" id="SOLICITUD_ANTICIPO_PDF" name="SOLICITUD_ANTICIPO_PDF" accept=".pdf" style="width: auto; flex: 1;" required>
                            <button type="button" class="btn btn-light btn-sm ms-2" id="quitar_recibo" style="display:none;">Quitar archivo</button>
                        </div>
                    </div>
                    <div id="RECIBO_ERROR" class="text-danger" style="display:none;">Por favor, sube un archivo PDF</div>


                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-danger" data-bs-dismiss="modal">Cerrar</button>
                    <button type="submit" class="btn btn-success" id="guardaRECEMPLEADOS" style="display: block;">Guardar</button>
                </div>
            </form>
        </div>
    </div>
</div>





<script>
    var viatico = @json($viatico);
</script>



@endsection