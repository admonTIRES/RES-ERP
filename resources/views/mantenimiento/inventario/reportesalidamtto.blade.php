@extends('principal.maestramantenimiento')

@section('contenido')

<style>
    .dropify-wrapper {
        height: 270px !important;
        border-radius: 5px;
        box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
        text-align: center;
    }

    .dropify-message p {
        font-size: 14px;
        margin: 0;
    }

    .bg-verde-suave {
        background-color: #d4edda !important;
    }

    .bg-rojo-suave {
        background-color: #f8d7da !important;
    }

    .bg-amarrillo-suave {
        background-color: #fff3cd !important;
    }

    .bg-naranja-suave {
        background-color: #efd8b9 !important;
    }

    .bg-azul-suave {
        background-color: #bff4fe !important;
    }


    .tabla-scroll-wrapper {
        width: 100%;
    }

    .tabla-scroll-top {
        overflow-x: auto;
        height: 20px;
        background: #f8f9fa;
    }

    .tabla-scroll-top .scroll-inner {
        height: 1px;
        background: transparent;
    }

    .tabla-scroll-bottom {
        overflow-x: auto;
        margin-top: 5px;
    }



    #Tablainventariomantenimiento td.col-justificacion {
        white-space: normal !important;
        overflow: visible !important;
        text-overflow: unset !important;
        word-wrap: break-word !important;
        text-align: center !important;
        vertical-align: middle !important;
        height: auto !important;
        line-height: 1.3em;
    }


    #Tablainventariomantenimiento td {
        word-wrap: break-word;
        white-space: normal !important;
    }


    .progress {
        background-color: #eee;
        border-radius: 10px;
        overflow: hidden;
    }

    .progress div {
        height: 100%;
        transition: width 0.5s ease;
    }


    .filtro-color {
        cursor: pointer;
        transition: 0.3s;
    }

    .filtro-color:hover {
        opacity: 0.7;
    }

    .filtro-color.active {
        border: 2px solid #000;
    }

    .progress {
        background-color: #eee;
        border-radius: 10px;
        overflow: hidden;
    }
</style>


<div class="contenedor-contenido">
    <ol class="breadcrumb mb-5" style="display: flex; justify-content: center; align-items: center;">
        <h3 class="mb-0 text-white">
            <i class="bi bi-card-list me-2"></i> Reporte salida de almacén
        </h3>
    </ol>

    <div class="row justify-content-center align-items-end mb-4">
        <div class="col-md-3 text-center">
            <label>Fecha inicio</label>
            <div class="input-group">
                <input type="text" class="form-control mydatepicker" placeholder="aaaa-mm-dd" id="FECHA_INICIO">
                <span class="input-group-text">
                    <i class="bi bi-calendar-event"></i>
                </span>
            </div>
        </div>
        <div class="col-md-3 text-center">
            <label>Fecha fin</label>
            <div class="input-group">
                <input type="text" class="form-control mydatepicker" placeholder="aaaa-mm-dd" id="FECHA_FIN">
                <span class="input-group-text">
                    <i class="bi bi-calendar-event"></i>
                </span>
            </div>
        </div>
        <div class="col-md-2 d-flex">
            <button
                type="button"
                class="btn btn-primary btn-circle"
                id="btnFiltrarMR"
                title="Filtrar"
                data-bs-toggle="tooltip"
                data-bs-placement="top">
                <i class="bi bi-filter"></i>
            </button>
        </div>
    </div>

    <div class="card-body">
        <table id="Tablareportesalidamtto" class="table table-hover bg-white table-bordered text-center w-100 TableCustom">
        </table>
    </div>
    
</div>




@endsection