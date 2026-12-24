//VARIABLES
ID_FORMULARIO_RECURSOS_EMPLEADOS = 0


ID_COMPROBACION_GASTOS = 0
var comprobacion_id = null; 



const ModalREC = document.getElementById('miModal_RECURSOSEMPLEADOS');
ModalREC.addEventListener('hidden.bs.modal', event => {

    ID_FORMULARIO_RECURSOS_EMPLEADOS = 0;
    document.getElementById('formularioRECURSOSEMPLEADO').reset();

    $('#FECHA_ESTIMADA').hide();
    $('#SALIDA_ALMACEN').hide();
    $('#PERMISO_AUSENCIA').hide();
    $('#SOLICITUD_VACACIONES').hide();
    $('#SOLICITUD_ANTICIPO').hide();
    $('#EXPLIQUE_PERMISO').hide();
    $('#DIV_FIRMAR').show();
    $('#VISTO_BUENO_JEFE').hide();
    $('#APROBACION_DIRECCION').hide();
    $('#motivo-rechazo-container').hide();

    $('#DIV_FIRMA_ALMACENISTA').hide();


    $('#VO_BO_ANTICIPO').hide();
    $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').hide();
    $('#APROBACION_ANTICIPO').hide();
    $('#motivo-rechazo-anticipo').hide();
    
    $('#tab2-comprobacion').hide();

    
    document.querySelector('.materialesdiv').innerHTML = '';
    contadorMateriales = 1;

    document.querySelector('.conceptodiv').innerHTML = '';
    contadorConceptos = 1;

    document.getElementById("guardaRECEMPLEADOS").disabled = false;

    const inputFecha = document.getElementById("FECHA_SALIDA");
    if (inputFecha) {
        inputFecha.classList.remove("is-invalid"); 
    }

    if (typeof Swal !== "undefined") {
        Swal.close();
    }

    
    document.getElementById('FIRMO_ALMACENISTA').value = "0"; 
    document.getElementById('FIRMO_USUARIO').value = "0"; 

    $("#tab1-solicitud").click();
    

    comprobacion_id = 0; 

});



$("#NUEVO_RECUROSEMPLEADO").click(function (e) {
    e.preventDefault();
  
    $('#formularioRECURSOSEMPLEADO').each(function(){
        this.reset();
    });

    $(".materialesdiv").empty();

    $("#miModal_RECURSOSEMPLEADOS").modal("show");
   
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    const fechaHoy = `${yyyy}-${mm}-${dd}`;

    $("#FECHA_SALIDA").val(fechaHoy);
   

    comprobacion_id = 0; 

});

/// MATERIALES SALIDA ALMACEN 
let contadorMateriales = 1; 

document.addEventListener("DOMContentLoaded", function () {
    const botonMaterial = document.getElementById('botonmaterial');
    const contenedorMateriales = document.querySelector('.materialesdiv');
    const fechaEstimadoDiv = document.getElementById("FECHA_ESTIMADA"); // 

    botonMaterial.addEventListener('click', function () {
        agregarMaterial();
    });

    function agregarMaterial() {
        const divMaterial = document.createElement('div');
        divMaterial.classList.add('row', 'material-item', 'mt-1');
        divMaterial.innerHTML = `
            <div class="col-1 mt-2">
                <label class="form-label">N°</label>
                <input type="text" class="form-control" name="NUMERO_ORDEN" value="${contadorMateriales}" readonly>
            </div>
            <div class="col-5 mt-2">
                <label class="form-label">Descripción</label>
                <input type="text" class="form-control" name="DESCRIPCION" required>
            </div>
            <div class="col-1 mt-2">
                <label class="form-label">Cantidad</label>
                <input type="number" class="form-control" name="CANTIDAD" required>
            </div>
            <div class="col-3 mt-2">
                <label class="form-label">¿El material o equipo retorna?*</label>
                <select class="form-control retorna_material" name="RETORNA_EQUIPO" required>
                    <option value="0" disabled selected>Seleccione una opción</option>
                    <option value="1">Sí</option>
                    <option value="2">No</option>
                </select>
            </div>
            <div class="col-2 mt-3">
                 <br>
                 <button type="button" class="btn btn-danger botonEliminarMaterial" title="Eliminar">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        contenedorMateriales.appendChild(divMaterial);

        contadorMateriales++;
    
        document.getElementById("guardaRECEMPLEADOS").disabled = false;

    
        const botonEliminar = divMaterial.querySelector('.botonEliminarMaterial');
        botonEliminar.addEventListener('click', function () {
            contenedorMateriales.removeChild(divMaterial);
       actualizarNumerosOrden(); 

            if (contenedorMateriales.querySelectorAll('.material-item').length === 0) {
                document.getElementById("guardaRECEMPLEADOS").disabled = true;
            }
        });
        
        const selectRetorna = divMaterial.querySelector('.retorna_material');
        selectRetorna.addEventListener('change', function () {
            revisarSelects();
        });
    }

 
});

 function actualizarNumerosOrden() {
        const materiales = document.querySelectorAll('.material-item');
        let nuevoContador = 1;
        materiales.forEach(material => {
            material.querySelector('input[name="NUMERO_ORDEN"]').value = nuevoContador;
            nuevoContador++;
        });
        contadorMateriales = nuevoContador;
}
    
/// CONCEPTOS

let contadorConceptos = 1;

document.addEventListener("DOMContentLoaded", function () {

    const botonMaterial = document.getElementById('botonconcepto');
    const contenedorConceptos = document.querySelector('.conceptodiv');
    const btnGuardar = document.getElementById("guardaRECEMPLEADOS");
    const inputTotalGeneral = document.getElementById("TOTAL_CONCEPTO");
    const inputDiasSolicitud = document.getElementById("DIAS_SOLICITUD");

    botonMaterial.addEventListener('click', function () {
        agregarMaterial();
    });

    // OBTENER DIAS DE LA SOLICITUD

    function obtenerDiasSolicitud() {

        return Math.max(
            0,
            Math.trunc(Number(inputDiasSolicitud.value) || 0)
        );
    }

    // ACTUALIZAR CANTIDADES CUANDO CAMBIEN LOS DIAS

    $(inputDiasSolicitud).on('change input', function () {

        const dias = obtenerDiasSolicitud();

        contenedorConceptos.querySelectorAll('.cantidad').forEach(input => {

            input.value = dias > 0 ? dias : '';

            input.dispatchEvent(new Event('input', {
                bubbles: true
            }));

        });

        calcularTotalGeneral();

    });

    function convertirCentavos(valor) {

        const partes = String(valor || "0").split(".");
        const enteros = Number(partes[0]) || 0;
        const decimales = Number(
            (partes[1] || "").padEnd(2, "0").slice(0, 2)
        );

        return (enteros * 100) + decimales;
    }

    function formatoImporte(centavos) {

        const enteros = Math.trunc(centavos / 100);
        const decimales = String(centavos % 100).padStart(2, "0");

        return `${enteros}.${decimales}`;
    }

    function calcularTotalGeneral() {

        let totalGeneral = 0;

        contenedorConceptos.querySelectorAll('.total').forEach(input => {

            totalGeneral += convertirCentavos(input.value);

        });

        inputTotalGeneral.value = formatoImporte(totalGeneral);
    }

    function obtenerTarifaConcepto(conceptoSeleccionado) {

        if (!conceptoSeleccionado) {
            return null;
        }

        switch (String(conceptoSeleccionado.CUAL_APLICA)) {

            case "1":
                return conceptoSeleccionado.TARIFA_DIARIA_NACIONAL;

            case "2":
                return conceptoSeleccionado.TARIFA_DIARIA_INTERNACIONAL;

            case "3":
                return conceptoSeleccionado.TARIFA_DIARIA_DESAYUNO;

            default:
                return null;
        }
    }

    function agregarMaterial() {

        // OBTENER LOS DIAS ACTUALES DE LA SOLICITUD

        const diasSolicitud = obtenerDiasSolicitud();

        const divMaterial = document.createElement('div');

        divMaterial.classList.add('row', 'concepto-item', 'mt-1');

        divMaterial.innerHTML = `
            <div class="col-1 mt-2">
                <label class="form-label">Aprobado</label>
                <select class="form-select" name="CHECK_MATERIAL" disabled>
                    <option value=""></option>
                    <option value="SI">Sí</option>
                    <option value="NO">No</option>
                </select>
            </div>
            <div class="col-1 mt-2">
                <label class="form-label">N°</label>
                <input type="text" class="form-control" name="NUMERO_CONCEPTO" value="${contadorConceptos}" readonly>
            </div>

            <div class="col-4 mt-2">
                <label class="form-label">Concepto *</label>
                <select class="form-control select-concepto" name="CONCEPTO" required>
                    <option value="" disabled selected>Seleccione una opción</option>
                </select>
            </div>

            <div class="col-1 mt-2">
                <label class="form-label">Tarifa *</label>
                <input type="number" class="form-control tarifa" name="TARIFA" min="0" step="0.01" required>
            </div>

            <div class="col-1 mt-2">
                <label class="form-label">Cantida</label>
                <input type="number" class="form-control cantidad" name="CANTIDAD" min="1" step="1" value="${diasSolicitud > 0 ? diasSolicitud : ''}" readonly required >
            </div>

            <div class="col-2 mt-2">
                <label class="form-label">Total</label>
                <input type="number" class="form-control total" name="TOTAL" step="0.01" value="0.00" readonly required>
            </div>
            <div class="col-1 mt-2">
                    <label class="form-label">Vo. Bo</label>
                    <select class="form-select" name="CHECK_VO" disabled>
                        <option value=""></option>
                        <option value="SI">Sí</option>
                        <option value="NO">No</option>
                    </select>
                </div>
            <div class="col-1 mt-3">
                <br>
                <button type="button" class="btn btn-danger botonEliminarMaterial" title="Eliminar">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        contenedorConceptos.appendChild(divMaterial);

        contadorConceptos++;

        btnGuardar.disabled = false;

        const selectConcepto = divMaterial.querySelector('.select-concepto');
        const inputTarifa = divMaterial.querySelector('.tarifa');
        const inputCantidad = divMaterial.querySelector('.cantidad');
        const inputTotal = divMaterial.querySelector('.total');

        viatico.forEach(item => {

            const option = document.createElement('option');

            option.value = item.ID_CATALOGO_VIATICO;
            option.textContent = item.NOMBRE_CONCEPTO;

            selectConcepto.appendChild(option);

        });

        function calcularTotal() {

            const tarifa = convertirCentavos(inputTarifa.value);

            const cantidad = Math.trunc(
                Number(inputCantidad.value) || 0
            );

            const total = tarifa * cantidad;

            inputTotal.value = formatoImporte(total);

            calcularTotalGeneral();
        }

        selectConcepto.addEventListener('change', function () {

            const conceptoSeleccionado = viatico.find(item =>
                String(item.ID_CATALOGO_VIATICO) === String(this.value)
            );

            inputTarifa.value = "";
            inputTarifa.readOnly = false;

            if (conceptoSeleccionado) {

                const tarifaDefinida = obtenerTarifaConcepto(
                    conceptoSeleccionado
                );

                if (
                    tarifaDefinida !== null &&
                    tarifaDefinida !== undefined &&
                    String(tarifaDefinida).trim() !== ""
                ) {

                    if (
                        Number.isFinite(Number(tarifaDefinida)) &&
                        Number(tarifaDefinida) >= 0
                    ) {

                        inputTarifa.value = formatoImporte(
                            convertirCentavos(tarifaDefinida)
                        );

                        inputTarifa.readOnly = true;

                    } else {

                        console.error(
                            "La tarifa definida no es numérica:",
                            tarifaDefinida
                        );

                        inputTarifa.value = "";
                        inputTarifa.readOnly = false;
                    }

                } else {

                    inputTarifa.value = "";
                    inputTarifa.readOnly = false;
                }
            }

            calcularTotal();

        });

        inputTarifa.addEventListener('input', calcularTotal);

        inputCantidad.addEventListener('input', calcularTotal);

        const botonEliminar = divMaterial.querySelector(
            '.botonEliminarMaterial'
        );

        botonEliminar.addEventListener('click', function () {

            contenedorConceptos.removeChild(divMaterial);

            actualizarNumerosOrdenConcepto();

            calcularTotalGeneral();

            if (
                contenedorConceptos.querySelectorAll('.concepto-item').length === 0
            ) {

                btnGuardar.disabled = true;
            }

        });

        calcularTotalGeneral();
    }

    calcularTotalGeneral();

});

function actualizarNumerosOrdenConcepto() {

    const materiales = document.querySelectorAll('.concepto-item');

    let nuevoContadorConcepto = 1;

    materiales.forEach(material => {

        material.querySelector(
            'input[name="NUMERO_CONCEPTO"]'
        ).value = nuevoContadorConcepto;

        nuevoContadorConcepto++;

    });

    contadorConceptos = nuevoContadorConcepto;
}


$(document).ready(function () {

    function calcularDiasSolicitud() {

        const fechaInicio = $('#FECHA_INICIO_ANTICIPO').val();
        const fechaFin = $('#FECHA_FIN_ANTICIPO').val();

        if (fechaInicio && fechaFin) {

            const inicio = new Date(fechaInicio + 'T00:00:00Z');
            const fin = new Date(fechaFin + 'T00:00:00Z');

            if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {

                $('#DIAS_SOLICITUD').val('').trigger('change');

                return;
            }

            if (fin < inicio) {

                $('#DIAS_SOLICITUD').val('').trigger('change');

                Swal.fire({
                    icon: 'warning',
                    title: 'Fecha incorrecta',
                    text: 'La fecha fin no puede ser menor que la fecha inicio.'
                });

                $('#FECHA_FIN_ANTICIPO').val('');

                return;
            }

            const diferencia = fin.getTime() - inicio.getTime();

            const dias = Math.floor(
                diferencia / (1000 * 60 * 60 * 24)
            ) + 1;

            $('#DIAS_SOLICITUD').val(dias).trigger('change');

        } else {

            $('#DIAS_SOLICITUD').val('').trigger('change');

        }
    }

    $(document).on(
        'change changeDate clearDate',
        '#FECHA_INICIO_ANTICIPO, #FECHA_FIN_ANTICIPO',
        function () {

            calcularDiasSolicitud();

        }
    );

});



$("#guardaRECEMPLEADOS").click(function (e) {
    e.preventDefault();

        formularioValido = validarFormulario3($('#formularioRECURSOSEMPLEADO'))

    
    if (formularioValido) {

        
        var documentos = [];
        $(".material-item").each(function() {
            var documento = {


                'DESCRIPCION': $(this).find("input[name='DESCRIPCION']").val(),
                'CANTIDAD': $(this).find("input[name='CANTIDAD']").val(),
                'RETORNA_EQUIPO': $(this).find("select[name='RETORNA_EQUIPO']").val(),


            };
            documentos.push(documento);
        });

        var conceptos = [];
        $(".concepto-item").each(function() {
            var concepto = {

                'CONCEPTO': $(this).find("select[name='CONCEPTO']").val(),
                'TARIFA': $(this).find("input[name='TARIFA']").val(),
                'CANTIDAD': $(this).find("input[name='CANTIDAD']").val(),
                'TOTAL': $(this).find("input[name='TOTAL']").val(),
                'CHECK_VO': $(this).find("select[name='CHECK_VO']").val(),
                'CHECK_MATERIAL': $(this).find("select[name='CHECK_MATERIAL']").val()
            };
            conceptos.push(concepto);
        });



        const requestData = {
            api: 1,
            ID_FORMULARIO_RECURSOS_EMPLEADOS: ID_FORMULARIO_RECURSOS_EMPLEADOS,
            MATERIALES_JSON: JSON.stringify(documentos),
            CONCEPTOS_JSON: JSON.stringify(conceptos)

        };

        if (ID_FORMULARIO_RECURSOS_EMPLEADOS == 0) {
        
        alertMensajeConfirm({
            title: "¿Desea guardar la información?",
            text: "Al guardarla, se podra usar",
            icon: "question",
        },async function () { 

            await loaderbtn('guardaRECEMPLEADOS')
            await ajaxAwaitFormData(requestData,'RecempleadoSave', 'formularioRECURSOSEMPLEADO', 'guardaRECEMPLEADOS', { callbackAfter: true, callbackBefore: true }, () => {

        
               

                Swal.fire({
                    icon: 'info',
                    title: 'Espere un momento',
                    text: 'Estamos guardando la información',
                    showConfirmButton: false
                })

                $('.swal2-popup').addClass('ld ld-breath')
        
                
            }, function (data) {
                    

                ID_FORMULARIO_RECURSOS_EMPLEADOS = data.mr.ID_FORMULARIO_RECURSOS_EMPLEADOS
                    alertMensaje('success','Información guardada correctamente', 'Esta información esta lista para usarse',null,null, 1500)
                     $('#miModal_RECURSOSEMPLEADOS').modal('hide')
                    document.getElementById('formularioRECURSOSEMPLEADO').reset();
                    Tablarecempleados.ajax.reload()

        
            })
            
            
            
        }, 1)
        
    } else {
            alertMensajeConfirm({
            title: "¿Desea editar la información de este formulario?",
            text: "Al guardarla, se podra usar",
            icon: "question",
        },async function () { 

            await loaderbtn('guardaRECEMPLEADOS')
            await ajaxAwaitFormData(requestData,'RecempleadoSave', 'formularioRECURSOSEMPLEADO', 'guardaRECEMPLEADOS', { callbackAfter: true, callbackBefore: true }, () => {
        
                Swal.fire({
                    icon: 'info',
                    title: 'Espere un momento',
                    text: 'Estamos guardando la información',
                    showConfirmButton: false
                })

                $('.swal2-popup').addClass('ld ld-breath')
        
                
            }, function (data) {
                    
                setTimeout(() => {

                    
                    ID_FORMULARIO_RECURSOS_EMPLEADOS = data.mr.ID_FORMULARIO_RECURSOS_EMPLEADOS
                    alertMensaje('success', 'Información editada correctamente', 'Información guardada')
                     $('#miModal_RECURSOSEMPLEADOS').modal('hide')
                    document.getElementById('formularioRECURSOSEMPLEADO').reset();
                    Tablarecempleados.ajax.reload()


                }, 300);  
            })
        }, 1)
    }

} else {
    alertToast('Por favor, complete todos los campos del formulario.', 'error', 2000)

}
    
});

var Tablarecempleados = $("#Tablarecempleados").DataTable({
    language: { url: "https://cdn.datatables.net/plug-ins/1.10.15/i18n/Spanish.json" },
    lengthChange: true,
    lengthMenu: [
        [10, 25, 50, -1],
        [10, 25, 50, 'All']
    ],
    info: false,
    paging: true,
    searching: true,
    filtering: true,
    scrollY: '65vh',
    scrollCollapse: true,
    responsive: true,
    ajax: {
        dataType: 'json',
        data: {},
        method: 'GET',
        cache: false,
        url: '/Tablarecempleados',
        beforeSend: function () {
            mostrarCarga();
        },
        complete: function () {
            Tablarecempleados.columns.adjust().draw();
            ocultarCarga();
        },
        error: function (jqXHR, textStatus, errorThrown) {
            alertErrorAJAX(jqXHR, textStatus, errorThrown);
        },
        dataSrc: 'data'
    },
    order: [[0, 'desc']], 
   columns: [
    { 
        data: null,
        render: function(data, type, row, meta) {
            return meta.row + 1; 
        }
    },
    { data: 'TIPO_SOLICITUD_TEXTO' },
    { data: 'SOLICITANTE_SALIDA' },    
    { data: 'FECHA_SALIDA' },    
    { data: 'OBSERVACIONES_REC' },    
    { data: 'ESTADO_REVISION' }, 
    { data: 'ESTATUS' },          
    { data: 'BTN_EDITAR' },
    { data: 'BTN_VISUALIZAR' },

],

columnDefs: [
    { targets: 0, title: '#', className: 'all text-center' },
    { targets: 1, title: 'Tipo de solicitud', className: 'all text-center' },
    { targets: 2, title: 'Nombre del solicitante', className: 'all text-center' }, 
    { targets: 3, title: 'Fecha de solicitud', className: 'all text-center' },
    { targets: 4, title: 'Motivo', className: 'all text-center descripcion-column' },
    { targets: 5, title: 'Vo. Bo ', className: 'all text-center' },
    { targets: 6, title: 'Estatus', className: 'all text-center' }, 
    { targets: 7, title: 'Editar', className: 'all text-center' },
    { targets: 8, title: 'Visualizar', className: 'all text-center' },

]

});

$(document).ready(function() {
    $('#Tablarecempleados tbody').on('click', 'td>button.VISUALIZAR', function () {

    var tr = $(this).closest('tr');
    var row = Tablarecempleados.row(tr);
    
    hacerSoloLectura(row.data(), '#miModal_RECURSOSEMPLEADOS');

    ID_FORMULARIO_RECURSOS_EMPLEADOS = row.data().ID_FORMULARIO_RECURSOS_EMPLEADOS;  
    comprobacion_id = row.data().ID_FORMULARIO_RECURSOS_EMPLEADOS;
        
    $("#tab1-solicitud").click();
    
    cargarMaterialesDesdeJSON(row.data().MATERIALES_JSON);
    cargarConceptosDesdeJSON(row.data().CONCEPTOS_JSON);

    editarDatoTabla(row.data(), 'formularioRECURSOSEMPLEADO', 'miModal_RECURSOSEMPLEADOS', 1);
     
    if (row.data().TIPO_SOLICITUD === "1") {
        $('#PERMISO_AUSENCIA').show();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
        $("#tab2-comprobacion").hide();
    } else if (row.data().TIPO_SOLICITUD === "2") {
        $('#SALIDA_ALMACEN').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
        $("#tab2-comprobacion").hide();
    } else if (row.data().TIPO_SOLICITUD === "3") {
        $('#SOLICITUD_VACACIONES').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_ANTICIPO').hide();
        $("#tab2-comprobacion").hide();
    } else if (row.data().TIPO_SOLICITUD === "4") {
        $('#SOLICITUD_ANTICIPO').show();
        $('#SOLICITUD_VACACIONES').hide();
        $('#PERMISO_AUSENCIA').hide();
        $('#SALIDA_ALMACEN').hide();
    }

    if (row.data().CONCEPTO_PERMISO === "9") {
        $('#EXPLIQUE_PERMISO').show();
    } else {
        $('#EXPLIQUE_PERMISO').hide();
    }

    if (row.data().FIRMO_USUARIO === "1") {
        $('#DIV_FIRMAR').hide();
    } else  {
        $('#DIV_FIRMAR').show();
    } 
        
   if (row.data().DAR_BUENO == 1) { 
        $('#VISTO_BUENO_JEFE').show();
        $('#MOTIVO_RECHAZO_JEFE_DIV').hide();
    } else if (row.data().DAR_BUENO == 2) {
        $('#VISTO_BUENO_JEFE').show();
        $('#MOTIVO_RECHAZO_JEFE_DIV').show();
    } else {
        $('#VISTO_BUENO_JEFE').hide();
        $('#MOTIVO_RECHAZO_JEFE_DIV').hide();
    }

    if (row.data().ESTADO_APROBACION === "Aprobada") {
        $('#motivo-rechazo-container').hide();   
        $('#APROBACION_DIRECCION').show();
    } else if (row.data().ESTADO_APROBACION === "Rechazada") {
        $('#APROBACION_DIRECCION').show();
        $('#motivo-rechazo-container').show();
    } else {
        $('#motivo-rechazo-container').hide();   
        $('#APROBACION_DIRECCION').hide();
    }

     if (row.data().FIRMO_ALMACENISTA === "1") {
        $('#DIV_FIRMA_ALMACENISTA').show();
    } else  {
        $('#DIV_FIRMA_ALMACENISTA').hide();
    } 

    if (row.data().DAR_BUENO_ANTICIPO == 1) { 
        $('#VO_BO_ANTICIPO').show();
        $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').hide();

    } else if (row.data().DAR_BUENO_ANTICIPO == 2) {
        $('#VO_BO_ANTICIPO').show();
        $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').show();

    } else {
        $('#VO_BO_ANTICIPO').hide();
        $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').hide();
    }
        
    if (row.data().ESTADO_APROBACION_ANTICIPO === "Aprobada") {
        $('#motivo-rechazo-anticipo').hide();   
        $('#APROBACION_ANTICIPO').show();
        $("#tab2-comprobacion").show();
    } else if (row.data().ESTADO_APROBACION_ANTICIPO === "Rechazada") {
        $('#APROBACION_ANTICIPO').show();
        $('#motivo-rechazo-anticipo').show();
    } else {
        $('#motivo-rechazo-anticipo').hide();   
        $('#APROBACION_ANTICIPO').hide();
    }

        
         $("#tab2-comprobacion").off("click").on("click", function () {
        cargarcomprobacion();
    });

    });

    $('#miModal_RECURSOSEMPLEADOS').on('hidden.bs.modal', function () {
        resetFormulario('#miModal_RECURSOSEMPLEADOS');
    });
});

$('#Tablarecempleados tbody').on('click', 'td>button.EDITAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablarecempleados.row(tr);

    ID_FORMULARIO_RECURSOS_EMPLEADOS = row.data().ID_FORMULARIO_RECURSOS_EMPLEADOS;
    comprobacion_id = row.data().ID_FORMULARIO_RECURSOS_EMPLEADOS;

    $("#tab1-solicitud").click();
    cargarMaterialesDesdeJSON(row.data().MATERIALES_JSON);
    cargarConceptosDesdeJSON(row.data().CONCEPTOS_JSON);
    
    editarDatoTabla(row.data(), 'formularioRECURSOSEMPLEADO', 'miModal_RECURSOSEMPLEADOS', 1);
    
    document.getElementById("guardaRECEMPLEADOS").disabled = false;
    
    const dias = document.getElementById("NODIAS_PERMISO");
    const horas = document.getElementById("NOHORAS_PERMISO");

    if (row.data().NODIAS_PERMISO && parseInt(row.data().NODIAS_PERMISO) > 0) {
        dias.disabled = false;
        dias.required = false;
        dias.classList.remove("validar", "error");

        horas.value = "";
        horas.disabled = true;
        horas.required = false;
        horas.classList.remove("validar", "error");
    }
    else if (row.data().NOHORAS_PERMISO && parseInt(row.data().NOHORAS_PERMISO) > 0) {
        horas.disabled = false;
        horas.required = false;
        horas.classList.remove("validar", "error");

        dias.value = "";
        dias.disabled = true;
        dias.required = false;
        dias.classList.remove("validar", "error");
    }
    else {
        dias.disabled = false;
        dias.required = true;

        horas.disabled = false;
        horas.required = true;
    }
    
    if (row.data().TIPO_SOLICITUD === "1") {
        $('#PERMISO_AUSENCIA').show();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
        $("#tab2-comprobacion").hide();
    } else if (row.data().TIPO_SOLICITUD === "2") {
        $('#SALIDA_ALMACEN').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
        $("#tab2-comprobacion").hide();
    } else if (row.data().TIPO_SOLICITUD === "3") {
        $('#SOLICITUD_VACACIONES').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_ANTICIPO').hide();
        $("#tab2-comprobacion").hide();
    } else if (row.data().TIPO_SOLICITUD === "4") {
        $('#SOLICITUD_ANTICIPO').show();
        $('#SOLICITUD_VACACIONES').hide();
        $('#PERMISO_AUSENCIA').hide();
        $('#SALIDA_ALMACEN').hide();
    }

    if (row.data().CONCEPTO_PERMISO === "9") {
        $('#EXPLIQUE_PERMISO').show();
    } else {
        $('#EXPLIQUE_PERMISO').hide();
    }

    if (row.data().FIRMO_USUARIO === "1") {
        $('#DIV_FIRMAR').hide();
    } else  {
        $('#DIV_FIRMAR').show();
    } 
        
    if (row.data().DAR_BUENO == 1) { 
       $('#VISTO_BUENO_JEFE').show();
       $('#MOTIVO_RECHAZO_JEFE_DIV').hide();
    } else if (row.data().DAR_BUENO == 2) {
        $('#VISTO_BUENO_JEFE').show();
        $('#MOTIVO_RECHAZO_JEFE_DIV').show();
    } else {
        $('#VISTO_BUENO_JEFE').hide();
        $('#MOTIVO_RECHAZO_JEFE_DIV').hide();
    }

    if (row.data().ESTADO_APROBACION === "Aprobada") {
        $('#motivo-rechazo-container').hide();   
        $('#APROBACION_DIRECCION').show();
    } else if (row.data().ESTADO_APROBACION === "Rechazada") {
        $('#APROBACION_DIRECCION').show();
        $('#motivo-rechazo-container').show();          
    } else {
        $('#motivo-rechazo-container').hide();   
        $('#APROBACION_DIRECCION').hide();
    }

   if (row.data().FIRMO_ALMACENISTA === "1") {
        $('#DIV_FIRMA_ALMACENISTA').show();
    } else  {
        $('#DIV_FIRMA_ALMACENISTA').hide();
    } 

    if (row.data().DAR_BUENO_ANTICIPO == 1) { 
        $('#VO_BO_ANTICIPO').show();
        $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').hide();
    } else if (row.data().DAR_BUENO_ANTICIPO == 2) {
        $('#VO_BO_ANTICIPO').show();
        $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').show();
    } else {
        $('#VO_BO_ANTICIPO').hide();
        $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').hide();
    }

    if (row.data().ESTADO_APROBACION_ANTICIPO === "Aprobada") {
        $('#motivo-rechazo-anticipo').hide();   
        $('#APROBACION_ANTICIPO').show();
        $("#tab2-comprobacion").show();
    } else if (row.data().ESTADO_APROBACION_ANTICIPO === "Rechazada") {
        $('#APROBACION_ANTICIPO').show();
        $('#motivo-rechazo-anticipo').show();   
    } else {
        $('#motivo-rechazo-anticipo').hide();   
        $('#APROBACION_ANTICIPO').hide();
    }


    $("#tab2-comprobacion").off("click").on("click", function () {
        cargarcomprobacion();
    });

});

function cargarMaterialesDesdeJSON(materialesJson) {
    const contenedorMateriales = document.querySelector('.materialesdiv');
    contenedorMateriales.innerHTML = '';
    contadorMateriales = 1;

    try {
        const materiales = JSON.parse(materialesJson);

        materiales.forEach(material => {
            const divMaterial = document.createElement('div');
            divMaterial.classList.add('material-item', 'mt-2');

            divMaterial.innerHTML = `
                <div class="row p-3 rounded">
                    <div class="col-1 mt-2">
                        <label class="form-label">N°</label>
                        <input type="text" class="form-control" name="NUMERO_ORDEN" value="${contadorMateriales}" readonly>
                    </div>
                    <div class="col-5 mt-2">
                        <label class="form-label">Descripción</label>
                        <input type="text" class="form-control" name="DESCRIPCION" value="${escapeHtml(material.DESCRIPCION)}" required>
                    </div>
                    <div class="col-1 mt-2">
                        <label class="form-label">Cantidad</label>
                        <input type="number" class="form-control" name="CANTIDAD" value="${material.CANTIDAD}" required>
                    </div>
                    <div class="col-3 mt-2">
                        <label class="form-label">¿El material o equipo retorna?*</label>
                        <select class="form-control retorna_material" name="RETORNA_EQUIPO" required>
                            <option value="0" disabled>Seleccione una opción</option>
                            <option value="1" ${material.RETORNA_EQUIPO === "1" ? "selected" : ""}>Sí</option>
                            <option value="2" ${material.RETORNA_EQUIPO === "2" ? "selected" : ""}>No</option>
                        </select>
                    </div>
                    <div class="col-2 mt-3">
                        <br>
                        <button type="button" class="btn btn-danger botonEliminarMaterial" title="Eliminar">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            `;

            contenedorMateriales.appendChild(divMaterial);
            contadorMateriales++;

            // Evento eliminar
            const botonEliminar = divMaterial.querySelector('.botonEliminarMaterial');
            botonEliminar.addEventListener('click', function () {
                contenedorMateriales.removeChild(divMaterial);
                actualizarNumerosOrden();
                revisarSelects(); 
            });

            const selectRetorna = divMaterial.querySelector('.retorna_material');
            selectRetorna.addEventListener('change', function () {
                revisarSelects();
            });
        });

        revisarSelects();

    } catch (e) {
        console.error('Error al parsear MATERIALES_JSON:', e);
    }
}

function revisarSelects() {
    const selects = document.querySelectorAll('.retorna_material');
    let mostrar = false;
    selects.forEach(sel => {
        if (sel.value === "1") { 
            mostrar = true;
        }
    });
    document.getElementById("FECHA_ESTIMADA").style.display = mostrar ? "block" : "none";
}

function cargarConceptosDesdeJSON(conceptosJson) {

    const contenedorConceptos = document.querySelector('.conceptodiv');
    const btnGuardar = document.getElementById("guardaRECEMPLEADOS");
    const inputTotalGeneral = document.getElementById("TOTAL_CONCEPTO");

    contenedorConceptos.innerHTML = '';
    contadorConceptos = 1;

    try {

        const conceptos = typeof conceptosJson === "string"
            ? JSON.parse(conceptosJson || "[]")
            : (conceptosJson || []);

        function convertirCentavos(valor) {

            const partes = String(valor || "0").split(".");
            const enteros = Number(partes[0]) || 0;
            const decimales = Number((partes[1] || "").padEnd(2, "0").slice(0, 2));

            return (enteros * 100) + decimales;
        }

        function formatoImporte(centavos) {
            const enteros = Math.trunc(centavos / 100);
            const decimales = String(centavos % 100).padStart(2, "0");
            return `${enteros}.${decimales}`;
        }

        function obtenerTarifaConcepto(conceptoSeleccionado) {

            if (!conceptoSeleccionado) {
                return null;
            }

            switch (String(conceptoSeleccionado.CUAL_APLICA)) {
                case "1": return conceptoSeleccionado.TARIFA_DIARIA_NACIONAL;
                case "2": return conceptoSeleccionado.TARIFA_DIARIA_INTERNACIONAL;
                case "3": return conceptoSeleccionado.TARIFA_DIARIA_DESAYUNO;
                default: return null;
            }
        }

        function tieneTarifaDefinida(valor) {
            return (valor !== null && valor !== undefined && String(valor).trim() !== "" && Number.isFinite(Number(valor)) &&Number(valor) >= 0);
        }

        function calcularTotalGeneral() {

            let totalGeneral = 0;

            contenedorConceptos.querySelectorAll('.total').forEach(input => {
                totalGeneral += convertirCentavos(input.value);
            });

            inputTotalGeneral.value = formatoImporte(totalGeneral);
        }

        conceptos.forEach(concepto => {

            const conceptoGuardado = viatico.find(item => String(item.ID_CATALOGO_VIATICO) === String(concepto.CONCEPTO));
            const tarifaCatalogo = obtenerTarifaConcepto(conceptoGuardado);
            const tarifaReadonly = tieneTarifaDefinida(tarifaCatalogo);
            const divMaterial = document.createElement('div');
            divMaterial.classList.add('row', 'concepto-item', 'mt-1');

            divMaterial.innerHTML = `
              <div class="col-1 mt-2">
                        <label class="form-label">Aprobado</label>
                        <select class="form-select" name="CHECK_MATERIAL" disabled >
                            <option value=""></option>
                            <option value="SI" ${concepto.CHECK_MATERIAL === 'SI' ? 'selected' : ''}>Sí</option>
                            <option value="NO" ${concepto.CHECK_MATERIAL === 'NO' ? 'selected' : ''}>No</option>
                        </select>
                    </div>
                <div class="col-1 mt-2">
                    <label class="form-label">N°</label>
                    <input type="text" class="form-control" name="NUMERO_CONCEPTO" value="${contadorConceptos}" readonly>
                </div>
                <div class="col-4 mt-2">
                    <label class="form-label">Concepto *</label>
                    <select class="form-control select-concepto"  name="CONCEPTO" required>
                        <option value="" disabled ${!conceptoGuardado ? "selected" : ""}>
                            Seleccione una opción
                        </option>
                        ${viatico.map(item => `
                            <option value="${escapeHtml(String(item.ID_CATALOGO_VIATICO))}"
                                ${String(item.ID_CATALOGO_VIATICO) === String(concepto.CONCEPTO) ? "selected" : ""}>
                                ${escapeHtml(item.NOMBRE_CONCEPTO)}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div class="col-1 mt-2">
                    <label class="form-label">Tarifa *</label>
                    <input type="number" class="form-control tarifa" name="TARIFA" value="${formatoImporte(convertirCentavos(concepto.TARIFA))}" min="0" step="0.01" ${tarifaReadonly ? "readonly" : ""} required>
                </div>
                <div class="col-1 mt-2">
                    <label class="form-label">Cantidad</label>
                    <input type="number" class="form-control cantidad" name="CANTIDAD" value="${Number(concepto.CANTIDAD) || 0}" min="1"  step="1" readonly required>
                </div>
                <div class="col-2 mt-2">
                    <label class="form-label">Total</label>
                    <input type="number" class="form-control total"  name="TOTAL"  value="${formatoImporte(convertirCentavos(concepto.TOTAL))}"  step="0.01"  readonly  required>
                </div>
                 <div class="col-1 mt-2">
                        <label class="form-label">Vo. Bo</label>
                        <select class="form-select check-vo-select" name="CHECK_VO" disabled>
                            <option value=""></option>
                            <option value="SI" ${concepto.CHECK_VO === 'SI' ? 'selected' : ''}>Sí</option>
                            <option value="NO" ${concepto.CHECK_VO === 'NO' ? 'selected' : ''}>No</option>
                        </select>
                    </div>
                <div class="col-1 mt-3">
                    <br>
                    <button type="button"  class="btn btn-danger botonEliminarMaterial"  title="Eliminar">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            `;

            contenedorConceptos.appendChild(divMaterial);

            contadorConceptos++;

            const selectConcepto = divMaterial.querySelector('.select-concepto');
            const inputTarifa = divMaterial.querySelector('.tarifa');
            const inputCantidad = divMaterial.querySelector('.cantidad');
            const inputTotal = divMaterial.querySelector('.total');

            function calcularTotal() {
                const tarifa = convertirCentavos(inputTarifa.value);
                const cantidad = Math.trunc(Number(inputCantidad.value) || 0);
                const total = tarifa * cantidad;
                inputTotal.value = formatoImporte(total);
                calcularTotalGeneral();
            }


            selectConcepto.addEventListener('change', function () {

                const conceptoSeleccionado = viatico.find(item =>String(item.ID_CATALOGO_VIATICO) === String(this.value));

                inputTarifa.value = "";
                inputTarifa.readOnly = false;

                if (conceptoSeleccionado) {

                    const tarifaDefinida = obtenerTarifaConcepto(conceptoSeleccionado);

                    if (tieneTarifaDefinida(tarifaDefinida)) {
                        inputTarifa.value = formatoImporte(convertirCentavos(tarifaDefinida));
                        inputTarifa.readOnly = true;

                    } else {

                        inputTarifa.value = "";
                        inputTarifa.readOnly = false;

                    }
                }

                calcularTotal();

            });

            inputTarifa.addEventListener('input', calcularTotal);
            inputCantidad.addEventListener('input', calcularTotal);
            const botonEliminar = divMaterial.querySelector('.botonEliminarMaterial');

            botonEliminar.addEventListener('click', function () {
                contenedorConceptos.removeChild(divMaterial);
                actualizarNumerosOrdenConcepto();
                calcularTotalGeneral();
                if (contenedorConceptos.querySelectorAll('.concepto-item').length === 0)
                {

                    btnGuardar.disabled = true;

                }

            });

            calcularTotal();

        });

        actualizarNumerosOrdenConcepto();
        calcularTotalGeneral();
        btnGuardar.disabled = contenedorConceptos.querySelectorAll('.concepto-item').length === 0;

    } catch (e) {
        console.error('Error al cargar CONCEPTOS_JSON:', e);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const radios = document.querySelectorAll('input[name="MATERIAL_RETORNA_SALIDA"]');
    const fechaDiv = document.getElementById("FECHA_ESTIMADA");
    const fechaInput = document.getElementById("FECHA_ESTIMADA_SALIDA");

    radios.forEach(radio => {
        radio.addEventListener("change", function () {
            if (this.value === "Sí") {
                fechaDiv.style.display = "inline-flex"; 
                fechaInput.setAttribute("required", "required");
            } else {
                fechaDiv.style.display = "none"; 
                fechaInput.removeAttribute("required");
                fechaInput.value = "";
            }
        });
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const select = document.getElementById("TIPO_SOLICITUD");
    const btnGuardar = document.getElementById("guardaRECEMPLEADOS");


    const divs = {
        "1": document.getElementById("PERMISO_AUSENCIA"),
        "2": document.getElementById("SALIDA_ALMACEN"),
        "3": document.getElementById("SOLICITUD_VACACIONES"),
        "4": document.getElementById("SOLICITUD_ANTICIPO")

    };

    select.addEventListener("change", function () {
        // Oculta todos los divs
        Object.values(divs).forEach(div => {
            div.style.display = "none";

            div.querySelectorAll("input, select, textarea").forEach(el => {
                if (el.id === "SOLICITANTE_SALIDA" || el.id === "SOLICITANTE_PERMISO") {
                    return;
                }

                if (el.type === "radio" || el.type === "checkbox") {
                    el.checked = false;
                } else {
                    el.value = "";
                }
            });
        });

        // Muestra solo el div correspondiente
        if (divs[this.value]) {
            divs[this.value].style.display = "block";
        }

        // Deshabilita o habilita botón según tipo
       if (this.value === "2" || this.value === "4") {
                btnGuardar.disabled = true;
            } else {
                btnGuardar.disabled = false;
            }

        // Caso 1: Permiso/Ausencia
        if (this.value === "1") {
            $.get('/obtenerDatosPermiso', function (response) {
                if (response.cargo) {
                    $("#CARGO_PERMISO").val(response.cargo);
                }
                if (response.numero_empleado) {
                    $("#NOEMPLEADO_PERMISO").val(response.numero_empleado);
                }
            }).fail(function (xhr) {
                console.error("Error al obtener los datos de permiso:", xhr.responseText);
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "No fue posible obtener los datos del permiso."
                });
            });
        }

        if (this.value === "3") {

            $.get('/obtenerDatosVacaciones', function (response) {
                if (response.numero_empleado) {
                    $("#NOEMPLEADO_PERMISO_VACACIONES").val(response.numero_empleado);
                }
                if (response.fecha_ingreso) {
                    $("#FECHA_INGRESO_VACACIONES").val(response.fecha_ingreso);
                }
                if (response.anios_servicio) {
                    $("#ANIO_SERVICIO_VACACIONES").val(response.anios_servicio);
                }
                if (response.dias_corresponden) {
                    $("#DIAS_CORRESPONDEN_VACACIONES").val(response.dias_corresponden);
                }
                if (response.desde_anio_vacaciones) {
                    $("#DESDE_ANIO_VACACIONES").val(response.desde_anio_vacaciones);
                }
                if (response.hasta_anio_vacaciones) {
                    $("#HASTA_ANIO_VACACIONES").val(response.hasta_anio_vacaciones);
                }
            }).fail(function (xhr) {
                console.error("Error al obtener los datos:", xhr.responseText);
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "No fue posible obtener los datos de vacaciones. Intente nuevamente."
                });
            });

            $.get('/obtenerAreaSolicitante', function (response) {
                if (response.area) {
                    $("#AREA_VACACIONES").val(response.area);
                } else {
                    $("#AREA_VACACIONES").val("Área no encontrada");
                }
            }).fail(function (xhr) {
                console.error("Error al obtener el área:", xhr.responseText);
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "No fue posible obtener el área del solicitante."
                });
            });
        }



        if (this.value === "4") {
             
            $.get('/obtenerDatosPermiso', function (response) {
                if (response.cargo) {
                    $("#CARGO_ANTICIPO").val(response.cargo);
                }
            }).fail(function (xhr) {
                console.error("Error al obtener los datos de permiso:", xhr.responseText);
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "No fue posible obtener los datos del permiso."
                });
            });
             

        } 

    });

}); 

document.addEventListener("DOMContentLoaded", function () {
    const selectConcepto = document.getElementById("CONCEPTO_PERMISO");
    const divExplique = document.getElementById("EXPLIQUE_PERMISO");

    selectConcepto.addEventListener("change", function () {
        if (this.value === "9") {
            divExplique.style.display = "block";
            divExplique.querySelector("textarea").setAttribute("required", "required");
        } else {
            divExplique.style.display = "none";
            const textarea = divExplique.querySelector("textarea");
            textarea.value = "";
            textarea.removeAttribute("required");
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
     const btnFirmar = document.getElementById("FIRMAR_SOLICITUD");
    const inputFirmo = document.getElementById("FIRMO_USUARIO");
    const inputFirmadoPor = document.getElementById("FIRMADO_POR");
    const inputFechaSalida = document.getElementById("FECHA_SALIDA");

    btnFirmar.addEventListener("click", function () {
        let usuarioNombre = btnFirmar.getAttribute("data-usuario");
        let fechaSalida = inputFechaSalida.value; 

        if (!fechaSalida) {
            alert("Debe ingresar la fecha antes de firmar la solicitud.");

            inputFechaSalida.classList.add("is-invalid");

            inputFechaSalida.addEventListener("input", function () {
                if (this.value) {
                    this.classList.remove("is-invalid");
                }
            });

            return; 
        }

        let ahora = new Date();
        let horas = ahora.getHours();
        let minutos = String(ahora.getMinutes()).padStart(2, "0");
        let segundos = String(ahora.getSeconds()).padStart(2, "0");

        let ampm = horas >= 12 ? "p.m." : "a.m.";

        horas = horas % 12;
        horas = horas ? horas : 12; 

        let horaCompleta = horas + ":" + minutos + ":" + segundos + " " + ampm;

        inputFirmo.value = "1";
        inputFirmadoPor.value =  usuarioNombre + " el " + fechaSalida + " a las " + horaCompleta;
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const concepto = document.getElementById("CONCEPTO_PERMISO");
    const inputDias = document.getElementById("NODIAS_PERMISO");
    const inputHoras = document.getElementById("NOHORAS_PERMISO");

    concepto.addEventListener("change", function () {
        if (this.value === "6") {
            inputDias.value = 84;
            inputDias.disabled = false;
            inputDias.required = false;
            inputDias.classList.remove("validar", "error");

            inputHoras.value = "";
            inputHoras.disabled = true;
            inputHoras.required = false;
            inputHoras.classList.remove("validar", "error");

        } else if (this.value === "7") {
            inputDias.value = 5;
            inputDias.disabled = false;
            inputDias.required = false;
            inputDias.classList.remove("validar", "error");

            inputHoras.value = "";
            inputHoras.disabled = true;
            inputHoras.required = false;
            inputHoras.classList.remove("validar", "error");

        } else {
            inputDias.value = "";
            inputDias.disabled = false;
            inputDias.required = true;

            inputHoras.value = "";
            inputHoras.disabled = false;
            inputHoras.required = true;
        }
    });

    inputDias.addEventListener("input", function () {
        if (this.value && parseInt(this.value) > 0) {
            inputHoras.value = "";
            inputHoras.disabled = true;
            inputHoras.required = false;
            inputHoras.classList.remove("validar", "error");

            inputDias.disabled = false;
            inputDias.required = false;
            inputDias.classList.remove("validar", "error");
        } else {
            inputHoras.disabled = false;
            inputHoras.required = true;

            inputDias.required = true;
        }
    });

    inputHoras.addEventListener("input", function () {
        if (this.value && parseInt(this.value) > 0) {
            inputDias.value = "";
            inputDias.disabled = true;
            inputDias.required = false;
            inputDias.classList.remove("validar", "error");

            inputHoras.disabled = false;
            inputHoras.required = false;
            inputHoras.classList.remove("validar", "error");
        } else {
            inputDias.disabled = false;
            inputDias.required = true;

            inputHoras.required = true;
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const inputDisfrutar = document.getElementById("DIAS_DISFRUTAR_VACACIONES");
    const inputCorresponden = document.getElementById("DIAS_CORRESPONDEN_VACACIONES");
    const inputPendientes = document.getElementById("DIAS_PENDIENTES_VACACIONES");
    const inputTomados = document.getElementById("DIAS_TOMADOS_ANTERIORES");
    const modalElement = document.getElementById("modalDiasTomados");
    const modal = new bootstrap.Modal(modalElement);
    const inputModal = document.getElementById("inputDiasTomados");
    const btnGuardar = document.getElementById("btnGuardarDiasTomados");
    const mensajeError = document.getElementById("mensajeErrorDias");

    inputDisfrutar.addEventListener("blur", function () {
        const diasCorresponden = parseInt(inputCorresponden.value) || 0;
        const diasDisfrutar = parseInt(inputDisfrutar.value) || 0;

        if (diasCorresponden === 0) {
            Swal.fire({
                icon: "info",
                title: "Información",
                text: "Primero deben calcularse los días que corresponden antes de ingresar los días a disfrutar.",
                timer: 3000,
                showConfirmButton: false
            });
            inputDisfrutar.value = "";
            return;
        }

        if (diasDisfrutar <= 0) return;

        if (diasDisfrutar > diasCorresponden) {
            Swal.fire({
                icon: "warning",
                title: "Valor no válido",
                text: "No puede solicitar más días de los que le corresponden.",
                timer: 3000,
                showConfirmButton: false
            });
            inputDisfrutar.value = "";
            inputPendientes.value = "";
            inputTomados.value = "";
            return;
        }

        Swal.fire({
            title: "¿Ya ha tomado vacaciones antes?",
            text: "Si ya ha disfrutado algunos días, puede indicarlos para recalcular los días pendientes.",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Sí, ya tomé días",
            cancelButtonText: "No, es la primera vez",
            allowOutsideClick: false,
            allowEscapeKey: false
        }).then((result) => {
            if (result.isConfirmed) {
                inputModal.value = "";
                mensajeError.style.display = "none";
                modal.show();
            } else {
                inputTomados.value = 0;
                let diasPendientes = diasCorresponden - diasDisfrutar;
                if (diasPendientes < 0) diasPendientes = 0;
                inputPendientes.value = diasPendientes;
            }
        });
    });

    btnGuardar.addEventListener("click", function () {
        const diasCorresponden = parseInt(inputCorresponden.value) || 0;
        const diasDisfrutar = parseInt(inputDisfrutar.value) || 0;
        const diasTomados = parseInt(inputModal.value) || 0;

        if (diasTomados < 0) {
            mensajeError.style.display = "block";
            mensajeError.textContent = "El número no puede ser negativo.";
            return;
        }

        if (diasTomados > diasCorresponden) {
            mensajeError.style.display = "block";
            mensajeError.textContent = "No puede superar los días que corresponden.";
            return;
        }

        mensajeError.style.display = "none";

        // Calcular pendientes
        const totalTomados = diasTomados + diasDisfrutar;
        let diasPendientes = diasCorresponden - totalTomados;
        if (diasPendientes < 0) diasPendientes = 0;

        inputTomados.value = diasTomados;
        inputPendientes.value = diasPendientes;

        modal.hide();
    });

    modalElement.addEventListener("hidden.bs.modal", function () {
        inputModal.value = "";
        mensajeError.style.display = "none";
    });
});

document.addEventListener('DOMContentLoaded', function () {
  const guardarBtn = document.getElementById('guardaRECEMPLEADOS');
  const tabs = document.querySelectorAll('#tabsSolicitud button[data-bs-toggle="tab"]');

  tabs.forEach(tab => {
    tab.addEventListener('shown.bs.tab', function (event) {
      const target = event.target.getAttribute('data-bs-target');
      if (target === '#contenido-solicitud') {
        guardarBtn.style.display = 'inline-block';
      } else {
        guardarBtn.style.display = 'none';
      }
    });
  });

  const activeTab = document.querySelector('#tabsSolicitud button.active');
  if (activeTab && activeTab.getAttribute('data-bs-target') !== '#contenido-solicitud') {
    guardarBtn.style.display = 'none';
  }
});




//// COMPROBACION

const Modalcomprobacion    = document.getElementById('modalcomprobacion')
Modalcomprobacion.addEventListener('hidden.bs.modal', event => {
       
    ID_COMPROBACION_GASTOS = 0
    document.getElementById('formulariocomprobacion').reset();
    limpiarItemsComprobacion();
    $('#FECHA_INICIO_COMPROBACION').val('');
    $('#FECHA_FIN_COMPROBACION').val('');
    $('#TOTAL_ANTICIPO_COMPROBACION').val('');
    $('#TIPO_COMPROBACION').val('');
    $('#TOTAL_COMPROBADO').val('0.00');
    $('#TOTAL_FACTURAS_XML').val('0.00');
    $('#modalcomprobacion .modal-title').text('Nueva comprobación');

    document.querySelector('.comprobaciondiv').innerHTML = '';

    $('#EXTRANJERO_COMPROBACION').hide();

})



$('#NUEVA_COMPROBACION').on('click', function () {

    if (!comprobacion_id) {

        Swal.fire({
            icon: 'warning',
            title: 'Solicitud no seleccionada',
            text: 'No se encontró la solicitud relacionada.',
            confirmButtonText: 'Aceptar'
        });

        return;
    }

    const fechaInicio = $('#FECHA_INICIO_ANTICIPO').val();
    const fechaFin = $('#FECHA_FIN_ANTICIPO').val();
    const tipocompronbacion = $('#SOLICITUD_TIPO').val() || '';

    let totalAnticipo = '0.00';

    if (tipocompronbacion === '1') {

        totalAnticipo = $('#TOTAL_CONCEPTO').val() || '0.00';

    } else if (tipocompronbacion === '2') {

        totalAnticipo = $('#TOTAL_CONVERSION').val() || '0.00';

    }

    if (!fechaInicio || !fechaFin || fechaInicio > fechaFin) {

        Swal.fire({
            icon: 'warning',
            title: 'Fechas incorrectas',
            text: 'La solicitud no tiene un rango de fechas válido.',
            confirmButtonText: 'Aceptar'
        });

        return;
    }

    $('#formulariocomprobacion')[0].reset();

    limpiarItemsComprobacion();

    $('#FECHA_INICIO_COMPROBACION').val(fechaInicio);
    $('#FECHA_FIN_COMPROBACION').val(fechaFin);
    $('#TOTAL_ANTICIPO_COMPROBACION').val(totalAnticipo);
    $('#TIPO_COMPROBACION').val(tipocompronbacion);

    $('#TOTAL_COMPROBADO').val('0.00');
    $('#TOTAL_FACTURAS_XML').val('0.00');
    $('#TOTAL_COMPROBADO_USD').val('0.00');
    $('#TOTAL_CAMBIO_COMPROBACION').val('0.00');

    // COMPROBACION EXTRANJERA

    if (tipocompronbacion === '2') {

        $('#EXTRANJERO_COMPROBACION').show();

        $('#TASA_CAMBIO_COMPROBACION')
            .prop('disabled', false)
            .prop('required', true);

        $('#TOTAL_CAMBIO_COMPROBACION')
            .prop('disabled', false);

        $('#TOTALES_COMPROBACION_NACIONAL').hide();

        $('#TOTALES_COMPROBACION_EXTRANJERA').show();

        $('#TOTAL_COMPROBADO_USD').prop('disabled', false);

    } else {

        // COMPROBACION NACIONAL

        $('#EXTRANJERO_COMPROBACION').hide();

        $('#TASA_CAMBIO_COMPROBACION')
            .prop('required', false)
            .prop('disabled', true);

        $('#TOTAL_CAMBIO_COMPROBACION')
            .prop('disabled', true);

        $('#TOTALES_COMPROBACION_NACIONAL').show();

        $('#TOTALES_COMPROBACION_EXTRANJERA').hide();

        $('#TOTAL_COMPROBADO_USD').prop('disabled', true);

    }

    $('#modalcomprobacion .modal-title').text('Nueva comprobación');

    $('#modalcomprobacion').modal('show');

});



$(document).on('input change', '#TASA_CAMBIO_COMPROBACION, #TOTAL_ANTICIPO_COMPROBACION', function () {

    const totalAnticipo = parseFloat($('#TOTAL_ANTICIPO_COMPROBACION').val()) || 0;
    const tasaCambio = parseFloat($('#TASA_CAMBIO_COMPROBACION').val()) || 0;

    if (tasaCambio > 0) {
        const totalUSD = totalAnticipo / tasaCambio;
        $('#TOTAL_CAMBIO_COMPROBACION').val(totalUSD.toFixed(2));
    } else {
        $('#TOTAL_CAMBIO_COMPROBACION').val('0.00');
    }

});




let contadorComprobaciones = 1;
let identificadorComprobacion = 1;

document.addEventListener("DOMContentLoaded", function () {

    const botonComprobacion = document.getElementById('botoncomprobacion');
    const contenedorComprobaciones = document.querySelector('.comprobaciondiv');
    const btnGuardar = document.getElementById('guardarcomprobacion');
    const finalizarcompro = document.getElementById('finalizarcomprobacion');

    const inputTotalComprobado = document.getElementById('TOTAL_COMPROBADO');
    const inputTotalXML = document.getElementById('TOTAL_FACTURAS_XML');
    const formulario = document.getElementById('formulariocomprobacion');

    if (!botonComprobacion || !contenedorComprobaciones ||
        !btnGuardar || !finalizarcompro || !formulario ||
        !inputTotalComprobado || !inputTotalXML) {

        return;
    }

    // ==================================================
    // TOTALES DE COMPROBACION
    // ==================================================

    const totalesNacionales =
        document.getElementById('TOTALES_COMPROBACION_NACIONAL') ||
        inputTotalComprobado.closest('.row');

    let inputTotalUSD = document.getElementById('TOTAL_COMPROBADO_USD');

    // CREAR TOTAL USD SI NO EXISTE EN EL HTML

    if (!inputTotalUSD) {

        const divTotalesUSD = document.createElement('div');

        divTotalesUSD.id = 'TOTALES_COMPROBACION_EXTRANJERA';

        divTotalesUSD.className =
            'row mt-4 mb-3 justify-content-center';

        divTotalesUSD.style.display = 'none';

        divTotalesUSD.innerHTML = `
            <div class="col-4 text-center">
                <label class="form-label">Total comprobado USD</label>

                <div class="input-group">
                    <span class="input-group-text">USD</span>

                    <input type="number"
                        class="form-control text-center"
                        id="TOTAL_COMPROBADO_USD"
                        name="TOTAL_COMPROBADO_USD"
                        step="0.01"
                        value="0.00"
                        readonly>
                </div>
            </div>
        `;

        totalesNacionales.after(divTotalesUSD);

        inputTotalUSD = document.getElementById('TOTAL_COMPROBADO_USD');
    }

    const totalesExtranjeros =
        document.getElementById('TOTALES_COMPROBACION_EXTRANJERA') ||
        inputTotalUSD.closest('.row');

    // ==================================================
    // DATEPICKER EN ESPAÑOL
    // ==================================================

    $.fn.datepicker.dates['es'] = {

        days: [
            "Domingo", "Lunes", "Martes", "Miércoles",
            "Jueves", "Viernes", "Sábado"
        ],

        daysShort: [
            "Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"
        ],

        daysMin: [
            "Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"
        ],

        months: [
            "Enero", "Febrero", "Marzo", "Abril",
            "Mayo", "Junio", "Julio", "Agosto",
            "Septiembre", "Octubre", "Noviembre", "Diciembre"
        ],

        monthsShort: [
            "Ene", "Feb", "Mar", "Abr",
            "May", "Jun", "Jul", "Ago",
            "Sep", "Oct", "Nov", "Dic"
        ],

        today: "Hoy",
        clear: "Limpiar",
        titleFormat: "MM yyyy",
        format: "yyyy-mm-dd",
        weekStart: 1

    };

    // ==================================================
    // IDENTIFICAR TIPO DE COMPROBACION
    // ==================================================

    function esComprobacionExtranjera() {

        return String($('#TIPO_COMPROBACION').val()) === "2";

    }

    function mostrarTotalesComprobacion() {

        if (esComprobacionExtranjera()) {

            totalesNacionales.style.display = "none";
            totalesExtranjeros.style.display = "";

            inputTotalComprobado.value = "0.00";
            inputTotalXML.value = "0.00";

        } else {

            totalesNacionales.style.display = "";
            totalesExtranjeros.style.display = "none";

            inputTotalUSD.value = "0.00";

        }

    }

    // ==================================================
    // CONVERTIR IMPORTES A CENTAVOS
    // ==================================================

    function convertirCentavos(valor) {

        valor = String(valor ?? "0").trim();

        if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(valor)) {

            return 0;

        }

        const partes = valor.split(".");
        const enteros = Number(partes[0]) || 0;

        const decimales = Number(
            (partes[1] || "").padEnd(2, "0").slice(0, 2)
        );

        return (enteros * 100) + decimales;

    }

    function formatoImporte(centavos) {

        const enteros = Math.trunc(centavos / 100);

        const decimales = String(
            centavos % 100
        ).padStart(2, "0");

        return `${enteros}.${decimales}`;

    }

    // ==================================================
    // OBTENER ITEMS
    // ==================================================

    function obtenerItems() {

        return Array.from(
            contenedorComprobaciones.querySelectorAll(
                '.comprobacion-item'
            )
        );

    }

    function actualizarNumerosComprobacion() {

        const items = obtenerItems();

        items.forEach((item, index) => {

            item.querySelector(
                '.numero-comprobacion'
            ).value = index + 1;

        });

        contadorComprobaciones = items.length + 1;

    }

    function actualizarEstadoGuardar() {

        const sinItems = obtenerItems().length === 0;

        btnGuardar.disabled = sinItems;
        finalizarcompro.disabled = sinItems;

    }

    // ==================================================
    // OBTENER RANGO DE FECHAS
    // ==================================================

    function obtenerRangoFechas() {

        return {

            inicio: String(
                $('#FECHA_INICIO_COMPROBACION').val() || ""
            ).trim(),

            fin: String(
                $('#FECHA_FIN_COMPROBACION').val() || ""
            ).trim()

        };

    }

    function esFechaValida(fecha) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {

            return false;

        }

        const partes = fecha.split("-").map(Number);

        const anio = partes[0];
        const mes = partes[1];
        const dia = partes[2];

        const fechaValidada = new Date(
            Date.UTC(anio, mes - 1, dia)
        );

        return fechaValidada.getUTCFullYear() === anio &&
            fechaValidada.getUTCMonth() + 1 === mes &&
            fechaValidada.getUTCDate() === dia;

    }

    function esRangoValido(rango) {

        return esFechaValida(rango.inicio) &&
            esFechaValida(rango.fin) &&
            rango.inicio <= rango.fin;

    }

    function validarFechaItem(item) {

        const inputFecha = item.querySelector('.fecha-comprobacion');

        const alertaFecha = item.querySelector(
            '.alerta-fecha-comprobacion'
        );

        const fecha = inputFecha.value.trim();
        const rango = obtenerRangoFechas();

        item.classList.remove('comprobacion-fecha-invalida');

        inputFecha.classList.remove('is-invalid');
        inputFecha.setCustomValidity("");

        item.dataset.fechaInvalida = "0";

        alertaFecha.textContent = "";
        alertaFecha.style.display = "none";

        let mensaje = "";

        if (!esRangoValido(rango)) {

            mensaje = "El rango de fechas de la solicitud no es válido.";

        } else if (fecha === "") {

            item.dataset.fechaInvalida = "1";

            return false;

        } else if (!esFechaValida(fecha)) {

            mensaje = "Ingrese una fecha válida.";

        } else if (fecha < rango.inicio || fecha > rango.fin) {

            mensaje = `La fecha debe estar comprendida entre ` +
                `${rango.inicio} y ${rango.fin}.`;

        }

        if (mensaje !== "") {

            item.classList.add('comprobacion-fecha-invalida');

            inputFecha.classList.add('is-invalid');
            inputFecha.setCustomValidity(mensaje);

            item.dataset.fechaInvalida = "1";

            alertaFecha.textContent = mensaje;
            alertaFecha.style.display = "block";

            return false;

        }

        return true;

    }

    function validarFechasComprobacion() {

        let fechasValidas = true;

        obtenerItems().forEach(item => {

            if (!validarFechaItem(item)) {

                fechasValidas = false;

            }

        });

        return fechasValidas;

    }

    // ==================================================
    // CATALOGO DE VIATICOS
    // ==================================================

    function obtenerConcepto(idConcepto) {

        return viatico.find(item =>
            String(item.ID_CATALOGO_VIATICO) === String(idConcepto)
        );

    }

    function obtenerTarifaConcepto(conceptoSeleccionado) {

        if (!conceptoSeleccionado) {

            return null;

        }

        switch (String(conceptoSeleccionado.CUAL_APLICA)) {

            case "1":
                return conceptoSeleccionado.TARIFA_DIARIA_NACIONAL;

            case "2":
                return conceptoSeleccionado.TARIFA_DIARIA_INTERNACIONAL;

            case "3":
                return conceptoSeleccionado.TARIFA_DIARIA_DESAYUNO;

            default:
                return null;

        }

    }

    function cargarCatalogoConceptos(selectConcepto) {

        viatico.forEach(concepto => {

            const option = document.createElement('option');

            option.value = concepto.ID_CATALOGO_VIATICO;
            option.textContent = concepto.NOMBRE_CONCEPTO;

            selectConcepto.appendChild(option);

        });

    }

    // ==================================================
    // CATALOGO DE MONEDAS
    // ==================================================

    function cargarCatalogoMonedas(selectMoneda) {

        moneda.forEach(item => {

            const option = document.createElement('option');

            option.value = item.ID_MONEDA;
            option.textContent = item.TIPO_MONEDA;

            selectMoneda.appendChild(option);

        });

    }

    // ==================================================
    // VALIDAR NUMERO DE PERSONAS
    // SOLO COMPROBACION NACIONAL
    // ==================================================

    function validarNumeroPersonas(item) {

        const numeroPersonas = Number(
            item.querySelector('.personas-comprobacion').value
        ) || 0;

        const divJustificacion = item.querySelector(
            '.div-justificacion-comprobacion'
        );

        const justificacion = item.querySelector(
            '.justificacion-comprobacion'
        );

        if (numeroPersonas > 1) {

            divJustificacion.style.display = "block";

            justificacion.required = true;
            justificacion.disabled = false;

        } else {

            divJustificacion.style.display = "none";

            justificacion.required = false;
            justificacion.disabled = true;
            justificacion.value = "";

        }

    }

    // ==================================================
    // CALCULAR TOTAL INDIVIDUAL NACIONAL
    // ==================================================

    function calcularTotalItem(item) {

        const personas = Math.max(
            0,
            Math.trunc(
                Number(
                    item.querySelector('.personas-comprobacion').value
                ) || 0
            )
        );

        const gasto = convertirCentavos(
            item.querySelector('.gasto-comprobacion').value
        );

        const total = personas * gasto;

        item.querySelector(
            '.total-comprobacion'
        ).value = formatoImporte(total);

        validarNumeroPersonas(item);

    }

    // ==================================================
    // CALCULAR TOTALES GENERALES NACIONALES
    // ==================================================

    function calcularTotalesGenerales() {

        let totalComprobado = 0;
        let totalXML = 0;

        obtenerItems().forEach(item => {

            totalComprobado += convertirCentavos(
                item.querySelector('.total-comprobacion').value
            );

            totalXML += convertirCentavos(
                item.querySelector('.total-xml-comprobacion').value
            );

        });

        inputTotalComprobado.value = formatoImporte(totalComprobado);

        inputTotalXML.value = formatoImporte(totalXML);

    }

    // ==================================================
    // CALCULAR TOTAL USD INDIVIDUAL
    // SOLO COMPROBACION EXTRANJERA
    // ==================================================

    function calcularTotalItemExtranjero(item) {

        const inputTasa = item.querySelector(
            '.tasa-cambio-item-comprobacion'
        );

        const inputTotal = item.querySelector(
            '.total-comprobacion'
        );

        const inputUSD = item.querySelector(
            '.total-usd-comprobacion'
        );

        const tasa = Number(inputTasa.value);

        const total = convertirCentavos(inputTotal.value);

        let totalUSD = 0;

        if (Number.isFinite(tasa) && tasa > 0) {

            totalUSD = Math.round(total / tasa);

        }

        inputUSD.value = formatoImporte(totalUSD);

    }

    // ==================================================
    // CALCULAR TOTAL GENERAL USD
    // ==================================================

    function calcularTotalGeneralExtranjero() {

        let totalUSD = 0;

        obtenerItems().forEach(item => {

            totalUSD += convertirCentavos(
                item.querySelector('.total-usd-comprobacion').value
            );

        });

        inputTotalUSD.value = formatoImporte(totalUSD);

    }

    // ==================================================
    // VALIDAR TARIFAS DIARIAS
    // SOLO COMPROBACION NACIONAL
    // ==================================================

    function validarTarifasDiarias() {

        const grupos = new Map();

        let existenExcedentes = false;

        obtenerItems().forEach(item => {

            item.classList.remove('comprobacion-excedida');

            item.dataset.excedido = "0";

            item.style.backgroundColor = "";
            item.style.borderColor = "";

            const inputGasto = item.querySelector(
                '.gasto-comprobacion'
            );

            const inputTotal = item.querySelector(
                '.total-comprobacion'
            );

            inputGasto.classList.remove('is-invalid');
            inputTotal.classList.remove('is-invalid');

            const alerta = item.querySelector(
                '.alerta-tarifa-comprobacion'
            );

            alerta.textContent = "";
            alerta.style.display = "none";

            const fecha = item.querySelector(
                '.fecha-comprobacion'
            ).value.trim();

            const conceptoID = item.querySelector(
                '.select-concepto-comprobacion'
            ).value;

            const personas = Number(
                item.querySelector('.personas-comprobacion').value
            );

            const total = convertirCentavos(inputTotal.value);

            const infoTarifa = item.querySelector(
                '.info-tarifa-comprobacion'
            );

            infoTarifa.textContent = "";

            infoTarifa.classList.remove(
                'text-success',
                'text-warning',
                'text-danger',
                'text-muted'
            );

            const concepto = obtenerConcepto(conceptoID);

            if (!conceptoID || !concepto) {

                return;

            }

            if (!Number.isInteger(personas) || personas < 1) {

                return;

            }

            if (!validarFechaItem(item)) {

                return;

            }

            const tarifa = obtenerTarifaConcepto(concepto);

            const tieneTarifa =
                tarifa !== null &&
                tarifa !== undefined &&
                String(tarifa).trim() !== "" &&
                /^\d+(\.\d*)?$/.test(String(tarifa).trim());

            // DOS O MAS PERSONAS
            // NO VALIDAR TARIFA DIARIA

            if (personas > 1) {

                infoTarifa.classList.add('text-success');

                if (tieneTarifa) {

                    infoTarifa.textContent =
                        `Tarifa diaria: $${formatoImporte(convertirCentavos(tarifa))}. ` +
                        `Gasto para ${personas} personas. ` +
                        `Se permite exceder la tarifa diaria con justificación.`;

                } else {

                    infoTarifa.textContent =
                        `Gasto para ${personas} personas. ` +
                        `Debe ingresar una justificación.`;

                }

                return;

            }

            // UNA SOLA PERSONA

            if (!tieneTarifa) {

                infoTarifa.classList.add('text-muted');

                infoTarifa.textContent =
                    "Concepto sin tarifa diaria definida.";

                return;

            }

            const tarifaCentavos = convertirCentavos(tarifa);

            infoTarifa.classList.add('text-muted');

            infoTarifa.textContent =
                `Tarifa diaria permitida: $${formatoImporte(tarifaCentavos)}`;

            // AGRUPAR POR FECHA Y CONCEPTO

            const clave = `${fecha}|${conceptoID}`;

            if (!grupos.has(clave)) {

                grupos.set(clave, {

                    fecha: fecha,

                    concepto: concepto.NOMBRE_CONCEPTO,

                    tarifa: tarifaCentavos,

                    total: 0,

                    items: []

                });

            }

            const grupo = grupos.get(clave);

            grupo.total += total;

            grupo.items.push(item);

        });

        // VALIDAR EXCEDENTES

        grupos.forEach(grupo => {

            if (grupo.total > grupo.tarifa) {

                existenExcedentes = true;

                const excedente = grupo.total - grupo.tarifa;

                grupo.items.forEach(item => {

                    item.classList.add('comprobacion-excedida');

                    item.dataset.excedido = "1";

                    item.style.backgroundColor = "#fff1f2";
                    item.style.borderColor = "#dc3545";

                    item.querySelector(
                        '.gasto-comprobacion'
                    ).classList.add('is-invalid');

                    item.querySelector(
                        '.total-comprobacion'
                    ).classList.add('is-invalid');

                    const alerta = item.querySelector(
                        '.alerta-tarifa-comprobacion'
                    );

                    alerta.textContent =
                        `El concepto ${grupo.concepto} del día ${grupo.fecha} ` +
                        `tiene un importe acumulado de $${formatoImporte(grupo.total)}. ` +
                        `La tarifa diaria permitida es de $${formatoImporte(grupo.tarifa)}. ` +
                        `Excedente: $${formatoImporte(excedente)}. ` +
                        `Modifique los importes para respetar la tarifa diaria.`;

                    alerta.style.display = "block";

                });

            }

        });

        return !existenExcedentes;

    }

    // ==================================================
    // ACTUALIZAR TODA LA COMPROBACION
    // ==================================================

    function actualizarComprobacion() {

        mostrarTotalesComprobacion();

        if (esComprobacionExtranjera()) {

            obtenerItems().forEach(item => {

                calcularTotalItemExtranjero(item);

            });

            calcularTotalGeneralExtranjero();

        } else {

            obtenerItems().forEach(item => {

                calcularTotalItem(item);

            });

            validarFechasComprobacion();

            validarTarifasDiarias();

            calcularTotalesGenerales();

        }

        actualizarEstadoGuardar();

    }

    // ==================================================
    // LEER XML DE LA FACTURA
    // SOLO COMPROBACION NACIONAL
    // ==================================================

    async function leerXMLFactura(item, archivo) {

        const inputXML = item.querySelector(
            '.archivo-xml-comprobacion'
        );

        const totalXML = item.querySelector(
            '.total-xml-comprobacion'
        );

        const infoXML = item.querySelector(
            '.info-xml-comprobacion'
        );

        const lecturaActual =
            Number(item.dataset.lecturaXML || 0) + 1;

        item.dataset.lecturaXML = String(lecturaActual);

        item.dataset.xmlValido = "0";
        item.dataset.uuid = "";

        totalXML.value = "0.00";
        infoXML.textContent = "";

        actualizarComprobacion();

        if (!archivo) {

            return;

        }

        if (!archivo.name.toLowerCase().endsWith('.xml')) {

            inputXML.value = "";

            Swal.fire({

                icon: 'warning',
                title: 'Archivo incorrecto',
                text: 'Debe seleccionar un archivo XML.',
                confirmButtonText: 'Aceptar'

            });

            return;

        }

        try {

            const contenido = await archivo.text();

            if (
                item.dataset.lecturaXML !== String(lecturaActual) ||
                !item.isConnected ||
                item.querySelector('.tiene-xml-comprobacion').value !== "1"
            ) {

                return;

            }

            const parser = new DOMParser();

            const xml = parser.parseFromString(
                contenido,
                "application/xml"
            );

            if (xml.getElementsByTagName("parsererror").length > 0) {

                throw new Error(
                    "El archivo XML no tiene una estructura válida."
                );

            }

            const comprobante = xml.documentElement;

            if (
                comprobante.localName !== "Comprobante" ||
                ![
                    "http://www.sat.gob.mx/cfd/3",
                    "http://www.sat.gob.mx/cfd/4"
                ].includes(comprobante.namespaceURI)
            ) {

                throw new Error(
                    "No se encontró un comprobante CFDI válido."
                );

            }

            const totalFactura = comprobante.getAttribute("Total");

            if (
                totalFactura === null ||
                !/^\d+(\.\d+)?$/.test(totalFactura)
            ) {

                throw new Error(
                    "No se encontró un total válido en la factura."
                );

            }

            const monedaFactura =
                comprobante.getAttribute("Moneda") || "";

            if (monedaFactura !== "MXN") {

                throw new Error(
                    "Por el momento solo se permiten facturas en MXN."
                );

            }

            const timbre = xml.getElementsByTagNameNS(
                "http://www.sat.gob.mx/TimbreFiscalDigital",
                "TimbreFiscalDigital"
            )[0];

            const uuid = timbre
                ? String(timbre.getAttribute("UUID") || "").trim()
                : "";

            if (uuid) {

                const duplicado = obtenerItems().some(otroItem =>

                    otroItem !== item &&
                    otroItem.dataset.xmlValido === "1" &&

                    String(otroItem.dataset.uuid).toUpperCase() ===
                    uuid.toUpperCase()

                );

                if (duplicado) {

                    throw new Error(
                        "Esta factura XML ya fue agregada en otro ítem."
                    );

                }

            }

            totalXML.value = formatoImporte(
                convertirCentavos(totalFactura)
            );

            item.dataset.xmlValido = "1";
            item.dataset.uuid = uuid;

            infoXML.textContent = uuid
                ? `XML cargado correctamente. UUID: ${uuid}`
                : "XML cargado correctamente.";

            actualizarComprobacion();

        } catch (error) {

            if (
                item.dataset.lecturaXML !== String(lecturaActual) ||
                !item.isConnected
            ) {

                return;

            }

            inputXML.value = "";
            totalXML.value = "0.00";

            item.dataset.xmlValido = "0";
            item.dataset.uuid = "";

            infoXML.textContent = "";

            actualizarComprobacion();

            Swal.fire({

                icon: 'error',
                title: 'Error al leer XML',
                text: error.message,
                confirmButtonText: 'Aceptar'

            });

        }

    }

    // ==================================================
    // VALIDAR ARCHIVO PDF
    // ==================================================

    function validarArchivoPDF(inputPDF) {

        const archivo = inputPDF.files[0];

        if (!archivo) {

            return;

        }

        if (!archivo.name.toLowerCase().endsWith('.pdf')) {

            inputPDF.value = "";

            Swal.fire({

                icon: 'warning',
                title: 'Archivo incorrecto',
                text: 'Debe seleccionar un archivo PDF.',
                confirmButtonText: 'Aceptar'

            });

        }

    }

    // ==================================================
    // AGREGAR ITEM DE COMPROBACION
    // NACIONAL O EXTRANJERA
    // ==================================================

    function agregarItemComprobacion() {

        const extranjera = esComprobacionExtranjera();

        const rango = obtenerRangoFechas();

        // VALIDAR RANGO UNICAMENTE EN NACIONAL

        if (!extranjera && !esRangoValido(rango)) {

            Swal.fire({

                icon: 'warning',
                title: 'Fechas incorrectas',
                text: 'La solicitud no tiene un rango de fechas válido.',
                confirmButtonText: 'Aceptar'

            });

            return;

        }

        const item = document.createElement('div');

        const clave = identificadorComprobacion++;

        item.classList.add('comprobacion-item', 'mt-3');

        item.dataset.clave = clave;

        item.dataset.excedido = "0";
        item.dataset.fechaInvalida = "1";
        item.dataset.xmlValido = "0";
        item.dataset.uuid = "";

        // ==================================================
        // TIPO 2 - COMPROBACION EXTRANJERA
        // ==================================================

        if (extranjera) {

            item.classList.add('comprobacion-item-extranjero');

            item.innerHTML = `

                <div class="row">

                    <div class="col-12 col-lg-8">

                        <div class="row align-items-end">

                            <div class="col-md-2 mt-2">
                                <label class="form-label">
                                    Tasa de cambio *
                                </label>

                                <input type="number"
                                    class="form-control tasa-cambio-item-comprobacion"
                                    name="ITEMS[${clave}][TASA_CAMBIO]"
                                    min="0.000001"
                                    step="any"
                                    required>
                            </div>

                            <div class="col-md-1 mt-2">
                                <label class="form-label">No.</label>

                                <input type="text"
                                    class="form-control numero-comprobacion text-center"
                                    name="ITEMS[${clave}][NUMERO]"
                                    value="${contadorComprobaciones}"
                                    readonly>
                            </div>

                            <div class="col-md-3 mt-2">
                                <label class="form-label">Concepto *</label>

                                <select
                                    class="form-control select-concepto-comprobacion"
                                    name="ITEMS[${clave}][CONCEPTO]"
                                    required>

                                    <option value="" disabled selected>
                                        Seleccione una opción
                                    </option>

                                </select>
                            </div>

                            <div class="col-md-2 mt-2">
                                <label class="form-label">Total *</label>

                                <input type="number"
                                    class="form-control total-comprobacion"
                                    name="ITEMS[${clave}][TOTAL]"
                                    min="0"
                                    step="0.01"
                                    required>
                            </div>

                            <div class="col-md-2 mt-2">
                                <label class="form-label">Moneda *</label>

                                <select
                                    class="form-control moneda-comprobacion"
                                    name="ITEMS[${clave}][MONEDA]"
                                    required>

                                    <option value="" disabled selected>
                                        Seleccione
                                    </option>

                                </select>
                            </div>

                            <div class="col-md-2 mt-2">
                                <label class="form-label">Total USD</label>

                                <input type="number"
                                    class="form-control total-usd-comprobacion"
                                    name="ITEMS[${clave}][TOTAL_USD]"
                                    step="0.01"
                                    value="0.00"
                                    readonly>
                            </div>

                        </div>

                    </div>

                    <div class="col-12 col-lg-4">

                        <div class="row align-items-end">

                            <div class="col-10 mt-2">
                                <label class="form-label">Archivo PDF *</label>

                                <input type="file"
                                    class="form-control archivo-pdf-comprobacion"
                                    name="ITEMS[${clave}][ARCHIVO_PDF]"
                                    accept=".pdf,application/pdf"
                                    required>
                            </div>

                            <div class="col-2 mt-2">

                                <button type="button"
                                    class="btn btn-danger eliminar-comprobacion"
                                    title="Eliminar">

                                    <i class="bi bi-trash"></i>

                                </button>

                            </div>

                        </div>

                    </div>

                </div>

                <input type="hidden"
                    name="ITEMS[${clave}][TIENE_XML]"
                    value="0">

                <input type="hidden"
                    name="ITEMS[${clave}][TOTAL_XML]"
                    value="0.00">

            `;

            contenedorComprobaciones.appendChild(item);

            const selectConcepto = item.querySelector(
                '.select-concepto-comprobacion'
            );

            const selectMoneda = item.querySelector(
                '.moneda-comprobacion'
            );

            const inputTasa = item.querySelector(
                '.tasa-cambio-item-comprobacion'
            );

            const inputTotal = item.querySelector(
                '.total-comprobacion'
            );

            const inputPDF = item.querySelector(
                '.archivo-pdf-comprobacion'
            );

            // CARGAR CATALOGOS

            cargarCatalogoConceptos(selectConcepto);

            cargarCatalogoMonedas(selectMoneda);

            // CALCULAR TOTAL USD

            inputTasa.addEventListener('input', function () {

                actualizarComprobacion();

            });

            inputTotal.addEventListener('input', function () {

                actualizarComprobacion();

            });

            // VALIDAR PDF

            inputPDF.addEventListener('change', function () {

                validarArchivoPDF(this);

            });

        } else {

            // ==================================================
            // TIPO 1 - COMPROBACION NACIONAL
            // ==================================================

            item.classList.add('comprobacion-item-nacional');

            item.innerHTML = `

                <div class="row">

                    <div class="col-12 col-lg-8">

                        <div class="row">

                            <div class="col-md-1 mt-2">
                                <label class="form-label">No.</label>

                                <input type="text"
                                    class="form-control numero-comprobacion text-center"
                                    name="ITEMS[${clave}][NUMERO]"
                                    value="${contadorComprobaciones}"
                                    readonly>
                            </div>

                            <div class="col-md-3 mt-2">
                                <label class="form-label">Fecha *</label>

                                <div class="input-group">

                                    <input type="text"
                                        class="form-control mydatepicker fecha-comprobacion"
                                        name="ITEMS[${clave}][FECHA]"
                                        placeholder="aaaa-mm-dd"
                                        autocomplete="off"
                                        required>

                                    <span class="input-group-text">
                                        <i class="bi bi-calendar-event"></i>
                                    </span>

                                </div>

                                <div class="info-fecha-comprobacion mt-1">
                                    Del ${rango.inicio} al ${rango.fin}
                                </div>

                            </div>

                            <div class="col-md-4 mt-2">
                                <label class="form-label">Concepto *</label>

                                <select
                                    class="form-control select-concepto-comprobacion"
                                    name="ITEMS[${clave}][CONCEPTO]"
                                    required>

                                    <option value="" disabled selected>
                                        Seleccione una opción
                                    </option>

                                </select>

                                <div class="info-tarifa-comprobacion mt-1"></div>

                            </div>

                            <div class="col-md-1 mt-2 text-end">

                                <label class="form-label">&nbsp;</label>

                                <div>

                                    <button type="button"
                                        class="btn btn-danger eliminar-comprobacion"
                                        title="Eliminar">

                                        <i class="bi bi-trash"></i>

                                    </button>

                                </div>

                            </div>

                            <div class="col-2">

                                <div class="alerta-fecha-comprobacion text-danger mt-2"
                                    style="display:none;">
                                </div>

                            </div>

                            <div class="col-3 mt-3">
                                <label class="form-label">Descripción *</label>

                                <textarea
                                    class="form-control descripcion-comprobacion"
                                    name="ITEMS[${clave}][DESCRIPCION]"
                                    rows="2"
                                    required></textarea>
                            </div>

                            <div class="col-md-3 mt-3">
                                <label class="form-label">
                                    No. de personas *
                                </label>

                                <input type="number"
                                    class="form-control personas-comprobacion"
                                    name="ITEMS[${clave}][NUMERO_PERSONAS]"
                                    min="1"
                                    step="1"
                                    value="1"
                                    required>
                            </div>

                            <div class="col-md-3 mt-3">
                                <label class="form-label">
                                    Cantidad gastada por persona *
                                </label>

                                <div class="input-group">

                                    <span class="input-group-text">$</span>

                                    <input type="number"
                                        class="form-control gasto-comprobacion"
                                        name="ITEMS[${clave}][CANTIDAD_GASTADA]"
                                        min="0"
                                        step="0.01"
                                        required>

                                </div>
                            </div>

                            <div class="col-md-3 mt-3">
                                <label class="form-label">Total</label>

                                <div class="input-group">

                                    <span class="input-group-text">$</span>

                                    <input type="number"
                                        class="form-control total-comprobacion"
                                        name="ITEMS[${clave}][TOTAL]"
                                        step="0.01"
                                        value="0.00"
                                        readonly>

                                </div>
                            </div>

                            <div class="col-12">

                                <div class="alerta-tarifa-comprobacion text-danger mt-2"
                                    style="display:none;">
                                </div>

                            </div>

                            <div class="col-12 mt-3 div-justificacion-comprobacion"
                                style="display:none;">

                                <label class="form-label">
                                    Justificación del número de personas *
                                </label>

                                <textarea
                                    class="form-control justificacion-comprobacion"
                                    name="ITEMS[${clave}][JUSTIFICACION]"
                                    rows="3"
                                    disabled></textarea>

                            </div>

                        </div>

                    </div>

                    <div class="col-12 col-lg-4">

                        <div class="row">

                            <div class="col-12 mt-2">

                                <label class="form-label">
                                    ¿La factura tiene XML? *
                                </label>

                                <select
                                    class="form-control tiene-xml-comprobacion"
                                    name="ITEMS[${clave}][TIENE_XML]"
                                    required>

                                    <option value="" disabled selected>
                                        Seleccione una opción
                                    </option>

                                    <option value="1">Sí</option>
                                    <option value="0">No</option>

                                </select>

                            </div>

                            <div class="col-12 mt-2 div-xml-comprobacion"
                                style="display:none;">

                                <label class="form-label">Archivo XML *</label>

                                <input type="file"
                                    class="form-control archivo-xml-comprobacion"
                                    name="ITEMS[${clave}][ARCHIVO_XML]"
                                    accept=".xml,text/xml,application/xml"
                                    disabled>

                            </div>

                            <div class="col-12 mt-2 div-pdf-comprobacion"
                                style="display:none;">

                                <label class="form-label">Archivo PDF *</label>

                                <input type="file"
                                    class="form-control archivo-pdf-comprobacion"
                                    name="ITEMS[${clave}][ARCHIVO_PDF]"
                                    accept=".pdf,application/pdf"
                                    disabled>

                            </div>

                            <div class="col-12 mt-2">

                                <small class="text-success info-xml-comprobacion"></small>

                            </div>

                            <div class="col-12 mt-3 text-center">

                                <label class="form-label">Total XML</label>

                                <div class="input-group">

                                    <span class="input-group-text">$</span>

                                    <input type="number"
                                        class="form-control total-xml-comprobacion text-center"
                                        name="ITEMS[${clave}][TOTAL_XML]"
                                        step="0.01"
                                        value="0.00"
                                        readonly>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            `;

            contenedorComprobaciones.appendChild(item);

            // ==================================================
            // CARGAR CATALOGO DE CONCEPTOS
            // ==================================================

            const selectConcepto = item.querySelector(
                '.select-concepto-comprobacion'
            );

            cargarCatalogoConceptos(selectConcepto);

            // ==================================================
            // INICIALIZAR DATEPICKER
            // ==================================================

            const inputFecha = item.querySelector(
                '.fecha-comprobacion'
            );

            const partesInicio = rango.inicio.split("-").map(Number);

            const partesFin = rango.fin.split("-").map(Number);

            const fechaInicio = new Date(
                partesInicio[0],
                partesInicio[1] - 1,
                partesInicio[2]
            );

            const fechaFin = new Date(
                partesFin[0],
                partesFin[1] - 1,
                partesFin[2]
            );

            $(inputFecha).datepicker({

                format: 'yyyy-mm-dd',
                weekStart: 1,
                autoclose: true,
                todayHighlight: true,
                language: 'es',

                startDate: fechaInicio,
                endDate: fechaFin,
                defaultViewDate: fechaInicio,

                forceParse: false,
                container: '#modalcomprobacion',
                orientation: 'bottom auto'

            });

            $(inputFecha).on('click', function () {

                const fechaActual = $(this).val();

                if (
                    esFechaValida(fechaActual) &&
                    fechaActual >= rango.inicio &&
                    fechaActual <= rango.fin
                ) {

                    const partes = fechaActual.split("-").map(Number);

                    $(this).datepicker(
                        'setDate',
                        new Date(
                            partes[0],
                            partes[1] - 1,
                            partes[2]
                        )
                    );

                }

            });

            $(inputFecha).on(
                'changeDate clearDate input change blur',
                function () {

                    actualizarComprobacion();

                }
            );

            // ==================================================
            // EVENTOS DE CALCULO
            // ==================================================

            selectConcepto.addEventListener('change', function () {

                actualizarComprobacion();

            });

            item.querySelector('.personas-comprobacion')
                .addEventListener('input', function () {

                    actualizarComprobacion();

                });

            item.querySelector('.gasto-comprobacion')
                .addEventListener('input', function () {

                    actualizarComprobacion();

                });

            // ==================================================
            // MOSTRAR XML Y PDF
            // ==================================================

            const selectTieneXML = item.querySelector(
                '.tiene-xml-comprobacion'
            );

            const divXML = item.querySelector(
                '.div-xml-comprobacion'
            );

            const divPDF = item.querySelector(
                '.div-pdf-comprobacion'
            );

            const inputXML = item.querySelector(
                '.archivo-xml-comprobacion'
            );

            const inputPDF = item.querySelector(
                '.archivo-pdf-comprobacion'
            );

            selectTieneXML.addEventListener('change', function () {

                item.dataset.lecturaXML = String(
                    Number(item.dataset.lecturaXML || 0) + 1
                );

                inputXML.value = "";

                item.dataset.xmlValido = "0";
                item.dataset.uuid = "";

                item.querySelector(
                    '.total-xml-comprobacion'
                ).value = "0.00";

                item.querySelector(
                    '.info-xml-comprobacion'
                ).textContent = "";

                if (this.value === "1") {

                    divXML.style.display = "block";
                    divPDF.style.display = "block";

                    inputXML.disabled = false;
                    inputPDF.disabled = false;

                    inputXML.required = true;
                    inputPDF.required = true;

                } else if (this.value === "0") {

                    divXML.style.display = "none";
                    divPDF.style.display = "block";

                    inputXML.disabled = true;
                    inputXML.required = false;

                    inputPDF.disabled = false;
                    inputPDF.required = true;

                } else {

                    divXML.style.display = "none";
                    divPDF.style.display = "none";

                    inputXML.disabled = true;
                    inputPDF.disabled = true;

                    inputXML.required = false;
                    inputPDF.required = false;

                    inputPDF.value = "";

                }

                actualizarComprobacion();

            });

            inputXML.addEventListener('change', function () {

                leerXMLFactura(item, this.files[0]);

            });

            inputPDF.addEventListener('change', function () {

                validarArchivoPDF(this);

            });

        }

        // ==================================================
        // ELIMINAR ITEM NACIONAL O EXTRANJERO
        // ==================================================

        item.querySelector('.eliminar-comprobacion')
            .addEventListener('click', function () {

                const inputFecha = item.querySelector(
                    '.fecha-comprobacion'
                );

                if (inputFecha) {

                    $(inputFecha).datepicker('destroy');

                }

                item.remove();

                actualizarNumerosComprobacion();

                actualizarComprobacion();

            });

        actualizarNumerosComprobacion();

        actualizarComprobacion();

    }

    // ==================================================
    // BOTON AGREGAR ITEM
    // ==================================================

    botonComprobacion.addEventListener('click', function () {

        agregarItemComprobacion();

    });

    // ==================================================
    // MOSTRAR TOTALES AL ABRIR MODAL
    // ==================================================

    $('#modalcomprobacion').on('show.bs.modal', function () {

        mostrarTotalesComprobacion();

    });

    // ==================================================
    // LIMPIAR ITEMS DE COMPROBACION
    // ==================================================

    window.limpiarItemsComprobacion = function () {

        $(contenedorComprobaciones)
            .find('.fecha-comprobacion')
            .datepicker('destroy');

        contenedorComprobaciones.innerHTML = "";

        contadorComprobaciones = 1;
        identificadorComprobacion = 1;

        inputTotalComprobado.value = "0.00";
        inputTotalXML.value = "0.00";
        inputTotalUSD.value = "0.00";

        btnGuardar.disabled = true;
        finalizarcompro.disabled = true;

        mostrarTotalesComprobacion();

    };

    // ==================================================
    // ENFOCAR ITEM INCORRECTO
    // ==================================================

    function enfocarItem(item, selector) {

        if (!item) {

            return;

        }

        item.scrollIntoView({

            behavior: 'smooth',
            block: 'center'

        });

        const campo = item.querySelector(selector);

        if (campo) {

            campo.focus({

                preventScroll: true

            });

        }

    }

    // ==================================================
    // VALIDAR ANTES DE GUARDAR O FINALIZAR
    // ==================================================

    window.validarItemsComprobacion = function () {

        const items = obtenerItems();

        if (items.length === 0) {

            Swal.fire({

                icon: 'warning',
                title: 'Sin comprobaciones',
                text: 'Debe agregar al menos un ítem de comprobación.',
                confirmButtonText: 'Aceptar'

            });

            return false;

        }

        actualizarComprobacion();

        // ==================================================
        // VALIDACIONES DE COMPROBACION EXTRANJERA
        // ==================================================

        if (esComprobacionExtranjera()) {

            const itemTasaIncorrecta = items.find(item => {

                const tasa = Number(
                    item.querySelector(
                        '.tasa-cambio-item-comprobacion'
                    ).value
                );

                return !Number.isFinite(tasa) || tasa <= 0;

            });

            if (itemTasaIncorrecta) {

                const numero = itemTasaIncorrecta.querySelector(
                    '.numero-comprobacion'
                ).value;

                Swal.fire({

                    icon: 'warning',
                    title: 'Tasa de cambio incorrecta',
                    text: `Ingrese una tasa de cambio mayor a cero en el ítem ${numero}.`,
                    confirmButtonText: 'Aceptar'

                }).then(() => {

                    enfocarItem(
                        itemTasaIncorrecta,
                        '.tasa-cambio-item-comprobacion'
                    );

                });

                return false;

            }

            const pdfPendiente = items.find(item => {

                return item.querySelector(
                    '.archivo-pdf-comprobacion'
                ).files.length === 0;

            });

            if (pdfPendiente) {

                const numero = pdfPendiente.querySelector(
                    '.numero-comprobacion'
                ).value;

                Swal.fire({

                    icon: 'warning',
                    title: 'PDF pendiente',
                    text: `Debe cargar un archivo PDF en el ítem ${numero}.`,
                    confirmButtonText: 'Aceptar'

                }).then(() => {

                    enfocarItem(
                        pdfPendiente,
                        '.archivo-pdf-comprobacion'
                    );

                });

                return false;

            }

            if (!formulario.reportValidity()) {

                return false;

            }

            return true;

        }

        // ==================================================
        // VALIDACIONES DE COMPROBACION NACIONAL
        // ==================================================

        if (!validarFechasComprobacion()) {

            const rango = obtenerRangoFechas();

            const itemIncorrecto = items.find(item =>

                item.dataset.fechaInvalida === "1"

            );

            Swal.fire({

                icon: 'warning',
                title: 'Fechas incorrectas',

                text:
                    `Las fechas de los ítems deben estar comprendidas ` +
                    `entre ${rango.inicio} y ${rango.fin}. ` +
                    `Verifique las fechas capturadas.`,

                confirmButtonText: 'Aceptar'

            }).then(() => {

                enfocarItem(
                    itemIncorrecto,
                    '.fecha-comprobacion'
                );

            });

            return false;

        }

        // VALIDAR NUMERO DE PERSONAS

        const itemPersonasIncorrectas = items.find(item => {

            const personas = Number(
                item.querySelector('.personas-comprobacion').value
            );

            return !Number.isInteger(personas) || personas < 1;

        });

        if (itemPersonasIncorrectas) {

            Swal.fire({

                icon: 'warning',
                title: 'Número de personas incorrecto',
                text: 'Debe ingresar un número entero de personas mayor a cero.',
                confirmButtonText: 'Aceptar'

            }).then(() => {

                enfocarItem(
                    itemPersonasIncorrectas,
                    '.personas-comprobacion'
                );

            });

            return false;

        }

        // VALIDAR TARIFAS DIARIAS

        if (!validarTarifasDiarias()) {

            const itemsExcedidos = items.filter(item =>

                item.dataset.excedido === "1"

            );

            const numeros = itemsExcedidos.map(item =>

                item.querySelector('.numero-comprobacion').value

            ).join(', ');

            Swal.fire({

                icon: 'warning',
                title: 'Tarifa diaria excedida',

                text:
                    `Los ítems ${numeros} corresponden a gastos individuales ` +
                    `y exceden la tarifa diaria permitida. ` +
                    `Modifique los importes de los ítems marcados en rojo ` +
                    `para respetar las tarifas diarias establecidas.`,

                confirmButtonText: 'Modificar importes',
                confirmButtonColor: '#3085d6',
                allowOutsideClick: false

            }).then(() => {

                enfocarItem(
                    itemsExcedidos[0],
                    '.gasto-comprobacion'
                );

            });

            return false;

        }

        // VALIDAR JUSTIFICACION

        const itemSinJustificacion = items.find(item => {

            const personas = Number(
                item.querySelector('.personas-comprobacion').value
            ) || 0;

            const justificacion = item.querySelector(
                '.justificacion-comprobacion'
            ).value.trim();

            return personas > 1 && justificacion === "";

        });

        if (itemSinJustificacion) {

            const numero = itemSinJustificacion.querySelector(
                '.numero-comprobacion'
            ).value;

            const personas = itemSinJustificacion.querySelector(
                '.personas-comprobacion'
            ).value;

            Swal.fire({

                icon: 'warning',
                title: 'Justificación requerida',

                text:
                    `El ítem ${numero} corresponde a un gasto para ` +
                    `${personas} personas. ` +
                    `Debe justificar el motivo por el cual realizó ` +
                    `el pago de los gastos de otras personas.`,

                confirmButtonText: 'Aceptar'

            }).then(() => {

                enfocarItem(
                    itemSinJustificacion,
                    '.justificacion-comprobacion'
                );

            });

            return false;

        }

        if (!formulario.reportValidity()) {

            return false;

        }

        // VALIDAR XML

        const xmlPendiente = items.find(item =>

            item.querySelector('.tiene-xml-comprobacion').value === "1" &&
            item.dataset.xmlValido !== "1"

        );

        if (xmlPendiente) {

            const numero = xmlPendiente.querySelector(
                '.numero-comprobacion'
            ).value;

            Swal.fire({

                icon: 'warning',
                title: 'XML pendiente',
                text: `Debe cargar un archivo XML válido en el ítem ${numero}.`,
                confirmButtonText: 'Aceptar'

            }).then(() => {

                enfocarItem(
                    xmlPendiente,
                    '.archivo-xml-comprobacion'
                );

            });

            return false;

        }

        // VALIDAR PDF

        const pdfPendiente = items.find(item => {

            return item.querySelector(
                '.archivo-pdf-comprobacion'
            ).files.length === 0;

        });

        if (pdfPendiente) {

            const numero = pdfPendiente.querySelector(
                '.numero-comprobacion'
            ).value;

            Swal.fire({

                icon: 'warning',
                title: 'PDF pendiente',
                text: `Debe cargar un archivo PDF en el ítem ${numero}.`,
                confirmButtonText: 'Aceptar'

            }).then(() => {

                enfocarItem(
                    pdfPendiente,
                    '.archivo-pdf-comprobacion'
                );

            });

            return false;

        }

        return true;

    };

    actualizarComprobacion();

});





$("#guardarcomprobacion").click(function (e) {

    e.preventDefault();

    if (ID_COMPROBACION_GASTOS == 0) {
        if (!validarItemsComprobacion()) {
            return;
        }

    } else {
        if ( typeof validarComprobacionEdicion !== 'function' || !validarComprobacionEdicion())
        {
            return;

        }

    }

    formularioValido = validarFormulario3($('#formulariocomprobacion'));

    if (formularioValido) {

        if (ID_COMPROBACION_GASTOS == 0) {

            alertMensajeConfirm({
                title: "¿Desea guardar la información?",
                text: "Al guardarla, se podra usar",
                icon: "question",

            }, async function () {

                await loaderbtn('guardarcomprobacion');

                await ajaxAwaitFormData({api: 1,SOLICITUD_ID: comprobacion_id,ID_COMPROBACION_GASTOS: ID_COMPROBACION_GASTOS}, 'ComprobacionSave','formulariocomprobacion','guardarcomprobacion',
                    {
                        callbackAfter: true,
                        callbackBefore: true

                    }, () => {

                        Swal.fire({
                            icon: 'info',
                            title: 'Espere un momento',
                            text: 'Estamos guardando la información',
                            showConfirmButton: false
                        });

                        $('.swal2-popup').addClass('ld ld-breath');

                    }, function (data) {
                        ID_COMPROBACION_GASTOS = data.comprobacion.ID_COMPROBACION_GASTOS;

                        alertMensaje(
                            'success',
                            'Información guardada correctamente',
                            'Esta información esta lista para usarse',
                            null,
                            null,
                            1500
                        );

                        $('#modalcomprobacion').modal('hide');
                        document.getElementById('formulariocomprobacion').reset();
                        Tablacomprobacion.ajax.reload();

                    });

            }, 1);

        } else {

            alertMensajeConfirm({
                title: "¿Desea editar la información de este formulario?",
                text: "Al guardarla, se podra usar",
                icon: "question",

            }, async function () {

                await loaderbtn('guardarcomprobacion');

                await ajaxAwaitFormData({api: 1, SOLICITUD_ID: comprobacion_id,ID_COMPROBACION_GASTOS: ID_COMPROBACION_GASTOS}, 'ComprobacionSave','formulariocomprobacion', 'guardarcomprobacion',
                    {
                        callbackAfter: true,
                        callbackBefore: true

                    }, () => {

                        Swal.fire({icon: 'info',
                            title: 'Espere un momento',
                            text: 'Estamos guardando la información',
                            showConfirmButton: false
                        });

                        $('.swal2-popup').addClass('ld ld-breath');

                    }, function (data) {

                        setTimeout(() => {

                            ID_COMPROBACION_GASTOS = data.comprobacion.ID_COMPROBACION_GASTOS;
                            alertMensaje('success','Información editada correctamente','Información guardada');
                            $('#modalcomprobacion').modal('hide');
                            document.getElementById('formulariocomprobacion').reset();
                            Tablacomprobacion.ajax.reload();

                        }, 300);

                    });

            }, 1);

        }

    } else {

        alertToast(
            'Por favor, complete todos los campos del formulario.',
            'error',
            2000
        );

    }

});



$("#finalizarcomprobacion").click(function (e) {

    e.preventDefault();

    if (ID_COMPROBACION_GASTOS == 0) {

        if (!validarItemsComprobacion()) {

            return;

        }

    } else {

        if (
            typeof validarComprobacionEdicion !== 'function' ||
            !validarComprobacionEdicion()
        ) {

            return;

        }

    }

    formularioValido = validarFormulario3($('#formulariocomprobacion'));

    if (formularioValido) {

        if (ID_COMPROBACION_GASTOS == 0) {

            alertMensajeConfirm({
                title: "¿Desea guardar la información?",
                text: "Al guardarla, se podra usar",
                icon: "question",

            }, async function () {

                await loaderbtn('finalizarcomprobacion');

                await ajaxAwaitFormData({

                    api: 2,
                    SOLICITUD_ID: comprobacion_id,
                    ID_COMPROBACION_GASTOS: ID_COMPROBACION_GASTOS

                }, 'ComprobacionSave',
                    'formulariocomprobacion',
                    'finalizarcomprobacion',
                    {
                        callbackAfter: true,
                        callbackBefore: true

                    }, () => {

                        Swal.fire({
                            icon: 'info',
                            title: 'Espere un momento',
                            text: 'Estamos guardando la información',
                            showConfirmButton: false
                        });

                        $('.swal2-popup').addClass('ld ld-breath');

                    }, function (data) {

                        ID_COMPROBACION_GASTOS =
                            data.comprobacion.ID_COMPROBACION_GASTOS;

                        alertMensaje(
                            'success',
                            'Información guardada correctamente',
                            'Esta información esta lista para usarse',
                            null,
                            null,
                            1500
                        );

                        $('#modalcomprobacion').modal('hide');

                        document.getElementById(
                            'formulariocomprobacion'
                        ).reset();

                        Tablacomprobacion.ajax.reload();

                    });

            }, 1);

        } else {

            alertMensajeConfirm({
                title: "¿Desea finalizar la comprobación?",
                text: "Al finalizar, se guardará toda la información de la comprobación de gastos.",
                icon: "question",

            }, async function () {

                await loaderbtn('finalizarcomprobacion');

                await ajaxAwaitFormData({

                    api: 2,
                    SOLICITUD_ID: comprobacion_id,
                    ID_COMPROBACION_GASTOS: ID_COMPROBACION_GASTOS

                }, 'ComprobacionSave',
                    'formulariocomprobacion',
                    'finalizarcomprobacion',
                    {
                        callbackAfter: true,
                        callbackBefore: true

                    }, () => {

                        Swal.fire({
                            icon: 'info',
                            title: 'Espere un momento',
                            text: 'Estamos finalizando la comprobación',
                            showConfirmButton: false
                        });

                        $('.swal2-popup').addClass('ld ld-breath');

                    }, function (data) {

                        setTimeout(() => {

                            ID_COMPROBACION_GASTOS =
                                data.comprobacion.ID_COMPROBACION_GASTOS;

                            alertMensaje(
                                'success',
                                'Comprobación finalizada correctamente',
                                'La información se ha guardado correctamente.'
                            );

                            $('#modalcomprobacion').modal('hide');

                            document.getElementById(
                                'formulariocomprobacion'
                            ).reset();

                            Tablacomprobacion.ajax.reload();

                        }, 300);

                    });

            }, 1);

        }

    } else {

        alertToast(
            'Por favor, complete todos los campos del formulario.',
            'error',
            2000
        );

    }

});



function cargarcomprobacion() {
    if ($.fn.DataTable.isDataTable('#Tablacomprobacion')) {
        Tablacomprobacion.clear().destroy();
    }

    Tablacomprobacion = $("#Tablacomprobacion").DataTable({
        language: { url: "https://cdn.datatables.net/plug-ins/1.10.15/i18n/Spanish.json" },
        lengthChange: true,
        lengthMenu: [
            [10, 25, 50, -1],
            [10, 25, 50, 'All']
        ],
        info: false,
        paging: true,
        searching: true,
        filtering: true,
        scrollY: '65vh',
        scrollCollapse: true,
        responsive: true,
        ajax: {
            dataType: 'json',
            data: { comprobacion: comprobacion_id }, 
            method: 'GET',
            cache: false,
            url: '/Tablacomprobacion',  
            beforeSend: function () {
                $('#loadingIcon').css('display', 'inline-block');
            },
            complete: function () {
                $('#loadingIcon').css('display', 'none');
                Tablacomprobacion.columns.adjust().draw(); 
            },
            error: function (jqXHR, textStatus, errorThrown) {
                $('#loadingIcon').css('display', 'none');
                alertErrorAJAX(jqXHR, textStatus, errorThrown);
            },
            dataSrc: 'data'
        },
        columns: [
            { data: null, render: function(data, type, row, meta) { return meta.row + 1; }, className: 'text-center' },
            { data: 'FECHA_INICIO_COMPROBACION', className: 'text-center' },
            { data: 'FECHA_FIN_COMPROBACION', className: 'text-center' },
            { data: 'LUGAR_COMPROBACION', className: 'text-center' },
            { data: 'BTN_EDITAR', className: 'text-center' },
             { data: 'BTN_VISUALIZAR' },


        ],
        columnDefs: [
            { targets: 0, title: '#', className: 'all text-center' },
            { targets: 1, title: 'Fecha inicio', className: 'all text-center' },  
            { targets: 2, title: 'Fecha fin', className: 'all text-center' },  
            { targets: 3, title: 'Lugar del curso / Proyecto', className: 'all text-center' }, 
            { targets: 4, title: 'Editar', className: 'all text-center' },
            { targets: 5, title: 'Visualizar', className: 'all text-center' },


        ],
       
    });
}


let validarComprobacionEdicion = null;


$('#Tablacomprobacion').on('click', 'td>button.EDITAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablacomprobacion.row(tr);
    ID_COMPROBACION_GASTOS = row.data().ID_COMPROBACION_GASTOS;

    editarDatoTabla(row.data(), 'formulariocomprobacion', 'modalcomprobacion', 1);

    $('#modalcomprobacion .modal-title').text('Comprobación');

    validarComprobacionEdicion = cargarConceptosComprobacion(row.data().CONCEPTOS);

    
    if (row.data().TIPO_COMPROBACION === "1") {
        $('#TOTALES_COMPROBACION_NACIONAL').show();
    } else {
        $('#TOTALES_COMPROBACION_NACIONAL').hide()
        $('#EXTRANJERO_COMPROBACION').show();
        $('#TOTALES_COMPROBACION_EXTRANJERA').show();
    }



    $('#modalcomprobacion').modal('show');
});



$(document).ready(function() {
    $('#Tablacomprobacion').on('click', 'td>button.VISUALIZAR', function () {
        var tr = $(this).closest('tr');
        var row = Tablacomprobacion.row(tr);
        

        hacerSoloLectura(row.data(), '#modalcomprobacion');

        ID_COMPROBACION_GASTOS = row.data().ID_COMPROBACION_GASTOS;

        editarDatoTabla(row.data(), 'formulariocomprobacion', 'modalcomprobacion',1);

        $('#modalcomprobacion .modal-title').text('Comprobación');

        validarComprobacionEdicion = cargarConceptosComprobacion(row.data().CONCEPTOS);

        if (row.data().TIPO_COMPROBACION === "1") {
            $('#TOTALES_COMPROBACION_NACIONAL').show();
             $('#EXTRANJERO_COMPROBACION').hide();
            $('#TOTALES_COMPROBACION_EXTRANJERA').hide();
        } else {
            $('#TOTALES_COMPROBACION_NACIONAL').hide()
            $('#EXTRANJERO_COMPROBACION').show();
            $('#TOTALES_COMPROBACION_EXTRANJERA').show();
        }

    
    });

    $('#modalcomprobacion').on('hidden.bs.modal', function () {
        resetFormulario('#modalcomprobacion');
    });


});





// function cargarConceptosComprobacion(conceptos) {

//     const contenedor = document.querySelector('.comprobaciondiv');
//     const botonGuardar = document.getElementById('guardarcomprobacion');
//     const formulario = document.getElementById('formulariocomprobacion');
//     const finalizarcompro = document.getElementById("finalizarcomprobacion");

//     const inputTotalGeneral = document.getElementById('TOTAL_COMPROBADO');
//     const inputTotalXMLGeneral = document.getElementById('TOTAL_FACTURAS_XML');

//     const fechaInicio = $('#FECHA_INICIO_COMPROBACION').val();
//     const fechaFin = $('#FECHA_FIN_COMPROBACION').val();

//     // LIMPIAR CONCEPTOS ANTERIORES

//     $(contenedor).find('.mydatepicker').datepicker('destroy');

//     contenedor.innerHTML = '';

//     contadorComprobaciones = 1;
//     identificadorComprobacion = 1;

//     inputTotalGeneral.value = "0.00";
//     inputTotalXMLGeneral.value = "0.00";

//     if (typeof conceptos === "string") {

//         conceptos = JSON.parse(conceptos || "[]");

//     }

//     if (!Array.isArray(conceptos)) {

//         conceptos = [];

//     }

//     // =====================================================
//     // VALIDAR RANGO DE FECHAS
//     // =====================================================

//     if (
//         !esFechaValida(fechaInicio) ||
//         !esFechaValida(fechaFin) ||
//         fechaInicio > fechaFin
//     ) {

//         Swal.fire({
//             icon: 'warning',
//             title: 'Fechas incorrectas',
//             text: 'La comprobación no tiene un rango de fechas válido.'
//         });

//         botonGuardar.disabled = true;
//         finalizarcompro.disabled = true;
//         return function () {
//             return false;
//         };

//     }

//     // =====================================================
//     // CARGAR CONCEPTOS GUARDADOS
//     // =====================================================

//     conceptos.forEach(function (conceptoGuardado) {

//         const item = document.createElement('div');

//         const clave = identificadorComprobacion++;

//         const idConcepto = conceptoGuardado.ID_CONCEPTOS_COMPROBACION;

//         item.classList.add('comprobacion-item', 'mt-3');

//         item.dataset.clave = clave;
//         item.dataset.idConcepto = idConcepto ?? "";
//         item.dataset.excedido = "0";
//         item.dataset.fechaInvalida = "0";
//         item.dataset.xmlValido = "0";
//         item.dataset.uuid = "";
//         item.dataset.lecturaXML = "0";

//         item.dataset.archivoXMLGuardado =
//             conceptoGuardado.ARCHIVO_XML || "";

//         item.dataset.archivoPDFGuardado =
//             conceptoGuardado.ARCHIVO_PDF || "";

//         // =====================================================
//         // HTML DEL CONCEPTO
//         // =====================================================

//         item.innerHTML = `

//             <input type="hidden"
//                 name="ITEMS[${clave}][ID_CONCEPTOS_COMPROBACION]"
//                 class="id-concepto-edicion">

//             <div class="row">

//                 <div class="col-12 col-lg-8">

//                     <div class="row">

//                         <div class="col-md-1 mt-2">

//                             <label class="form-label">No.</label>

//                             <input type="text"
//                                 name="ITEMS[${clave}][NUMERO]"
//                                 class="form-control numero-comprobacion text-center"
//                                 value="${contadorComprobaciones}"
//                                 readonly>

//                         </div>

//                         <div class="col-md-3 mt-2">

//                             <label class="form-label">Fecha *</label>

//                             <div class="input-group">

//                                 <input type="text"
//                                     name="ITEMS[${clave}][FECHA]"
//                                     class="form-control mydatepicker fecha-comprobacion"
//                                     placeholder="aaaa-mm-dd"
//                                     autocomplete="off"
//                                     required>

//                                 <span class="input-group-text">
//                                     <i class="bi bi-calendar-event"></i>
//                                 </span>

//                             </div>

//                             <small class="info-fecha-comprobacion text-muted">
//                                 Del ${fechaInicio} al ${fechaFin}
//                             </small>

//                         </div>

//                         <div class="col-md-4 mt-2">

//                             <label class="form-label">Concepto *</label>

//                             <select
//                                 name="ITEMS[${clave}][CONCEPTO]"
//                                 class="form-control select-concepto-comprobacion"
//                                 required>

//                                 <option value="" disabled selected>
//                                     Seleccione una opción
//                                 </option>

//                             </select>

//                             <small class="info-tarifa-comprobacion"></small>

//                         </div>

//                         <div class="col-md-1 mt-2">

//                             <label class="form-label">&nbsp;</label>

//                             <div>

//                                 <button type="button"
//                                     class="btn btn-danger eliminar-comprobacion"
//                                     title="Eliminar">

//                                     <i class="bi bi-trash3-fill"></i>

//                                 </button>

//                             </div>

//                         </div>

//                         <div class="col-2">

//                             <div class="alerta-fecha-comprobacion text-danger mt-2"
//                                 style="display:none;">
//                             </div>

//                         </div>

//                         <div class="col-3 mt-3">

//                             <label class="form-label">Descripción *</label>

//                             <textarea
//                                 name="ITEMS[${clave}][DESCRIPCION]"
//                                 class="form-control descripcion-comprobacion"
//                                 rows="2"
//                                 required></textarea>

//                         </div>

//                         <div class="col-md-3 mt-3">

//                             <label class="form-label">
//                                 Número de personas *
//                             </label>

//                             <input type="number"
//                                 name="ITEMS[${clave}][NUMERO_PERSONAS]"
//                                 class="form-control personas-comprobacion"
//                                 min="1"
//                                 step="1"
//                                 required>

//                         </div>

//                         <div class="col-md-3 mt-3">

//                             <label class="form-label">
//                                 Cantidad gastada por persona *
//                             </label>

//                             <div class="input-group">

//                                 <span class="input-group-text">$</span>

//                                 <input type="number"
//                                     name="ITEMS[${clave}][CANTIDAD_GASTADA]"
//                                     class="form-control gasto-comprobacion"
//                                     min="0"
//                                     step="0.01"
//                                     required>

//                             </div>

//                         </div>

//                         <div class="col-md-3 mt-3">

//                             <label class="form-label">Total</label>

//                             <div class="input-group">

//                                 <span class="input-group-text">$</span>

//                                 <input type="number"
//                                     name="ITEMS[${clave}][TOTAL]"
//                                     class="form-control total-comprobacion"
//                                     value="0.00"
//                                     step="0.01"
//                                     readonly>

//                             </div>

//                         </div>

//                         <div class="col-12">

//                             <div class="alerta-tarifa-comprobacion text-danger mt-2"
//                                 style="display:none;">
//                             </div>

//                         </div>

//                         <div class="col-12 mt-3 div-justificacion-comprobacion"
//                             style="display:none;">

//                             <label class="form-label">
//                                 Justificación del número de personas *
//                             </label>

//                             <textarea
//                                 name="ITEMS[${clave}][JUSTIFICACION]"
//                                 class="form-control justificacion-comprobacion"
//                                 rows="3"
//                                 disabled></textarea>

//                             <small class="text-muted"></small>

//                         </div>

//                     </div>

//                 </div>

//                 <div class="col-12 col-lg-4">

//                     <div class="row">

//                         <div class="col-12 mt-2">

//                             <label class="form-label">
//                                 ¿La factura tiene XML? *
//                             </label>

//                             <select
//                                 name="ITEMS[${clave}][TIENE_XML]"
//                                 class="form-control tiene-xml-comprobacion"
//                                 required>

//                                 <option value="" disabled selected>
//                                     Seleccione una opción
//                                 </option>

//                                 <option value="1">Sí</option>

//                                 <option value="0">No</option>

//                             </select>

//                         </div>

//                         <div class="col-12 mt-3 div-xml-comprobacion"
//                             style="display:none;">

//                             <label class="form-label">
//                                 Archivo XML
//                             </label>

//                             <div class="input-group">

//                                 <input type="file"
//                                     name="ITEMS[${clave}][ARCHIVO_XML]"
//                                     class="form-control archivo-xml-comprobacion"
//                                     accept=".xml,text/xml,application/xml"
//                                     disabled>

//                                 <button type="button"
//                                     class="btn btn-primary ver-xml-comprobacion"
//                                     title="Visualizar XML"
//                                     style="display:none;">

//                                     <i class="bi bi-eye"></i>

//                                 </button>

//                             </div>

//                             <small class="text-success nombre-xml-guardado"></small>

//                         </div>

//                         <div class="col-12 mt-3 div-pdf-comprobacion"
//                             style="display:none;">

//                             <label class="form-label">
//                                 Archivo PDF
//                             </label>

//                             <div class="input-group">

//                                 <input type="file"
//                                     name="ITEMS[${clave}][ARCHIVO_PDF]"
//                                     class="form-control archivo-pdf-comprobacion"
//                                     accept=".pdf,application/pdf"
//                                     disabled>

//                                 <button type="button"
//                                     class="btn btn-primary ver-pdf-comprobacion"
//                                     title="Visualizar PDF"
//                                     style="display:none;">

//                                     <i class="bi bi-eye"></i>

//                                 </button>

//                             </div>

//                             <small class="text-success nombre-pdf-guardado"></small>

//                         </div>

//                         <div class="col-12 mt-2">

//                             <small class="info-xml-comprobacion"></small>

//                         </div>

//                         <div class="col-md-4 mx-auto mt-3 text-center">

//                             <label class="form-label">Total XML</label>

//                             <input type="number"
//                                 name="ITEMS[${clave}][TOTAL_XML]"
//                                 class="form-control total-xml-comprobacion text-center"
//                                 value="0.00"
//                                 step="0.01"
//                                 readonly>

//                         </div>

//                     </div>

//                 </div>

//             </div>

//         `;

//         contenedor.appendChild(item);

//         contadorComprobaciones++;

//         // =====================================================
//         // OBTENER ELEMENTOS
//         // =====================================================

//         const inputFecha = item.querySelector('.fecha-comprobacion');

//         const selectConcepto = item.querySelector('.select-concepto-comprobacion');

//         const inputDescripcion = item.querySelector('.descripcion-comprobacion');

//         const inputPersonas = item.querySelector('.personas-comprobacion');

//         const inputGasto = item.querySelector('.gasto-comprobacion');

//         const inputTotal = item.querySelector('.total-comprobacion');

//         const inputJustificacion = item.querySelector('.justificacion-comprobacion');

//         const selectTieneXML = item.querySelector('.tiene-xml-comprobacion');

//         const inputXML = item.querySelector('.archivo-xml-comprobacion');

//         const inputPDF = item.querySelector('.archivo-pdf-comprobacion');

//         const divXML = item.querySelector('.div-xml-comprobacion');

//         const divPDF = item.querySelector('.div-pdf-comprobacion');

//         const inputTotalXML = item.querySelector('.total-xml-comprobacion');

//         const infoXML = item.querySelector('.info-xml-comprobacion');

//         const botonVerXML = item.querySelector('.ver-xml-comprobacion');

//         const botonVerPDF = item.querySelector('.ver-pdf-comprobacion');

//         const nombreXML = item.querySelector('.nombre-xml-guardado');

//         const nombrePDF = item.querySelector('.nombre-pdf-guardado');

//         // =====================================================
//         // CARGAR DATOS GUARDADOS
//         // =====================================================

//         item.querySelector('.id-concepto-edicion').value =
//             idConcepto ?? "";

//         inputFecha.value =
//             String(conceptoGuardado.FECHA || "").substring(0, 10);

//         inputDescripcion.value =
//             conceptoGuardado.DESCRIPCION || "";

//         inputPersonas.value =
//             conceptoGuardado.NUMERO_PERSONAS ?? 1;

//         inputGasto.value = formatoImporte(
//             convertirCentavos(conceptoGuardado.CANTIDAD_GASTADA)
//         );

//         inputTotal.value = formatoImporte(
//             convertirCentavos(conceptoGuardado.TOTAL)
//         );

//         inputJustificacion.value =
//             conceptoGuardado.JUSTIFICACION || "";

//         selectTieneXML.value =
//             String(conceptoGuardado.TIENE_XML ?? "");

//         inputTotalXML.value = formatoImporte(
//             convertirCentavos(conceptoGuardado.TOTAL_XML)
//         );

//         // =====================================================
//         // CARGAR CATALOGO DE VIATICOS
//         // =====================================================

//         viatico.forEach(function (concepto) {

//             const option = document.createElement('option');

//             option.value = concepto.ID_CATALOGO_VIATICO;

//             option.textContent = concepto.NOMBRE_CONCEPTO;

//             selectConcepto.appendChild(option);

//         });

//         selectConcepto.value =
//             String(conceptoGuardado.CONCEPTO ?? "");

//         // =====================================================
//         // DATEPICKER
//         // =====================================================

//         const partesInicio = fechaInicio.split("-").map(Number);

//         const partesFin = fechaFin.split("-").map(Number);

//         const fechaMinima = new Date(
//             partesInicio[0],
//             partesInicio[1] - 1,
//             partesInicio[2]
//         );

//         const fechaMaxima = new Date(
//             partesFin[0],
//             partesFin[1] - 1,
//             partesFin[2]
//         );

//         $(inputFecha).datepicker({

//             format: 'yyyy-mm-dd',
//             weekStart: 1,
//             autoclose: true,
//             todayHighlight: true,
//             language: 'es',
//             startDate: fechaMinima,
//             endDate: fechaMaxima,
//             defaultViewDate: fechaMinima,
//             forceParse: false,
//             container: '#modalcomprobacion',
//             orientation: 'bottom auto'

//         });

//         if (
//             esFechaValida(inputFecha.value) &&
//             inputFecha.value >= fechaInicio &&
//             inputFecha.value <= fechaFin
//         ) {

//             const partes = inputFecha.value.split("-").map(Number);

//             $(inputFecha).datepicker(
//                 'setDate',
//                 new Date(
//                     partes[0],
//                     partes[1] - 1,
//                     partes[2]
//                 )
//             );

//         }

//         $(inputFecha).on('click', function () {

//             const fechaActual = $(this).val();

//             if (
//                 esFechaValida(fechaActual) &&
//                 fechaActual >= fechaInicio &&
//                 fechaActual <= fechaFin
//             ) {

//                 const partes = fechaActual.split("-").map(Number);

//                 $(this).datepicker(
//                     'setDate',
//                     new Date(
//                         partes[0],
//                         partes[1] - 1,
//                         partes[2]
//                     )
//                 );

//             }

//         });

//         $(inputFecha).on(
//             'changeDate clearDate input change blur',
//             function () {

//                 actualizarComprobacion();

//             }
//         );

//         // =====================================================
//         // MOSTRAR JUSTIFICACION
//         // =====================================================

//         validarNumeroPersonas(item);

//         // =====================================================
//         // MOSTRAR ARCHIVOS GUARDADOS
//         // =====================================================

//         function mostrarCamposArchivos() {

//             const respuesta = selectTieneXML.value;

//             const tieneXMLGuardado =
//                 Boolean(item.dataset.archivoXMLGuardado);

//             const tienePDFGuardado =
//                 Boolean(item.dataset.archivoPDFGuardado);

//             divXML.style.display =
//                 respuesta === "1" ? "block" : "none";

//             divPDF.style.display =
//                 respuesta === "1" || respuesta === "0"
//                     ? "block"
//                     : "none";

//             inputXML.disabled = respuesta !== "1";

//             inputPDF.disabled = respuesta === "";

//             // NO SOLICITAR ARCHIVOS QUE YA ESTAN GUARDADOS

//             inputXML.required =
//                 respuesta === "1" && !tieneXMLGuardado;

//             inputPDF.required =
//                 respuesta !== "" && !tienePDFGuardado;

//             // MOSTRAR BOTON PARA VISUALIZAR XML

//             botonVerXML.style.display =
//                 respuesta === "1" &&
//                 tieneXMLGuardado &&
//                 idConcepto
//                     ? "inline-block"
//                     : "none";

//             botonVerXML.disabled = false;

//             // MOSTRAR BOTON PARA VISUALIZAR PDF

//             botonVerPDF.style.display =
//                 respuesta !== "" &&
//                 tienePDFGuardado &&
//                 idConcepto
//                     ? "inline-block"
//                     : "none";

//             botonVerPDF.disabled = false;

//             // MOSTRAR NOMBRE DEL XML GUARDADO

//             nombreXML.textContent =
//                 respuesta === "1" && tieneXMLGuardado
//                     ? "Archivo guardado: " +
//                         item.dataset.archivoXMLGuardado.split('/').pop()
//                     : "";

//             // MOSTRAR NOMBRE DEL PDF GUARDADO

//             nombrePDF.textContent =
//                 respuesta !== "" && tienePDFGuardado
//                     ? "Archivo guardado: " +
//                         item.dataset.archivoPDFGuardado.split('/').pop()
//                     : "";

//         }

//         // =====================================================
//         // RECUPERAR XML Y TOTAL GUARDADO
//         // =====================================================

//         function recuperarXMLGuardado() {

//             item.dataset.archivoXMLGuardado =
//                 conceptoGuardado.ARCHIVO_XML || "";

//             if (
//                 selectTieneXML.value === "1" &&
//                 item.dataset.archivoXMLGuardado
//             ) {

//                 item.dataset.xmlValido = "1";

//                 inputTotalXML.value = formatoImporte(
//                     convertirCentavos(conceptoGuardado.TOTAL_XML)
//                 );

//                 infoXML.className =
//                     'info-xml-comprobacion text-success';

//                 infoXML.textContent =
//                     'XML guardado correctamente.';

//             } else {

//                 item.dataset.xmlValido = "0";

//                 inputTotalXML.value = "0.00";

//                 infoXML.textContent = "";

//             }

//         }

//         recuperarXMLGuardado();

//         mostrarCamposArchivos();

//         // =====================================================
//         // VISUALIZAR XML
//         // =====================================================

//         botonVerXML.addEventListener('click', function () {

//             if (!idConcepto) {

//                 return;

//             }

//             window.open(
//                 '/mostrarxmlcomprobacion/' +
//                 encodeURIComponent(idConcepto),
//                 '_blank',
//                 'noopener,noreferrer'
//             );

//         });

//         // =====================================================
//         // VISUALIZAR PDF
//         // =====================================================

//         botonVerPDF.addEventListener('click', function () {

//             if (!idConcepto) {

//                 return;

//             }

//             window.open(
//                 '/mostrarpdfcomprobacion/' +
//                 encodeURIComponent(idConcepto),
//                 '_blank',
//                 'noopener,noreferrer'
//             );

//         });

//         // =====================================================
//         // CAMBIAR SI TIENE XML
//         // =====================================================

//         selectTieneXML.addEventListener('change', function () {

//             item.dataset.lecturaXML = String(
//                 Number(item.dataset.lecturaXML || 0) + 1
//             );

//             inputXML.value = "";

//             item.dataset.xmlValido = "0";

//             item.dataset.uuid = "";

//             inputTotalXML.value = "0.00";

//             infoXML.textContent = "";

//             if (this.value === "1") {

//                 recuperarXMLGuardado();

//             } else {

//                 item.dataset.archivoXMLGuardado = "";

//             }

//             if (this.value === "") {

//                 inputPDF.value = "";

//                 item.dataset.archivoPDFGuardado =
//                     conceptoGuardado.ARCHIVO_PDF || "";

//             }

//             mostrarCamposArchivos();

//             actualizarComprobacion();

//         });

//         // =====================================================
//         // REEMPLAZAR ARCHIVO XML
//         // =====================================================

//         inputXML.addEventListener('change', async function () {

//             const archivo = this.files[0];

//             if (!archivo) {

//                 item.dataset.lecturaXML = String(
//                     Number(item.dataset.lecturaXML || 0) + 1
//                 );

//                 item.dataset.uuid = "";

//                 recuperarXMLGuardado();

//                 mostrarCamposArchivos();

//                 actualizarComprobacion();

//                 return;

//             }

//             item.dataset.archivoXMLGuardado = "";

//             mostrarCamposArchivos();

//             await leerXMLFactura(item, archivo);

//         });

//         // =====================================================
//         // REEMPLAZAR ARCHIVO PDF
//         // =====================================================

//         inputPDF.addEventListener('change', function () {

//             const archivo = this.files[0];

//             if (!archivo) {

//                 item.dataset.archivoPDFGuardado =
//                     conceptoGuardado.ARCHIVO_PDF || "";

//                 mostrarCamposArchivos();

//                 actualizarComprobacion();

//                 return;

//             }

//             if (!archivo.name.toLowerCase().endsWith('.pdf')) {

//                 this.value = "";

//                 item.dataset.archivoPDFGuardado =
//                     conceptoGuardado.ARCHIVO_PDF || "";

//                 mostrarCamposArchivos();

//                 Swal.fire({

//                     icon: 'warning',

//                     title: 'Archivo incorrecto',

//                     text: 'Debe seleccionar un archivo PDF.',

//                     confirmButtonText: 'Aceptar'

//                 });

//                 actualizarComprobacion();

//                 return;

//             }

//             item.dataset.archivoPDFGuardado = "";

//             mostrarCamposArchivos();

//             actualizarComprobacion();

//         });

//         // =====================================================
//         // EVENTOS DE LOS CAMPOS
//         // =====================================================

//         selectConcepto.addEventListener('change', function () {

//             actualizarComprobacion();

//         });

//         inputPersonas.addEventListener('input', function () {

//             actualizarComprobacion();

//         });

//         inputGasto.addEventListener('input', function () {

//             actualizarComprobacion();

//         });

//         inputJustificacion.addEventListener('input', function () {

//             actualizarComprobacion();

//         });

//         // =====================================================
//         // ELIMINAR CONCEPTO
//         // =====================================================

//         item.querySelector('.eliminar-comprobacion')
//             .addEventListener('click', function () {

//                 $(inputFecha).datepicker('destroy');

//                 contenedor.removeChild(item);

//                 actualizarNumerosComprobacion();

//                 actualizarComprobacion();

//             });

//     });

//     actualizarNumerosComprobacion();

//     actualizarComprobacion();

//     // =====================================================
//     // FUNCIONES INTERNAS
//     // =====================================================

//     function obtenerItems() {

//         return Array.from(
//             contenedor.querySelectorAll('.comprobacion-item')
//         );

//     }

//     // =====================================================
//     // CONVERTIR A CENTAVOS SIN REDONDEAR
//     // =====================================================

//     function convertirCentavos(valor) {

//         const texto = String(valor ?? "0").trim();

//         if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(texto)) {

//             return 0;

//         }

//         const partes = texto.split(".");

//         const enteros = Number(partes[0]) || 0;

//         const decimales = Number(
//             (partes[1] || "").padEnd(2, "0").slice(0, 2)
//         );

//         return (enteros * 100) + decimales;

//     }

//     // =====================================================
//     // FORMATO DE IMPORTES
//     // =====================================================

//     function formatoImporte(centavos) {

//         const enteros = Math.trunc(centavos / 100);

//         const decimales = String(
//             centavos % 100
//         ).padStart(2, "0");

//         return `${enteros}.${decimales}`;

//     }

//     // =====================================================
//     // ACTUALIZAR CONSECUTIVOS
//     // =====================================================

//     function actualizarNumerosComprobacion() {

//         const items = obtenerItems();

//         items.forEach(function (item, index) {

//             item.querySelector('.numero-comprobacion').value =
//                 index + 1;

//         });

//         contadorComprobaciones = items.length + 1;

//     }

//     // =====================================================
//     // VALIDAR FORMATO DE FECHA
//     // =====================================================

//     function esFechaValida(fecha) {

//         if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) {

//             return false;

//         }

//         const fechaObjeto = new Date(fecha + 'T00:00:00Z');

//         return !isNaN(fechaObjeto.getTime()) &&
//             fechaObjeto.toISOString().substring(0, 10) === fecha;

//     }

//     // =====================================================
//     // VALIDAR FECHAS DE LOS CONCEPTOS
//     // =====================================================

//     function validarFechasComprobacion() {

//         let fechasValidas = true;

//         obtenerItems().forEach(function (item) {

//             const inputFecha = item.querySelector('.fecha-comprobacion');

//             const alerta = item.querySelector('.alerta-fecha-comprobacion');

//             const fecha = inputFecha.value.trim();

//             inputFecha.classList.remove('is-invalid');

//             inputFecha.setCustomValidity("");

//             alerta.style.display = "none";

//             alerta.textContent = "";

//             item.dataset.fechaInvalida = "0";

//             if (
//                 !esFechaValida(fecha) ||
//                 fecha < fechaInicio ||
//                 fecha > fechaFin
//             ) {

//                 item.dataset.fechaInvalida = "1";

//                 inputFecha.classList.add('is-invalid');

//                 inputFecha.setCustomValidity(
//                     'La fecha debe estar dentro del rango de la comprobación.'
//                 );

//                 alerta.textContent =
//                     `La fecha debe estar entre ${fechaInicio} y ${fechaFin}.`;

//                 alerta.style.display = "block";

//                 fechasValidas = false;

//             }

//         });

//         return fechasValidas;

//     }

//     // =====================================================
//     // OBTENER TARIFA DEL CONCEPTO
//     // =====================================================

//     function obtenerTarifaConcepto(concepto) {

//         if (!concepto) {

//             return null;

//         }

//         let tarifa = null;

//         switch (String(concepto.CUAL_APLICA)) {

//             case "1":

//                 tarifa = concepto.TARIFA_DIARIA_NACIONAL;

//                 break;

//             case "2":

//                 tarifa = concepto.TARIFA_DIARIA_INTERNACIONAL;

//                 break;

//             case "3":

//                 tarifa = concepto.TARIFA_DIARIA_DESAYUNO;

//                 break;

//         }

//         if (
//             tarifa === null ||
//             tarifa === undefined ||
//             String(tarifa).trim() === ""
//         ) {

//             return null;

//         }

//         return convertirCentavos(tarifa);

//     }

//     // =====================================================
//     // VALIDAR NUMERO DE PERSONAS
//     // =====================================================

//     function validarNumeroPersonas(item) {

//         const personas = Number(
//             item.querySelector('.personas-comprobacion').value
//         );

//         const divJustificacion = item.querySelector(
//             '.div-justificacion-comprobacion'
//         );

//         const inputJustificacion = item.querySelector(
//             '.justificacion-comprobacion'
//         );

//         if (personas > 1) {

//             divJustificacion.style.display = "block";

//             inputJustificacion.disabled = false;

//             inputJustificacion.required = true;

//         } else {

//             divJustificacion.style.display = "none";

//             inputJustificacion.disabled = true;

//             inputJustificacion.required = false;

//             inputJustificacion.value = "";

//         }

//     }

//     // =====================================================
//     // CALCULAR TOTAL POR CONCEPTO
//     // =====================================================

//     function calcularTotalItem(item) {

//         const personas = Math.max(
//             0,
//             Math.trunc(
//                 Number(
//                     item.querySelector('.personas-comprobacion').value
//                 ) || 0
//             )
//         );

//         const gasto = convertirCentavos(
//             item.querySelector('.gasto-comprobacion').value
//         );

//         const total = personas * gasto;

//         item.querySelector('.total-comprobacion').value =
//             formatoImporte(total);

//         validarNumeroPersonas(item);

//     }

//     // =====================================================
//     // VALIDAR TARIFAS DIARIAS ACUMULADAS
//     // =====================================================

//     function validarTarifasDiarias() {

//         const grupos = new Map();

//         let tarifasValidas = true;

//         obtenerItems().forEach(function (item) {

//             const fecha = item.querySelector('.fecha-comprobacion').value;

//             const conceptoID = item.querySelector(
//                 '.select-concepto-comprobacion'
//             ).value;

//             const personas = Number(
//                 item.querySelector('.personas-comprobacion').value
//             );

//             const inputGasto = item.querySelector('.gasto-comprobacion');

//             const inputTotal = item.querySelector('.total-comprobacion');

//             const alerta = item.querySelector('.alerta-tarifa-comprobacion');

//             const info = item.querySelector('.info-tarifa-comprobacion');

//             item.dataset.excedido = "0";

//             item.style.backgroundColor = "";

//             item.style.borderColor = "";

//             inputGasto.classList.remove('is-invalid');

//             inputTotal.classList.remove('is-invalid');

//             alerta.style.display = "none";

//             alerta.textContent = "";

//             info.textContent = "";

//             info.className = 'info-tarifa-comprobacion text-muted';

//             if (
//                 !conceptoID ||
//                 !Number.isInteger(personas) ||
//                 personas < 1 ||
//                 item.dataset.fechaInvalida === "1"
//             ) {

//                 return;

//             }

//             const concepto = viatico.find(function (registro) {

//                 return String(registro.ID_CATALOGO_VIATICO) ===
//                     String(conceptoID);

//             });

//             const tarifa = obtenerTarifaConcepto(concepto);

//             // DOS O MAS PERSONAS NO APLICAN A LA TARIFA DIARIA

//             if (personas > 1) {

//                 info.textContent =
//                     'Aplica justificación por número de personas.';

//                 info.className =
//                     'info-tarifa-comprobacion text-success';

//                 return;

//             }

//             // CONCEPTO SIN TARIFA DEFINIDA

//             if (tarifa === null) {

//                 info.textContent = 'Sin tarifa diaria definida.';

//                 return;

//             }

//             info.textContent =
//                 `Tarifa diaria: $${formatoImporte(tarifa)}`;

//             // AGRUPAR POR FECHA Y CONCEPTO

//             const claveGrupo = `${fecha}|${conceptoID}`;

//             if (!grupos.has(claveGrupo)) {

//                 grupos.set(claveGrupo, {

//                     tarifa: tarifa,

//                     total: 0,

//                     items: []

//                 });

//             }

//             const grupo = grupos.get(claveGrupo);

//             grupo.total += convertirCentavos(inputTotal.value);

//             grupo.items.push(item);

//         });

//         grupos.forEach(function (grupo) {

//             if (grupo.total > grupo.tarifa) {

//                 tarifasValidas = false;

//                 grupo.items.forEach(function (item) {

//                     item.dataset.excedido = "1";

//                     item.style.backgroundColor = "#fff1f1";

//                     item.style.borderColor = "#dc3545";

//                     item.querySelector('.gasto-comprobacion')
//                         .classList.add('is-invalid');

//                     item.querySelector('.total-comprobacion')
//                         .classList.add('is-invalid');

//                     const alerta = item.querySelector(
//                         '.alerta-tarifa-comprobacion'
//                     );

//                     alerta.textContent =
//                         `El total acumulado de $${formatoImporte(grupo.total)} ` +
//                         `excede la tarifa diaria de $${formatoImporte(grupo.tarifa)}.`;

//                     alerta.style.display = "block";

//                 });

//             }

//         });

//         return tarifasValidas;

//     }

//     // =====================================================
//     // LEER Y VALIDAR UN NUEVO XML
//     // =====================================================

//     async function leerXMLFactura(item, archivo) {

//         const inputTotalXML = item.querySelector(
//             '.total-xml-comprobacion'
//         );

//         const infoXML = item.querySelector(
//             '.info-xml-comprobacion'
//         );

//         const lectura = String(
//             Number(item.dataset.lecturaXML || 0) + 1
//         );

//         item.dataset.lecturaXML = lectura;

//         item.dataset.xmlValido = "0";

//         item.dataset.uuid = "";

//         inputTotalXML.value = "0.00";

//         infoXML.textContent = "";

//         actualizarComprobacion();

//         try {

//             if (!archivo.name.toLowerCase().endsWith('.xml')) {

//                 throw new Error(
//                     'Debe seleccionar un archivo XML.'
//                 );

//             }

//             const contenido = await archivo.text();

//             if (
//                 !item.isConnected ||
//                 item.dataset.lecturaXML !== lectura ||
//                 item.querySelector('.tiene-xml-comprobacion').value !== "1"
//             ) {

//                 return;

//             }

//             const parser = new DOMParser();

//             const xml = parser.parseFromString(
//                 contenido,
//                 'application/xml'
//             );

//             if (xml.getElementsByTagName('parsererror').length > 0) {

//                 throw new Error(
//                     'El archivo XML no tiene una estructura válida.'
//                 );

//             }

//             const comprobante = xml.documentElement;

//             if (
//                 comprobante.localName !== 'Comprobante' ||
//                 ![
//                     'http://www.sat.gob.mx/cfd/3',
//                     'http://www.sat.gob.mx/cfd/4'
//                 ].includes(comprobante.namespaceURI)
//             ) {

//                 throw new Error(
//                     'El archivo no corresponde a un CFDI válido.'
//                 );

//             }

//             const total = comprobante.getAttribute('Total');

//             const moneda = comprobante.getAttribute('Moneda');

//             if (
//                 total === null ||
//                 !/^\d+(?:\.\d+)?$/.test(total)
//             ) {

//                 throw new Error(
//                     'El XML no contiene un total válido.'
//                 );

//             }

//             if (moneda !== "MXN") {

//                 throw new Error(
//                     'Solamente se permiten facturas en moneda MXN.'
//                 );

//             }

//             const timbre = xml.getElementsByTagNameNS(
//                 '*',
//                 'TimbreFiscalDigital'
//             )[0];

//             const uuid = timbre
//                 ? String(
//                     timbre.getAttribute('UUID') || ""
//                 ).toUpperCase()
//                 : "";

//             const duplicado = uuid && obtenerItems().some(function (otro) {

//                 return otro !== item &&
//                     otro.dataset.xmlValido === "1" &&
//                     String(otro.dataset.uuid || "").toUpperCase() === uuid;

//             });

//             if (duplicado) {

//                 throw new Error(
//                     'Este XML ya se encuentra registrado en otro concepto.'
//                 );

//             }

//             item.dataset.uuid = uuid;

//             item.dataset.xmlValido = "1";

//             inputTotalXML.value = formatoImporte(
//                 convertirCentavos(total)
//             );

//             infoXML.className =
//                 'info-xml-comprobacion text-success';

//             infoXML.textContent =
//                 'Nuevo XML cargado correctamente.';

//         } catch (error) {

//             if (
//                 !item.isConnected ||
//                 item.dataset.lecturaXML !== lectura
//             ) {

//                 return;

//             }

//             item.dataset.xmlValido = "0";

//             item.dataset.uuid = "";

//             inputTotalXML.value = "0.00";

//             infoXML.className =
//                 'info-xml-comprobacion text-danger';

//             infoXML.textContent = error.message;

//             Swal.fire({

//                 icon: 'warning',

//                 title: 'XML incorrecto',

//                 text: error.message

//             });

//         }

//         actualizarComprobacion();

//     }

//     // =====================================================
//     // CALCULAR TOTALES GENERALES
//     // =====================================================

//     function calcularTotalesGenerales() {

//         let totalComprobado = 0;

//         let totalFacturasXML = 0;

//         obtenerItems().forEach(function (item) {

//             totalComprobado += convertirCentavos(
//                 item.querySelector('.total-comprobacion').value
//             );

//             totalFacturasXML += convertirCentavos(
//                 item.querySelector('.total-xml-comprobacion').value
//             );

//         });

//         inputTotalGeneral.value =
//             formatoImporte(totalComprobado);

//         inputTotalXMLGeneral.value =
//             formatoImporte(totalFacturasXML);

//     }

//     // =====================================================
//     // ACTUALIZAR TODA LA COMPROBACION
//     // =====================================================

//     function actualizarComprobacion() {

//         obtenerItems().forEach(function (item) {

//             calcularTotalItem(item);

//         });

//         validarFechasComprobacion();

//         validarTarifasDiarias();

//         calcularTotalesGenerales();

//         botonGuardar.disabled = obtenerItems().length === 0;
//         finalizarcompro.disabled = obtenerItems().length === 0;

//     }

//     // =====================================================
//     // ENFOCAR CONCEPTO INCORRECTO
//     // =====================================================

//     function enfocarItem(item, selector) {

//         item.scrollIntoView({

//             behavior: 'smooth',

//             block: 'center'

//         });

//         const elemento = item.querySelector(selector);

//         if (elemento) {

//             elemento.focus({

//                 preventScroll: true

//             });

//         }

//     }

//     // =====================================================
//     // VALIDAR TODOS LOS CONCEPTOS AL GUARDAR
//     // =====================================================

//     function validarConceptosEdicion() {

//         const items = obtenerItems();

//         if (items.length === 0) {

//             Swal.fire({

//                 icon: 'warning',

//                 title: 'Sin conceptos',

//                 text: 'Debe agregar al menos un concepto.'

//             });

//             return false;

//         }

//         actualizarComprobacion();

//         // VALIDAR FECHAS

//         if (!validarFechasComprobacion()) {

//             const itemIncorrecto = items.find(function (item) {

//                 return item.dataset.fechaInvalida === "1";

//             });

//             Swal.fire({

//                 icon: 'warning',

//                 title: 'Fechas incorrectas',

//                 text: 'Existen conceptos fuera del rango de fechas.'

//             }).then(function () {

//                 if (itemIncorrecto) {

//                     enfocarItem(
//                         itemIncorrecto,
//                         '.fecha-comprobacion'
//                     );

//                 }

//             });

//             return false;

//         }

//         // VALIDAR NUMERO DE PERSONAS

//         const personasInvalidas = items.find(function (item) {

//             const personas = Number(
//                 item.querySelector('.personas-comprobacion').value
//             );

//             return !Number.isInteger(personas) || personas < 1;

//         });

//         if (personasInvalidas) {

//             Swal.fire({

//                 icon: 'warning',

//                 title: 'Número de personas incorrecto',

//                 text: 'Debe ingresar un número entero mayor o igual a uno.'

//             }).then(function () {

//                 enfocarItem(
//                     personasInvalidas,
//                     '.personas-comprobacion'
//                 );

//             });

//             return false;

//         }

//         // VALIDAR TARIFAS DIARIAS

//         if (!validarTarifasDiarias()) {

//             const excedidos = items.filter(function (item) {

//                 return item.dataset.excedido === "1";

//             });

//             const numeros = excedidos.map(function (item) {

//                 return item.querySelector(
//                     '.numero-comprobacion'
//                 ).value;

//             });

//             Swal.fire({
//                 icon: 'warning',
//                 title: 'Tarifa diaria excedida',
//                 text: 'Los conceptos ' + numeros.join(', ') + ' exceden la tarifa diaria permitida.'

//             }).then(function () {

//                 if (excedidos.length > 0) {
//                     enfocarItem(excedidos[0],'.gasto-comprobacion');
//                 }

//             });

//             return false;

//         }

//         const sinJustificacion = items.find(function (item) {
//             const personas = Number(item.querySelector('.personas-comprobacion').value);
//             const justificacion = item.querySelector('.justificacion-comprobacion').value.trim();
//             return personas > 1 && !justificacion;

//         });

//         if (sinJustificacion) {

//             Swal.fire({
//                 icon: 'warning',
//                 title: 'Justificación requerida',
//                 text: 'Debe justificar los conceptos con dos o más personas.'
//             }).then(function () {
//                 enfocarItem(sinJustificacion,'.justificacion-comprobacion');
//             });

//             return false;

//         }


//         const xmlPendiente = items.find(function (item) {

//             const tieneXML = item.querySelector('.tiene-xml-comprobacion').value;
//             const inputXML = item.querySelector('.archivo-xml-comprobacion');

//             if (tieneXML !== "1") {
//                 return false;
//             }

//             if (inputXML.files.length > 0) {
//                 return item.dataset.xmlValido !== "1";
//             }

//             if (item.dataset.archivoXMLGuardado) {
//                 return false;
//             }

//             return true;

//         });

//         if (xmlPendiente) {
//             Swal.fire({
//                 icon: 'warning',
//                 title: 'XML pendiente',
//                 text: 'Debe cargar un archivo XML válido.'
//             }).then(function () {
//                 enfocarItem(xmlPendiente,'.archivo-xml-comprobacion');

//             });

//             return false;

//         }

//         const pdfPendiente = items.find(function (item) {
//             const inputPDF = item.querySelector('.archivo-pdf-comprobacion');
//             const tienePDFGuardado = Boolean(item.dataset.archivoPDFGuardado);
//             const tienePDFNuevo = inputPDF.files.length > 0;
//             return !tienePDFGuardado && !tienePDFNuevo;
//         });

//         if (pdfPendiente) {

//             Swal.fire({
//                 icon: 'warning',
//                 title: 'PDF pendiente',
//                 text: 'Debe cargar el archivo PDF correspondiente.'
//             }).then(function () {
//                 enfocarItem(pdfPendiente,'.archivo-pdf-comprobacion');
//             });
//             return false;
//         }

//         if (!formulario.reportValidity()) {
//             return false;
//         }
//         return true;

//     }

//     return validarConceptosEdicion;

// }




function cargarConceptosComprobacion(conceptos) {

    const contenedor = document.querySelector('.comprobaciondiv');
    const botonGuardar = document.getElementById('guardarcomprobacion');
    const formulario = document.getElementById('formulariocomprobacion');
    const finalizarcompro = document.getElementById('finalizarcomprobacion');

    const inputTotalGeneral = document.getElementById('TOTAL_COMPROBADO');
    const inputTotalXMLGeneral = document.getElementById('TOTAL_FACTURAS_XML');
    const inputTotalUSDGeneral = document.getElementById('TOTAL_COMPROBADO_USD');

    const tipoComprobacion = String($('#TIPO_COMPROBACION').val());

    const fechaInicio = $('#FECHA_INICIO_COMPROBACION').val();
    const fechaFin = $('#FECHA_FIN_COMPROBACION').val();

    // LIMPIAR CONCEPTOS ANTERIORES

    $(contenedor).find('.mydatepicker').datepicker('destroy');

    contenedor.innerHTML = '';

    contadorComprobaciones = 1;
    identificadorComprobacion = 1;

    inputTotalGeneral.value = "0.00";
    inputTotalXMLGeneral.value = "0.00";
    inputTotalUSDGeneral.value = "0.00";

    if (typeof conceptos === "string") {

        conceptos = JSON.parse(conceptos || "[]");

    }

    if (!Array.isArray(conceptos)) {

        conceptos = [];

    }

    // =====================================================
    // MOSTRAR CAMPOS SEGUN TIPO DE COMPROBACION
    // =====================================================

    if (tipoComprobacion === "1") {

        $('#TOTALES_COMPROBACION_NACIONAL').show();
        $('#EXTRANJERO_COMPROBACION').hide();
        $('#TOTALES_COMPROBACION_EXTRANJERA').hide();

    } else if (tipoComprobacion === "2") {

        $('#TOTALES_COMPROBACION_NACIONAL').hide();
        $('#EXTRANJERO_COMPROBACION').show();
        $('#TOTALES_COMPROBACION_EXTRANJERA').show();

    } else {

        botonGuardar.disabled = true;
        finalizarcompro.disabled = true;

        Swal.fire({
            icon: 'warning',
            title: 'Tipo de comprobación incorrecto',
            text: 'No se pudo identificar el tipo de comprobación.'
        });

        return function () {
            return false;
        };

    }

    // =====================================================
    // VALIDAR RANGO DE FECHAS
    // SOLAMENTE PARA COMPROBACION NACIONAL
    // =====================================================

    if (
        tipoComprobacion === "1" &&
        (
            !esFechaValida(fechaInicio) ||
            !esFechaValida(fechaFin) ||
            fechaInicio > fechaFin
        )
    ) {

        Swal.fire({
            icon: 'warning',
            title: 'Fechas incorrectas',
            text: 'La comprobación no tiene un rango de fechas válido.'
        });

        botonGuardar.disabled = true;
        finalizarcompro.disabled = true;

        return function () {

            return false;

        };

    }

    // =====================================================
    // CARGAR CONCEPTOS GUARDADOS
    // =====================================================

    conceptos.forEach(function (conceptoGuardado) {

        const item = document.createElement('div');

        const clave = identificadorComprobacion++;

        const idConcepto = conceptoGuardado.ID_CONCEPTOS_COMPROBACION;

        item.classList.add('comprobacion-item', 'mt-3');

        item.dataset.clave = clave;
        item.dataset.idConcepto = idConcepto ?? "";
        item.dataset.excedido = "0";
        item.dataset.fechaInvalida = "0";
        item.dataset.xmlValido = "0";
        item.dataset.uuid = "";
        item.dataset.lecturaXML = "0";

        item.dataset.archivoXMLGuardado =
            conceptoGuardado.ARCHIVO_XML || "";

        item.dataset.archivoPDFGuardado =
            conceptoGuardado.ARCHIVO_PDF || "";

        // =====================================================
        // COMPROBACION EXTRANJERA
        // =====================================================

        if (tipoComprobacion === "2") {

            item.classList.add('comprobacion-item-extranjero');

            item.innerHTML = `

                <input type="hidden"
                    name="ITEMS[${clave}][ID_CONCEPTOS_COMPROBACION]"
                    class="id-concepto-edicion">

                <input type="hidden"
                    name="ITEMS[${clave}][TIENE_XML]"
                    value="0">

                <input type="hidden"
                    name="ITEMS[${clave}][TOTAL_XML]"
                    value="0.00">

                <div class="row">

                    <div class="col-12 col-lg-8">

                        <div class="row align-items-end">

                            <div class="col-md-2 mt-2">

                                <label class="form-label">Tasa de cambio *</label>

                                <input type="number"
                                    name="ITEMS[${clave}][TASA_CAMBIO]"
                                    class="form-control tasa-cambio-item-comprobacion"
                                    min="0.000001"
                                    step="any"
                                    required>

                            </div>

                            <div class="col-md-1 mt-2">

                                <label class="form-label">No.</label>

                                <input type="text"
                                    name="ITEMS[${clave}][NUMERO]"
                                    class="form-control numero-comprobacion text-center"
                                    value="${contadorComprobaciones}"
                                    readonly>

                            </div>

                            <div class="col-md-3 mt-2">

                                <label class="form-label">Concepto *</label>

                                <select
                                    name="ITEMS[${clave}][CONCEPTO]"
                                    class="form-control select-concepto-comprobacion"
                                    required>

                                    <option value="" disabled selected>
                                        Seleccione una opción
                                    </option>

                                </select>

                            </div>

                            <div class="col-md-2 mt-2">

                                <label class="form-label">Total *</label>

                                <input type="number"
                                    name="ITEMS[${clave}][TOTAL]"
                                    class="form-control total-comprobacion"
                                    min="0"
                                    step="0.01"
                                    required>

                            </div>

                            <div class="col-md-2 mt-2">

                                <label class="form-label">Moneda *</label>

                                <select
                                    name="ITEMS[${clave}][MONEDA]"
                                    class="form-control moneda-comprobacion"
                                    required>

                                    <option value="" disabled selected>
                                        Seleccione
                                    </option>

                                </select>

                            </div>

                            <div class="col-md-2 mt-2">

                                <label class="form-label">Total USD</label>

                                <input type="number"
                                    name="ITEMS[${clave}][TOTAL_USD]"
                                    class="form-control total-usd-comprobacion"
                                    value="0.00"
                                    step="0.01"
                                    readonly>

                            </div>

                        </div>

                    </div>

                    <div class="col-12 col-lg-4">

                        <div class="row align-items-end">

                            <div class="col-10 mt-2">

                                <label class="form-label">Archivo PDF</label>

                                <div class="input-group">

                                    <input type="file"
                                        name="ITEMS[${clave}][ARCHIVO_PDF]"
                                        class="form-control archivo-pdf-comprobacion"
                                        accept=".pdf,application/pdf">

                                    <button type="button"
                                        class="btn btn-primary ver-pdf-comprobacion"
                                        title="Visualizar PDF"
                                        style="display:none;">

                                        <i class="bi bi-eye"></i>

                                    </button>

                                </div>

                                <small class="text-success nombre-pdf-guardado"></small>

                            </div>

                            <div class="col-2 mt-2">

                                <button type="button"
                                    class="btn btn-danger eliminar-comprobacion"
                                    title="Eliminar">

                                    <i class="bi bi-trash3-fill"></i>

                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            `;

            contenedor.appendChild(item);

            contadorComprobaciones++;

            // =====================================================
            // OBTENER ELEMENTOS
            // =====================================================

            const inputTasa = item.querySelector('.tasa-cambio-item-comprobacion');
            const selectConcepto = item.querySelector('.select-concepto-comprobacion');
            const inputTotal = item.querySelector('.total-comprobacion');
            const selectMoneda = item.querySelector('.moneda-comprobacion');
            const inputTotalUSD = item.querySelector('.total-usd-comprobacion');
            const inputPDF = item.querySelector('.archivo-pdf-comprobacion');
            const botonVerPDF = item.querySelector('.ver-pdf-comprobacion');
            const nombrePDF = item.querySelector('.nombre-pdf-guardado');

            // =====================================================
            // CARGAR DATOS GUARDADOS
            // =====================================================

            item.querySelector('.id-concepto-edicion').value =
                idConcepto ?? "";

            inputTasa.value =
                conceptoGuardado.TASA_CAMBIO ?? "";

            inputTotal.value = formatoImporte(
                convertirCentavos(conceptoGuardado.TOTAL)
            );

            inputTotalUSD.value = formatoImporte(
                convertirCentavos(conceptoGuardado.TOTAL_USD)
            );

            // =====================================================
            // CARGAR CATALOGO DE VIATICOS
            // =====================================================

            viatico.forEach(function (concepto) {

                const option = document.createElement('option');

                option.value = concepto.ID_CATALOGO_VIATICO;

                option.textContent = concepto.NOMBRE_CONCEPTO;

                selectConcepto.appendChild(option);

            });

            selectConcepto.value =
                String(conceptoGuardado.CONCEPTO ?? "");

            // =====================================================
            // CARGAR CATALOGO DE MONEDAS
            // =====================================================

            moneda.forEach(function (registro) {

                const option = document.createElement('option');

                option.value = registro.ID_MONEDA;

                option.textContent = registro.TIPO_MONEDA;

                selectMoneda.appendChild(option);

            });

            selectMoneda.value =
                String(conceptoGuardado.MONEDA ?? "");

            // =====================================================
            // MOSTRAR ARCHIVO PDF GUARDADO
            // =====================================================

            function mostrarPDFGuardado() {

                const tienePDFGuardado = Boolean(
                    item.dataset.archivoPDFGuardado
                );

                inputPDF.required = !tienePDFGuardado;

                botonVerPDF.style.display =
                    tienePDFGuardado && idConcepto
                        ? "inline-block"
                        : "none";

                botonVerPDF.disabled = false;

                nombrePDF.textContent =
                    tienePDFGuardado
                        ? "Archivo guardado: " +
                            item.dataset.archivoPDFGuardado.split('/').pop()
                        : "";

            }

            mostrarPDFGuardado();

            // =====================================================
            // VISUALIZAR PDF
            // =====================================================

            botonVerPDF.addEventListener('click', function () {

                if (!idConcepto) {

                    return;

                }

                window.open(

                    '/mostrarpdfcomprobacion/' +
                    encodeURIComponent(idConcepto),

                    '_blank',

                    'noopener,noreferrer'

                );

            });

            // =====================================================
            // REEMPLAZAR ARCHIVO PDF
            // =====================================================

            inputPDF.addEventListener('change', function () {

                const archivo = this.files[0];

                if (!archivo) {

                    item.dataset.archivoPDFGuardado =
                        conceptoGuardado.ARCHIVO_PDF || "";

                    mostrarPDFGuardado();

                    actualizarComprobacion();

                    return;

                }

                if (!archivo.name.toLowerCase().endsWith('.pdf')) {

                    this.value = "";

                    item.dataset.archivoPDFGuardado =
                        conceptoGuardado.ARCHIVO_PDF || "";

                    mostrarPDFGuardado();

                    Swal.fire({

                        icon: 'warning',

                        title: 'Archivo incorrecto',

                        text: 'Debe seleccionar un archivo PDF.',

                        confirmButtonText: 'Aceptar'

                    });

                    actualizarComprobacion();

                    return;

                }

                item.dataset.archivoPDFGuardado = "";

                mostrarPDFGuardado();

                nombrePDF.textContent =
                    'Nuevo archivo: ' + archivo.name;

                actualizarComprobacion();

            });

            // =====================================================
            // EVENTOS DE CALCULO
            // =====================================================

            inputTasa.addEventListener('input', function () {

                actualizarComprobacion();

            });

            inputTotal.addEventListener('input', function () {

                actualizarComprobacion();

            });

            // =====================================================
            // ELIMINAR CONCEPTO
            // =====================================================

            item.querySelector('.eliminar-comprobacion')
                .addEventListener('click', function () {

                    contenedor.removeChild(item);

                    actualizarNumerosComprobacion();

                    actualizarComprobacion();

                });

        } else {

            // =====================================================
            // COMPROBACION NACIONAL
            // =====================================================

            item.innerHTML = `

                <input type="hidden"
                    name="ITEMS[${clave}][ID_CONCEPTOS_COMPROBACION]"
                    class="id-concepto-edicion">

                <div class="row">

                    <div class="col-12 col-lg-8">

                        <div class="row">

                            <div class="col-md-1 mt-2">

                                <label class="form-label">No.</label>

                                <input type="text"
                                    name="ITEMS[${clave}][NUMERO]"
                                    class="form-control numero-comprobacion text-center"
                                    value="${contadorComprobaciones}"
                                    readonly>

                            </div>

                            <div class="col-md-3 mt-2">

                                <label class="form-label">Fecha *</label>

                                <div class="input-group">

                                    <input type="text"
                                        name="ITEMS[${clave}][FECHA]"
                                        class="form-control mydatepicker fecha-comprobacion"
                                        placeholder="aaaa-mm-dd"
                                        autocomplete="off"
                                        required>

                                    <span class="input-group-text">

                                        <i class="bi bi-calendar-event"></i>

                                    </span>

                                </div>

                                <small class="info-fecha-comprobacion text-muted">

                                    Del ${fechaInicio} al ${fechaFin}

                                </small>

                            </div>

                            <div class="col-md-4 mt-2">

                                <label class="form-label">Concepto *</label>

                                <select
                                    name="ITEMS[${clave}][CONCEPTO]"
                                    class="form-control select-concepto-comprobacion"
                                    required>

                                    <option value="" disabled selected>

                                        Seleccione una opción

                                    </option>

                                </select>

                                <small class="info-tarifa-comprobacion"></small>

                            </div>

                            <div class="col-md-1 mt-2">

                                <label class="form-label">&nbsp;</label>

                                <div>

                                    <button type="button"
                                        class="btn btn-danger eliminar-comprobacion"
                                        title="Eliminar">

                                        <i class="bi bi-trash3-fill"></i>

                                    </button>

                                </div>

                            </div>

                            <div class="col-2">

                                <div class="alerta-fecha-comprobacion text-danger mt-2"
                                    style="display:none;">

                                </div>

                            </div>

                            <div class="col-3 mt-3">

                                <label class="form-label">Descripción *</label>

                                <textarea
                                    name="ITEMS[${clave}][DESCRIPCION]"
                                    class="form-control descripcion-comprobacion"
                                    rows="2"
                                    required></textarea>

                            </div>

                            <div class="col-md-3 mt-3">

                                <label class="form-label">

                                    Número de personas *

                                </label>

                                <input type="number"
                                    name="ITEMS[${clave}][NUMERO_PERSONAS]"
                                    class="form-control personas-comprobacion"
                                    min="1"
                                    step="1"
                                    required>

                            </div>

                            <div class="col-md-3 mt-3">

                                <label class="form-label">

                                    Cantidad gastada por persona *

                                </label>

                                <div class="input-group">

                                    <span class="input-group-text">$</span>

                                    <input type="number"
                                        name="ITEMS[${clave}][CANTIDAD_GASTADA]"
                                        class="form-control gasto-comprobacion"
                                        min="0"
                                        step="0.01"
                                        required>

                                </div>

                            </div>

                            <div class="col-md-3 mt-3">

                                <label class="form-label">Total</label>

                                <div class="input-group">

                                    <span class="input-group-text">$</span>

                                    <input type="number"
                                        name="ITEMS[${clave}][TOTAL]"
                                        class="form-control total-comprobacion"
                                        value="0.00"
                                        step="0.01"
                                        readonly>

                                </div>

                            </div>

                            <div class="col-12">

                                <div class="alerta-tarifa-comprobacion text-danger mt-2"
                                    style="display:none;">

                                </div>

                            </div>

                            <div class="col-12 mt-3 div-justificacion-comprobacion"
                                style="display:none;">

                                <label class="form-label">

                                    Justificación del número de personas *

                                </label>

                                <textarea
                                    name="ITEMS[${clave}][JUSTIFICACION]"
                                    class="form-control justificacion-comprobacion"
                                    rows="3"
                                    disabled></textarea>

                                <small class="text-muted"></small>

                            </div>

                        </div>

                    </div>

                    <div class="col-12 col-lg-4">

                        <div class="row">

                            <div class="col-12 mt-2">

                                <label class="form-label">

                                    ¿La factura tiene XML? *

                                </label>

                                <select
                                    name="ITEMS[${clave}][TIENE_XML]"
                                    class="form-control tiene-xml-comprobacion"
                                    required>

                                    <option value="" disabled selected>

                                        Seleccione una opción

                                    </option>

                                    <option value="1">Sí</option>

                                    <option value="0">No</option>

                                </select>

                            </div>

                            <div class="col-12 mt-3 div-xml-comprobacion"
                                style="display:none;">

                                <label class="form-label">Archivo XML</label>

                                <div class="input-group">

                                    <input type="file"
                                        name="ITEMS[${clave}][ARCHIVO_XML]"
                                        class="form-control archivo-xml-comprobacion"
                                        accept=".xml,text/xml,application/xml"
                                        disabled>

                                    <button type="button"
                                        class="btn btn-primary ver-xml-comprobacion"
                                        title="Visualizar XML"
                                        style="display:none;">

                                        <i class="bi bi-eye"></i>

                                    </button>

                                </div>

                                <small class="text-success nombre-xml-guardado"></small>

                            </div>

                            <div class="col-12 mt-3 div-pdf-comprobacion"
                                style="display:none;">

                                <label class="form-label">Archivo PDF</label>

                                <div class="input-group">

                                    <input type="file"
                                        name="ITEMS[${clave}][ARCHIVO_PDF]"
                                        class="form-control archivo-pdf-comprobacion"
                                        accept=".pdf,application/pdf"
                                        disabled>

                                    <button type="button"
                                        class="btn btn-primary ver-pdf-comprobacion"
                                        title="Visualizar PDF"
                                        style="display:none;">

                                        <i class="bi bi-eye"></i>

                                    </button>

                                </div>

                                <small class="text-success nombre-pdf-guardado"></small>

                            </div>

                            <div class="col-12 mt-2">

                                <small class="info-xml-comprobacion"></small>

                            </div>

                            <div class="col-md-4 mx-auto mt-3 text-center">

                                <label class="form-label">Total XML</label>

                                <input type="number"
                                    name="ITEMS[${clave}][TOTAL_XML]"
                                    class="form-control total-xml-comprobacion text-center"
                                    value="0.00"
                                    step="0.01"
                                    readonly>

                            </div>

                        </div>

                    </div>

                </div>

            `;

            contenedor.appendChild(item);

            contadorComprobaciones++;

            // =====================================================
            // OBTENER ELEMENTOS
            // =====================================================

            const inputFecha = item.querySelector('.fecha-comprobacion');
            const selectConcepto = item.querySelector('.select-concepto-comprobacion');
            const inputDescripcion = item.querySelector('.descripcion-comprobacion');
            const inputPersonas = item.querySelector('.personas-comprobacion');
            const inputGasto = item.querySelector('.gasto-comprobacion');
            const inputTotal = item.querySelector('.total-comprobacion');
            const inputJustificacion = item.querySelector('.justificacion-comprobacion');
            const selectTieneXML = item.querySelector('.tiene-xml-comprobacion');
            const inputXML = item.querySelector('.archivo-xml-comprobacion');
            const inputPDF = item.querySelector('.archivo-pdf-comprobacion');
            const divXML = item.querySelector('.div-xml-comprobacion');
            const divPDF = item.querySelector('.div-pdf-comprobacion');
            const inputTotalXML = item.querySelector('.total-xml-comprobacion');
            const infoXML = item.querySelector('.info-xml-comprobacion');
            const botonVerXML = item.querySelector('.ver-xml-comprobacion');
            const botonVerPDF = item.querySelector('.ver-pdf-comprobacion');
            const nombreXML = item.querySelector('.nombre-xml-guardado');
            const nombrePDF = item.querySelector('.nombre-pdf-guardado');

            // =====================================================
            // CARGAR DATOS GUARDADOS
            // =====================================================

            item.querySelector('.id-concepto-edicion').value =
                idConcepto ?? "";

            inputFecha.value =
                String(conceptoGuardado.FECHA || "").substring(0, 10);

            inputDescripcion.value =
                conceptoGuardado.DESCRIPCION || "";

            inputPersonas.value =
                conceptoGuardado.NUMERO_PERSONAS ?? 1;

            inputGasto.value = formatoImporte(
                convertirCentavos(conceptoGuardado.CANTIDAD_GASTADA)
            );

            inputTotal.value = formatoImporte(
                convertirCentavos(conceptoGuardado.TOTAL)
            );

            inputJustificacion.value =
                conceptoGuardado.JUSTIFICACION || "";

            selectTieneXML.value =
                String(conceptoGuardado.TIENE_XML ?? "");

            inputTotalXML.value = formatoImporte(
                convertirCentavos(conceptoGuardado.TOTAL_XML)
            );

            // =====================================================
            // CARGAR CATALOGO DE VIATICOS
            // =====================================================

            viatico.forEach(function (concepto) {

                const option = document.createElement('option');

                option.value = concepto.ID_CATALOGO_VIATICO;

                option.textContent = concepto.NOMBRE_CONCEPTO;

                selectConcepto.appendChild(option);

            });

            selectConcepto.value =
                String(conceptoGuardado.CONCEPTO ?? "");

            // =====================================================
            // DATEPICKER
            // =====================================================

            const partesInicio = fechaInicio.split("-").map(Number);

            const partesFin = fechaFin.split("-").map(Number);

            const fechaMinima = new Date(

                partesInicio[0],

                partesInicio[1] - 1,

                partesInicio[2]

            );

            const fechaMaxima = new Date(

                partesFin[0],

                partesFin[1] - 1,

                partesFin[2]

            );

            $(inputFecha).datepicker({

                format: 'yyyy-mm-dd',

                weekStart: 1,

                autoclose: true,

                todayHighlight: true,

                language: 'es',

                startDate: fechaMinima,

                endDate: fechaMaxima,

                defaultViewDate: fechaMinima,

                forceParse: false,

                container: '#modalcomprobacion',

                orientation: 'bottom auto'

            });

            if (
                esFechaValida(inputFecha.value) &&
                inputFecha.value >= fechaInicio &&
                inputFecha.value <= fechaFin
            ) {

                const partes = inputFecha.value.split("-").map(Number);

                $(inputFecha).datepicker(

                    'setDate',

                    new Date(
                        partes[0],
                        partes[1] - 1,
                        partes[2]
                    )

                );

            }

            $(inputFecha).on('click', function () {

                const fechaActual = $(this).val();

                if (
                    esFechaValida(fechaActual) &&
                    fechaActual >= fechaInicio &&
                    fechaActual <= fechaFin
                ) {

                    const partes = fechaActual.split("-").map(Number);

                    $(this).datepicker(

                        'setDate',

                        new Date(
                            partes[0],
                            partes[1] - 1,
                            partes[2]
                        )

                    );

                }

            });

            $(inputFecha).on(

                'changeDate clearDate input change blur',

                function () {

                    actualizarComprobacion();

                }

            );

            // =====================================================
            // MOSTRAR JUSTIFICACION
            // =====================================================

            validarNumeroPersonas(item);

            // =====================================================
            // MOSTRAR ARCHIVOS GUARDADOS
            // =====================================================

            function mostrarCamposArchivos() {

                const respuesta = selectTieneXML.value;

                const tieneXMLGuardado = Boolean(
                    item.dataset.archivoXMLGuardado
                );

                const tienePDFGuardado = Boolean(
                    item.dataset.archivoPDFGuardado
                );

                divXML.style.display =
                    respuesta === "1" ? "block" : "none";

                divPDF.style.display =
                    respuesta === "1" || respuesta === "0"
                        ? "block"
                        : "none";

                inputXML.disabled = respuesta !== "1";

                inputPDF.disabled = respuesta === "";

                inputXML.required =
                    respuesta === "1" && !tieneXMLGuardado;

                inputPDF.required =
                    respuesta !== "" && !tienePDFGuardado;

                botonVerXML.style.display =
                    respuesta === "1" &&
                    tieneXMLGuardado &&
                    idConcepto
                        ? "inline-block"
                        : "none";

                botonVerXML.disabled = false;

                botonVerPDF.style.display =
                    respuesta !== "" &&
                    tienePDFGuardado &&
                    idConcepto
                        ? "inline-block"
                        : "none";

                botonVerPDF.disabled = false;

                nombreXML.textContent =
                    respuesta === "1" && tieneXMLGuardado
                        ? "Archivo guardado: " +
                            item.dataset.archivoXMLGuardado.split('/').pop()
                        : "";

                nombrePDF.textContent =
                    respuesta !== "" && tienePDFGuardado
                        ? "Archivo guardado: " +
                            item.dataset.archivoPDFGuardado.split('/').pop()
                        : "";

            }

            // =====================================================
            // RECUPERAR XML Y TOTAL GUARDADO
            // =====================================================

            function recuperarXMLGuardado() {

                item.dataset.archivoXMLGuardado =
                    conceptoGuardado.ARCHIVO_XML || "";

                if (
                    selectTieneXML.value === "1" &&
                    item.dataset.archivoXMLGuardado
                ) {

                    item.dataset.xmlValido = "1";

                    inputTotalXML.value = formatoImporte(
                        convertirCentavos(conceptoGuardado.TOTAL_XML)
                    );

                    infoXML.className =
                        'info-xml-comprobacion text-success';

                    infoXML.textContent =
                        'XML guardado correctamente.';

                } else {

                    item.dataset.xmlValido = "0";

                    inputTotalXML.value = "0.00";

                    infoXML.textContent = "";

                }

            }

            recuperarXMLGuardado();

            mostrarCamposArchivos();

            // =====================================================
            // VISUALIZAR XML
            // =====================================================

            botonVerXML.addEventListener('click', function () {

                if (!idConcepto) {

                    return;

                }

                window.open(

                    '/mostrarxmlcomprobacion/' +
                    encodeURIComponent(idConcepto),

                    '_blank',

                    'noopener,noreferrer'

                );

            });

            // =====================================================
            // VISUALIZAR PDF
            // =====================================================

            botonVerPDF.addEventListener('click', function () {

                if (!idConcepto) {

                    return;

                }

                window.open(

                    '/mostrarpdfcomprobacion/' +
                    encodeURIComponent(idConcepto),

                    '_blank',

                    'noopener,noreferrer'

                );

            });

            // =====================================================
            // CAMBIAR SI TIENE XML
            // =====================================================

            selectTieneXML.addEventListener('change', function () {

                item.dataset.lecturaXML = String(
                    Number(item.dataset.lecturaXML || 0) + 1
                );

                inputXML.value = "";

                item.dataset.xmlValido = "0";

                item.dataset.uuid = "";

                inputTotalXML.value = "0.00";

                infoXML.textContent = "";

                if (this.value === "1") {

                    recuperarXMLGuardado();

                } else {

                    item.dataset.archivoXMLGuardado = "";

                }

                if (this.value === "") {

                    inputPDF.value = "";

                    item.dataset.archivoPDFGuardado =
                        conceptoGuardado.ARCHIVO_PDF || "";

                }

                mostrarCamposArchivos();

                actualizarComprobacion();

            });

            // =====================================================
            // REEMPLAZAR ARCHIVO XML
            // =====================================================

            inputXML.addEventListener('change', async function () {

                const archivo = this.files[0];

                if (!archivo) {

                    item.dataset.lecturaXML = String(
                        Number(item.dataset.lecturaXML || 0) + 1
                    );

                    item.dataset.uuid = "";

                    recuperarXMLGuardado();

                    mostrarCamposArchivos();

                    actualizarComprobacion();

                    return;

                }

                item.dataset.archivoXMLGuardado = "";

                mostrarCamposArchivos();

                await leerXMLFactura(item, archivo);

            });

            // =====================================================
            // REEMPLAZAR ARCHIVO PDF
            // =====================================================

            inputPDF.addEventListener('change', function () {

                const archivo = this.files[0];

                if (!archivo) {

                    item.dataset.archivoPDFGuardado =
                        conceptoGuardado.ARCHIVO_PDF || "";

                    mostrarCamposArchivos();

                    actualizarComprobacion();

                    return;

                }

                if (!archivo.name.toLowerCase().endsWith('.pdf')) {

                    this.value = "";

                    item.dataset.archivoPDFGuardado =
                        conceptoGuardado.ARCHIVO_PDF || "";

                    mostrarCamposArchivos();

                    Swal.fire({

                        icon: 'warning',

                        title: 'Archivo incorrecto',

                        text: 'Debe seleccionar un archivo PDF.',

                        confirmButtonText: 'Aceptar'

                    });

                    actualizarComprobacion();

                    return;

                }

                item.dataset.archivoPDFGuardado = "";

                mostrarCamposArchivos();

                actualizarComprobacion();

            });

            // =====================================================
            // EVENTOS DE LOS CAMPOS
            // =====================================================

            selectConcepto.addEventListener('change', function () {

                actualizarComprobacion();

            });

            inputPersonas.addEventListener('input', function () {

                actualizarComprobacion();

            });

            inputGasto.addEventListener('input', function () {

                actualizarComprobacion();

            });

            inputJustificacion.addEventListener('input', function () {

                actualizarComprobacion();

            });

            // =====================================================
            // ELIMINAR CONCEPTO
            // =====================================================

            item.querySelector('.eliminar-comprobacion')
                .addEventListener('click', function () {

                    $(inputFecha).datepicker('destroy');

                    contenedor.removeChild(item);

                    actualizarNumerosComprobacion();

                    actualizarComprobacion();

                });

        }

    });

    actualizarNumerosComprobacion();

    actualizarComprobacion();

    // =====================================================
    // FUNCIONES INTERNAS
    // =====================================================

    function obtenerItems() {

        return Array.from(
            contenedor.querySelectorAll('.comprobacion-item')
        );

    }

    // =====================================================
    // CONVERTIR A CENTAVOS SIN REDONDEAR
    // =====================================================

    function convertirCentavos(valor) {

        const texto = String(valor ?? "0").trim();

        if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(texto)) {

            return 0;

        }

        const partes = texto.split(".");

        const enteros = Number(partes[0]) || 0;

        const decimales = Number(

            (partes[1] || "").padEnd(2, "0").slice(0, 2)

        );

        return (enteros * 100) + decimales;

    }

    // =====================================================
    // FORMATO DE IMPORTES
    // =====================================================

    function formatoImporte(centavos) {

        const enteros = Math.trunc(centavos / 100);

        const decimales = String(
            centavos % 100
        ).padStart(2, "0");

        return `${enteros}.${decimales}`;

    }

    // =====================================================
    // ACTUALIZAR CONSECUTIVOS
    // =====================================================

    function actualizarNumerosComprobacion() {

        const items = obtenerItems();

        items.forEach(function (item, index) {

            item.querySelector('.numero-comprobacion').value =
                index + 1;

        });

        contadorComprobaciones = items.length + 1;

    }

    // =====================================================
    // VALIDAR FORMATO DE FECHA
    // =====================================================

    function esFechaValida(fecha) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) {

            return false;

        }

        const fechaObjeto = new Date(fecha + 'T00:00:00Z');

        return !isNaN(fechaObjeto.getTime()) &&
            fechaObjeto.toISOString().substring(0, 10) === fecha;

    }

    // =====================================================
    // VALIDAR FECHAS DE LOS CONCEPTOS
    // =====================================================

    function validarFechasComprobacion() {

        if (tipoComprobacion === "2") {

            return true;

        }

        let fechasValidas = true;

        obtenerItems().forEach(function (item) {

            const inputFecha = item.querySelector('.fecha-comprobacion');

            const alerta = item.querySelector('.alerta-fecha-comprobacion');

            const fecha = inputFecha.value.trim();

            inputFecha.classList.remove('is-invalid');

            inputFecha.setCustomValidity("");

            alerta.style.display = "none";

            alerta.textContent = "";

            item.dataset.fechaInvalida = "0";

            let mensaje = "";

            if (!esFechaValida(fecha)) {

                mensaje = 'Debe ingresar una fecha válida.';

            } else if (
                fecha < fechaInicio ||
                fecha > fechaFin
            ) {

                mensaje = `La fecha debe estar comprendida entre ${fechaInicio} y ${fechaFin}.`;

            }

            if (mensaje !== "") {

                fechasValidas = false;

                item.dataset.fechaInvalida = "1";

                inputFecha.classList.add('is-invalid');

                inputFecha.setCustomValidity(mensaje);

                alerta.textContent = mensaje;

                alerta.style.display = "block";

            }

        });

        return fechasValidas;

    }

    // =====================================================
    // OBTENER TARIFA DEL CONCEPTO
    // =====================================================

    function obtenerTarifaConcepto(concepto) {

        if (!concepto) {

            return null;

        }

        let tarifa = null;

        switch (String(concepto.CUAL_APLICA)) {

            case "1":

                tarifa = concepto.TARIFA_DIARIA_NACIONAL;

                break;

            case "2":

                tarifa = concepto.TARIFA_DIARIA_INTERNACIONAL;

                break;

            case "3":

                tarifa = concepto.TARIFA_DIARIA_DESAYUNO;

                break;

        }

        if (
            tarifa === null ||
            tarifa === undefined ||
            String(tarifa).trim() === ""
        ) {

            return null;

        }

        return convertirCentavos(tarifa);

    }

    // =====================================================
    // VALIDAR NUMERO DE PERSONAS
    // =====================================================

    function validarNumeroPersonas(item) {

        const personas = Number(
            item.querySelector('.personas-comprobacion').value
        );

        const divJustificacion = item.querySelector(
            '.div-justificacion-comprobacion'
        );

        const inputJustificacion = item.querySelector(
            '.justificacion-comprobacion'
        );

        if (personas > 1) {

            divJustificacion.style.display = "block";

            inputJustificacion.disabled = false;

            inputJustificacion.required = true;

        } else {

            divJustificacion.style.display = "none";

            inputJustificacion.disabled = true;

            inputJustificacion.required = false;

            inputJustificacion.value = "";

        }

    }

    // =====================================================
    // CALCULAR TOTAL POR CONCEPTO NACIONAL
    // =====================================================

    function calcularTotalItem(item) {

        const personas = Math.max(

            0,

            Math.trunc(

                Number(
                    item.querySelector('.personas-comprobacion').value
                ) || 0

            )

        );

        const gasto = convertirCentavos(

            item.querySelector('.gasto-comprobacion').value

        );

        const total = personas * gasto;

        item.querySelector('.total-comprobacion').value =
            formatoImporte(total);

        validarNumeroPersonas(item);

    }

    // =====================================================
    // CALCULAR TOTAL POR CONCEPTO EXTRANJERO
    // =====================================================

    function calcularTotalItemExtranjero(item) {

        const inputTasa = item.querySelector(
            '.tasa-cambio-item-comprobacion'
        );

        const inputTotal = item.querySelector(
            '.total-comprobacion'
        );

        const inputTotalUSD = item.querySelector(
            '.total-usd-comprobacion'
        );

        const tasaCambio = Number(inputTasa.value);

        const total = convertirCentavos(inputTotal.value);

        let totalUSD = 0;

        if (Number.isFinite(tasaCambio) && tasaCambio > 0) {

            totalUSD = Math.round(total / tasaCambio);

        }

        inputTotalUSD.value = formatoImporte(totalUSD);

    }

    // =====================================================
    // VALIDAR TARIFAS DIARIAS ACUMULADAS
    // =====================================================

    function validarTarifasDiarias() {

        if (tipoComprobacion === "2") {

            return true;

        }

        const grupos = new Map();

        let tarifasValidas = true;

        obtenerItems().forEach(function (item) {

            const fecha = item.querySelector(
                '.fecha-comprobacion'
            ).value;

            const conceptoID = item.querySelector(
                '.select-concepto-comprobacion'
            ).value;

            const personas = Number(
                item.querySelector('.personas-comprobacion').value
            );

            const inputGasto = item.querySelector(
                '.gasto-comprobacion'
            );

            const inputTotal = item.querySelector(
                '.total-comprobacion'
            );

            const alerta = item.querySelector(
                '.alerta-tarifa-comprobacion'
            );

            const info = item.querySelector(
                '.info-tarifa-comprobacion'
            );

            item.dataset.excedido = "0";

            item.style.backgroundColor = "";

            item.style.borderColor = "";

            inputGasto.classList.remove('is-invalid');

            inputTotal.classList.remove('is-invalid');

            alerta.style.display = "none";

            alerta.textContent = "";

            info.textContent = "";

            info.className =
                'info-tarifa-comprobacion text-muted';

            if (
                !conceptoID ||
                !Number.isInteger(personas) ||
                personas < 1 ||
                item.dataset.fechaInvalida === "1"
            ) {

                return;

            }

            const concepto = viatico.find(function (registro) {

                return String(registro.ID_CATALOGO_VIATICO) ===
                    String(conceptoID);

            });

            const tarifa = obtenerTarifaConcepto(concepto);

            // DOS O MAS PERSONAS NO APLICAN A LA TARIFA DIARIA

            if (personas > 1) {

                info.textContent =
                    'Aplica justificación por número de personas.';

                info.className =
                    'info-tarifa-comprobacion text-success';

                return;

            }

            // CONCEPTO SIN TARIFA DEFINIDA

            if (tarifa === null) {

                info.textContent = 'Sin tarifa diaria definida.';

                return;

            }

            info.textContent =
                `Tarifa diaria: $${formatoImporte(tarifa)}`;

            const claveGrupo = `${fecha}|${conceptoID}`;

            if (!grupos.has(claveGrupo)) {

                grupos.set(claveGrupo, {

                    tarifa: tarifa,

                    total: 0,

                    items: []

                });

            }

            const grupo = grupos.get(claveGrupo);

            grupo.total += convertirCentavos(inputTotal.value);

            grupo.items.push(item);

        });

        grupos.forEach(function (grupo) {

            if (grupo.total > grupo.tarifa) {

                tarifasValidas = false;

                grupo.items.forEach(function (item) {

                    item.dataset.excedido = "1";

                    item.style.backgroundColor = "#fff1f1";

                    item.style.borderColor = "#dc3545";

                    item.querySelector('.gasto-comprobacion')
                        .classList.add('is-invalid');

                    item.querySelector('.total-comprobacion')
                        .classList.add('is-invalid');

                    const alerta = item.querySelector(
                        '.alerta-tarifa-comprobacion'
                    );

                    alerta.textContent =

                        `El total acumulado de $${formatoImporte(grupo.total)} ` +

                        `excede la tarifa diaria de $${formatoImporte(grupo.tarifa)}.`;

                    alerta.style.display = "block";

                });

            }

        });

        return tarifasValidas;

    }

    // =====================================================
    // LEER Y VALIDAR UN NUEVO XML
    // =====================================================

    async function leerXMLFactura(item, archivo) {

        const inputTotalXML = item.querySelector(
            '.total-xml-comprobacion'
        );

        const infoXML = item.querySelector(
            '.info-xml-comprobacion'
        );

        const lectura = String(
            Number(item.dataset.lecturaXML || 0) + 1
        );

        item.dataset.lecturaXML = lectura;

        item.dataset.xmlValido = "0";

        item.dataset.uuid = "";

        inputTotalXML.value = "0.00";

        infoXML.textContent = "";

        actualizarComprobacion();

        try {

            if (!archivo.name.toLowerCase().endsWith('.xml')) {

                throw new Error(
                    'Debe seleccionar un archivo XML.'
                );

            }

            const contenido = await archivo.text();

            if (
                !item.isConnected ||
                item.dataset.lecturaXML !== lectura ||
                item.querySelector('.tiene-xml-comprobacion').value !== "1"
            ) {

                return;

            }

            const parser = new DOMParser();

            const xml = parser.parseFromString(

                contenido,

                'application/xml'

            );

            if (xml.getElementsByTagName('parsererror').length > 0) {

                throw new Error(
                    'El archivo XML no tiene una estructura válida.'
                );

            }

            const comprobante = xml.documentElement;

            if (
                comprobante.localName !== 'Comprobante' ||
                ![
                    'http://www.sat.gob.mx/cfd/3',
                    'http://www.sat.gob.mx/cfd/4'
                ].includes(comprobante.namespaceURI)
            ) {

                throw new Error(
                    'El archivo no corresponde a un CFDI válido.'
                );

            }

            const total = comprobante.getAttribute('Total');

            const monedaFactura = comprobante.getAttribute('Moneda');

            if (
                total === null ||
                !/^\d+(?:\.\d+)?$/.test(total)
            ) {

                throw new Error(
                    'El XML no contiene un total válido.'
                );

            }

            if (monedaFactura !== "MXN") {

                throw new Error(
                    'Solamente se permiten facturas en moneda MXN.'
                );

            }

            const timbre = xml.getElementsByTagNameNS(

                '*',

                'TimbreFiscalDigital'

            )[0];

            const uuid = timbre

                ? String(

                    timbre.getAttribute('UUID') || ""

                ).toUpperCase()

                : "";

            const duplicado = uuid && obtenerItems().some(function (otro) {

                return otro !== item &&

                    otro.dataset.xmlValido === "1" &&

                    String(otro.dataset.uuid || "").toUpperCase() === uuid;

            });

            if (duplicado) {

                throw new Error(
                    'Este XML ya se encuentra registrado en otro concepto.'
                );

            }

            item.dataset.uuid = uuid;

            item.dataset.xmlValido = "1";

            inputTotalXML.value = formatoImporte(
                convertirCentavos(total)
            );

            infoXML.className =
                'info-xml-comprobacion text-success';

            infoXML.textContent =
                'Nuevo XML cargado correctamente.';

        } catch (error) {

            if (
                !item.isConnected ||
                item.dataset.lecturaXML !== lectura
            ) {

                return;

            }

            item.dataset.xmlValido = "0";

            item.dataset.uuid = "";

            inputTotalXML.value = "0.00";

            infoXML.className =
                'info-xml-comprobacion text-danger';

            infoXML.textContent = error.message;

            Swal.fire({

                icon: 'warning',

                title: 'XML incorrecto',

                text: error.message

            });

        }

        actualizarComprobacion();

    }

    // =====================================================
    // CALCULAR TOTALES GENERALES NACIONALES
    // =====================================================

    function calcularTotalesGenerales() {

        let totalComprobado = 0;

        let totalFacturasXML = 0;

        obtenerItems().forEach(function (item) {

            totalComprobado += convertirCentavos(

                item.querySelector('.total-comprobacion').value

            );

            totalFacturasXML += convertirCentavos(

                item.querySelector('.total-xml-comprobacion').value

            );

        });

        inputTotalGeneral.value =
            formatoImporte(totalComprobado);

        inputTotalXMLGeneral.value =
            formatoImporte(totalFacturasXML);

        inputTotalUSDGeneral.value = "0.00";

    }

    // =====================================================
    // CALCULAR TOTAL GENERAL EXTRANJERO
    // =====================================================

    function calcularTotalGeneralExtranjero() {

        let totalUSD = 0;

        obtenerItems().forEach(function (item) {

            totalUSD += convertirCentavos(

                item.querySelector('.total-usd-comprobacion').value

            );

        });

        inputTotalUSDGeneral.value =
            formatoImporte(totalUSD);

        inputTotalGeneral.value = "0.00";

        inputTotalXMLGeneral.value = "0.00";

    }

    // =====================================================
    // ACTUALIZAR TODA LA COMPROBACION
    // =====================================================

    function actualizarComprobacion() {

        if (tipoComprobacion === "2") {

            obtenerItems().forEach(function (item) {

                calcularTotalItemExtranjero(item);

            });

            calcularTotalGeneralExtranjero();

        } else {

            obtenerItems().forEach(function (item) {

                calcularTotalItem(item);

            });

            validarFechasComprobacion();

            validarTarifasDiarias();

            calcularTotalesGenerales();

        }

        botonGuardar.disabled = obtenerItems().length === 0;

        finalizarcompro.disabled = obtenerItems().length === 0;

    }

    // =====================================================
    // ENFOCAR CONCEPTO INCORRECTO
    // =====================================================

    function enfocarItem(item, selector) {

        if (!item) {

            return;

        }

        item.scrollIntoView({

            behavior: 'smooth',

            block: 'center'

        });

        const elemento = item.querySelector(selector);

        if (elemento) {

            elemento.focus({

                preventScroll: true

            });

        }

    }

    // =====================================================
    // VALIDAR TODOS LOS CONCEPTOS AL GUARDAR
    // =====================================================

    function validarConceptosEdicion() {

        const items = obtenerItems();

        if (items.length === 0) {

            Swal.fire({

                icon: 'warning',

                title: 'Sin conceptos',

                text: 'Debe agregar al menos un concepto.'

            });

            return false;

        }

        actualizarComprobacion();

        // =====================================================
        // VALIDACIONES COMPROBACION EXTRANJERA
        // =====================================================

        if (tipoComprobacion === "2") {

            const tasaIncorrecta = items.find(function (item) {

                const tasa = Number(

                    item.querySelector(
                        '.tasa-cambio-item-comprobacion'
                    ).value

                );

                return !Number.isFinite(tasa) || tasa <= 0;

            });

            if (tasaIncorrecta) {

                Swal.fire({

                    icon: 'warning',

                    title: 'Tasa de cambio incorrecta',

                    text: 'Debe ingresar una tasa de cambio mayor a cero.'

                }).then(function () {

                    enfocarItem(
                        tasaIncorrecta,
                        '.tasa-cambio-item-comprobacion'
                    );

                });

                return false;

            }

            const conceptoIncorrecto = items.find(function (item) {

                return !item.querySelector(
                    '.select-concepto-comprobacion'
                ).value;

            });

            if (conceptoIncorrecto) {

                Swal.fire({

                    icon: 'warning',

                    title: 'Concepto requerido',

                    text: 'Debe seleccionar un concepto.'

                }).then(function () {

                    enfocarItem(
                        conceptoIncorrecto,
                        '.select-concepto-comprobacion'
                    );

                });

                return false;

            }

            const totalIncorrecto = items.find(function (item) {

                const valor = item.querySelector(
                    '.total-comprobacion'
                ).value;

                const total = Number(valor);

                return valor.trim() === "" ||
                    !Number.isFinite(total) ||
                    total < 0;

            });

            if (totalIncorrecto) {

                Swal.fire({

                    icon: 'warning',

                    title: 'Total incorrecto',

                    text: 'Debe ingresar un importe válido.'

                }).then(function () {

                    enfocarItem(
                        totalIncorrecto,
                        '.total-comprobacion'
                    );

                });

                return false;

            }

            const monedaPendiente = items.find(function (item) {

                return !item.querySelector(
                    '.moneda-comprobacion'
                ).value;

            });

            if (monedaPendiente) {

                Swal.fire({

                    icon: 'warning',

                    title: 'Moneda requerida',

                    text: 'Debe seleccionar la moneda correspondiente.'

                }).then(function () {

                    enfocarItem(
                        monedaPendiente,
                        '.moneda-comprobacion'
                    );

                });

                return false;

            }

        } else {

            // =====================================================
            // VALIDACIONES COMPROBACION NACIONAL
            // =====================================================

            if (!validarFechasComprobacion()) {

                const itemIncorrecto = items.find(function (item) {

                    return item.dataset.fechaInvalida === "1";

                });

                Swal.fire({

                    icon: 'warning',

                    title: 'Fechas incorrectas',

                    text: 'Existen conceptos fuera del rango de fechas.'

                }).then(function () {

                    if (itemIncorrecto) {

                        enfocarItem(
                            itemIncorrecto,
                            '.fecha-comprobacion'
                        );

                    }

                });

                return false;

            }

            // VALIDAR NUMERO DE PERSONAS

            const personasInvalidas = items.find(function (item) {

                const personas = Number(

                    item.querySelector(
                        '.personas-comprobacion'
                    ).value

                );

                return !Number.isInteger(personas) || personas < 1;

            });

            if (personasInvalidas) {

                Swal.fire({

                    icon: 'warning',

                    title: 'Número de personas incorrecto',

                    text: 'Debe ingresar un número entero mayor o igual a uno.'

                }).then(function () {

                    enfocarItem(
                        personasInvalidas,
                        '.personas-comprobacion'
                    );

                });

                return false;

            }

            // VALIDAR TARIFAS DIARIAS

            if (!validarTarifasDiarias()) {

                const excedidos = items.filter(function (item) {

                    return item.dataset.excedido === "1";

                });

                const numeros = excedidos.map(function (item) {

                    return item.querySelector(
                        '.numero-comprobacion'
                    ).value;

                });

                Swal.fire({

                    icon: 'warning',

                    title: 'Tarifa diaria excedida',

                    text: 'Los conceptos ' + numeros.join(', ') +
                        ' exceden la tarifa diaria permitida.'

                }).then(function () {

                    if (excedidos.length > 0) {

                        enfocarItem(
                            excedidos[0],
                            '.gasto-comprobacion'
                        );

                    }

                });

                return false;

            }

            // VALIDAR JUSTIFICACION

            const sinJustificacion = items.find(function (item) {

                const personas = Number(

                    item.querySelector(
                        '.personas-comprobacion'
                    ).value

                );

                const justificacion = item.querySelector(
                    '.justificacion-comprobacion'
                ).value.trim();

                return personas > 1 && !justificacion;

            });

            if (sinJustificacion) {

                Swal.fire({

                    icon: 'warning',

                    title: 'Justificación requerida',

                    text: 'Debe justificar los conceptos con dos o más personas.'

                }).then(function () {

                    enfocarItem(
                        sinJustificacion,
                        '.justificacion-comprobacion'
                    );

                });

                return false;

            }

            // VALIDAR ARCHIVO XML

            const xmlPendiente = items.find(function (item) {

                const tieneXML = item.querySelector(
                    '.tiene-xml-comprobacion'
                ).value;

                const inputXML = item.querySelector(
                    '.archivo-xml-comprobacion'
                );

                if (tieneXML !== "1") {

                    return false;

                }

                if (inputXML.files.length > 0) {

                    return item.dataset.xmlValido !== "1";

                }

                if (item.dataset.archivoXMLGuardado) {

                    return false;

                }

                return true;

            });

            if (xmlPendiente) {

                Swal.fire({

                    icon: 'warning',

                    title: 'XML pendiente',

                    text: 'Debe cargar un archivo XML válido.'

                }).then(function () {

                    enfocarItem(
                        xmlPendiente,
                        '.archivo-xml-comprobacion'
                    );

                });

                return false;

            }

        }

        // =====================================================
        // VALIDAR PDF
        // APLICA PARA LOS DOS TIPOS DE COMPROBACION
        // =====================================================

        const pdfPendiente = items.find(function (item) {

            const inputPDF = item.querySelector(
                '.archivo-pdf-comprobacion'
            );

            const tienePDFGuardado = Boolean(
                item.dataset.archivoPDFGuardado
            );

            const tienePDFNuevo = inputPDF.files.length > 0;

            return !tienePDFGuardado && !tienePDFNuevo;

        });

        if (pdfPendiente) {

            Swal.fire({

                icon: 'warning',

                title: 'PDF pendiente',

                text: 'Debe cargar el archivo PDF correspondiente.'

            }).then(function () {

                enfocarItem(
                    pdfPendiente,
                    '.archivo-pdf-comprobacion'
                );

            });

            return false;

        }

        if (!formulario.reportValidity()) {

            return false;

        }

        return true;

    }

    return validarConceptosEdicion;

}