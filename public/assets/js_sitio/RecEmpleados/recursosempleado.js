//VARIABLES
ID_FORMULARIO_RECURSOS_EMPLEADOS = 0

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

    botonMaterial.addEventListener('click', function () {
        agregarMaterial();
    });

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

            case "1":  return conceptoSeleccionado.TARIFA_DIARIA_NACIONAL;
            case "2": return conceptoSeleccionado.TARIFA_DIARIA_INTERNACIONAL;
            case "3": return conceptoSeleccionado.TARIFA_DIARIA_DESAYUNO;
            default: return null;
        }
    }

    function agregarMaterial() {

        const divMaterial = document.createElement('div');

        divMaterial.classList.add('row', 'concepto-item', 'mt-1');

        divMaterial.innerHTML = `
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

            <div class="col-2 mt-2">
                <label class="form-label">Tarifa *</label>
                <input type="number" class="form-control tarifa" name="TARIFA" min="0" step="0.01" required>
            </div>

            <div class="col-2 mt-2">
                <label class="form-label">Cantidad *</label>
                <input type="number" class="form-control cantidad" name="CANTIDAD" min="1" step="1" required>
            </div>

            <div class="col-2 mt-2">
                <label class="form-label">Total</label>
                <input type="number" class="form-control total" name="TOTAL" step="0.01" value="0.00" readonly required>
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
            const cantidad = Math.trunc(Number(inputCantidad.value) || 0);
            const total = tarifa * cantidad;
            inputTotal.value = formatoImporte(total);
            calcularTotalGeneral();
        }

        selectConcepto.addEventListener('change', function () {

            const conceptoSeleccionado = viatico.find(item => String(item.ID_CATALOGO_VIATICO) === String(this.value));

            inputTarifa.value = "";
            inputTarifa.readOnly = false;

            if (conceptoSeleccionado) {

                const tarifaDefinida = obtenerTarifaConcepto(conceptoSeleccionado);

                if (tarifaDefinida !== null && tarifaDefinida !== undefined && String(tarifaDefinida).trim() !== "")
                {

                    if (Number.isFinite(Number(tarifaDefinida)) && Number(tarifaDefinida) >= 0)
                    {

                        inputTarifa.value = formatoImporte(convertirCentavos(tarifaDefinida));
                        inputTarifa.readOnly = true;

                    } else {

                        console.error("La tarifa definida no es numérica:",tarifaDefinida);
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

        calcularTotalGeneral();
    }

    calcularTotalGeneral();

});

function actualizarNumerosOrdenConcepto() {

    const materiales = document.querySelectorAll('.concepto-item');
    let nuevoContadorConcepto = 1;

    materiales.forEach(material => {

        material.querySelector('input[name="NUMERO_CONCEPTO"]').value = nuevoContadorConcepto;
        nuevoContadorConcepto++;
    });

    contadorConceptos = nuevoContadorConcepto;
}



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
                <div class="col-2 mt-2">
                    <label class="form-label">Tarifa *</label>
                    <input type="number" class="form-control tarifa" name="TARIFA" value="${formatoImporte(convertirCentavos(concepto.TARIFA))}" min="0" step="0.01" ${tarifaReadonly ? "readonly" : ""} required>
                </div>
                <div class="col-2 mt-2">
                    <label class="form-label">Cantidad *</label>
                    <input type="number" class="form-control cantidad" name="CANTIDAD" value="${Number(concepto.CANTIDAD) || 0}" 
                        min="1"  step="1" required>
                </div>
                <div class="col-2 mt-2">
                    <label class="form-label">Total</label>
                    <input type="number" class="form-control total"  name="TOTAL"  value="${formatoImporte(convertirCentavos(concepto.TOTAL))}"  step="0.01"  readonly  required>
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


$('#NUEVA_COMPROBACION').on('click', function() {

    $('#formulariocomprobacion')[0].reset(); 
    $('#modalcomprobacion').modal('show');


});











