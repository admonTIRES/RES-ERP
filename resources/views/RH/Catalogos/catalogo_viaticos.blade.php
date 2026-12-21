@extends('principal.maestra')

@section('contenido')



<div class="contenedor-contenido">
    <ol class="breadcrumb mb-5">
        <h3 style="color: #ffffff; margin: 0;">&nbsp;Conceptos de viáticos</h3>


        <button type="button" class="btn btn-light waves-effect waves-light" id="NUEVO_CONCEPTO" style="margin-left: auto;">
            Nuevo &nbsp;<i class="bi bi-plus-circle"></i>
        </button>
    </ol>

    <div class="card-body">
        <table id="Tablaconceptoviaticos" class="table table-hover bg-white table-bordered text-center w-100 TableCustom">

        </table>
    </div>

</div>



<div class="modal fade" id="miModal_viaticos" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <form method="post" enctype="multipart/form-data" id="formularioviativos" style="background-color: #ffffff;">
                <div class="modal-header">
                    <h1 class="modal-title fs-5" id="exampleModalLabel">Nuevo concepto</h1>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    {!! csrf_field() !!}

                    <ul class="nav nav-tabs mb-3" id="tabsConcepto" role="tablist">
                        <li class="nav-item" role="presentation">
                            <button class="nav-link active" id="tab1-concepto" data-bs-toggle="tab" data-bs-target="#contenido-concepto" type="button" role="tab">Concepto</button>
                        </li>
                        <li class="nav-item" role="presentation">
                            <button class="nav-link" id="tab2-historial" data-bs-toggle="tab" data-bs-target="#contenido-historial" type="button" role="tab">Historial</button>
                        </li>
                    </ul>

                    <div class="tab-content">
                        <div class="tab-pane fade show active" id="contenido-concepto" role="tabpanel">
                            <div class="mb-3">
                                <label>Nombre del concepto *</label>
                                <input type="text" class="form-control" id="NOMBRE_CONCEPTO" name="NOMBRE_CONCEPTO" required>
                            </div>
                            <h5 class="text-center">Tarifas</h5>
                            <div class="col-12">
                                <div class="row">
                                    <div class="col-4 mt-4">
                                        <label>Diaria nacional</label>
                                        <input type="number" class="form-control" id="TARIFA_DIARIA_NACIONAL" name="TARIFA_DIARIA_NACIONAL">
                                    </div>
                                    <div class="col-4 mt-4">
                                        <label>Diaria internacional </label>
                                        <input type="number" class="form-control" id="TARIFA_DIARIA_INTERNACIONAL" name="TARIFA_DIARIA_INTERNACIONAL">
                                    </div>
                                    <div class="col-4">
                                        <label>Diaria con desayuno incluido en el hotel </label>
                                        <input type="number" class="form-control" id="TARIFA_DIARIA_DESAYUNO" name="TARIFA_DIARIA_DESAYUNO">
                                    </div>
                                    <div class="col-12 mt-4">
                                        <label>Seleccionar cuál tarifa aplica</label>
                                        <select class="form-control" id="CUAL_APLICA" name="CUAL_APLICA" required>
                                            <option value="" selected disabled>Seleccione una opción</option>
                                            <option value="1">Diaria nacional</option>
                                            <option value="2">Diaria internacional</option>
                                            <option value="3">Diaria con desayuno incluido en el hotel</option>
                                        </select>
                                    </div>

                                </div>
                            </div>
                            <div class="mt-3">
                                <label>Seleccionar año para agregar al historial</label>
                                <select class="form-select" id="ANIO_HISTORIAL" name="ANIO_HISTORIAL">
                                    <option value="" selected disabled>Año</option>
                                    <script>
                                        const currentYear = new Date().getFullYear();
                                        for (let i = currentYear; i >= 2017; i--) {
                                            document.write('<option value="' + i + '">' + i + '</option>');
                                        }
                                    </script>
                                </select>
                            </div>


                            <div class="mt-3 text-end">
                                <button type="button" class="btn btn-primary" id="enviarhistorialconcepto"><i class="bi bi-clock-history"></i>&nbsp; Enviar al historial</button>
                            </div>



                        </div>
                        <div class="tab-pane fade" id="contenido-historial" role="tabpanel">
                            <ol class="breadcrumb mb-5" style="display: flex; justify-content: center; align-items: center;">
                                <h3 style="color: #ffffff; margin: 0;">&nbsp;Historial</h3>
                            </ol>
                            <div class="card-body">
                                <div class="card-body position-relative" id="tabla_activo" style="display: block;">
                                    <i id="loadingIcon" class="bi bi-arrow-repeat position-absolute spin" style="top: 10px; left: 10px; font-size: 24px; display: none;"></i>
                                    <table id="Tablahistorialconcepto" class="table table-hover bg-white table-bordered text-center w-100 TableCustom"></table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-danger" data-bs-dismiss="modal">Cerrar</button>
                    <button type="submit" class="btn btn-success" id="guardarviaticos">Guardar</button>
                </div>
            </form>
        </div>
    </div>
</div>



@endsection