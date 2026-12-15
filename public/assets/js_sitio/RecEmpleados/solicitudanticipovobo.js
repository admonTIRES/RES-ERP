//VARIABLES
ID_FORMULARIO_RECURSOS_EMPLEADOS = 0




const ModalREC = document.getElementById('miModal_RECURSOSEMPLEADOS');
ModalREC.addEventListener('hidden.bs.modal', event => {

    ID_FORMULARIO_RECURSOS_EMPLEADOS = 0;
    document.getElementById('formularioRECURSOSEMPLEADO').reset();

    $('#MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV').hide();

    document.querySelector('.conceptodiv').innerHTML = '';
    contadorConceptos = 1;

    document.getElementById("guardaRECEMPLEADOS").disabled = false;
    document.getElementById('FIRMO_VOBO_ANTICIPO').value = "0"; 

    

});









var Tablasolicitudanticipovobo = $("#Tablasolicitudanticipovobo").DataTable({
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
        url: '/Tablasolicitudanticipovobo',
        beforeSend: function () {
            mostrarCarga();
        },
        complete: function () {
            Tablasolicitudanticipovobo.columns.adjust().draw();
            ocultarCarga();
        },
        error: function (jqXHR, textStatus, errorThrown) {
            alertErrorAJAX(jqXHR, textStatus, errorThrown);
        },
        dataSrc: 'data'
    },
    order: [[0, 'asc']], 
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
    { targets: 4, title: 'Vo. Bo ', className: 'all text-center' },
    { targets: 5, title: 'Estatus', className: 'all text-center' }, 
    { targets: 6, title: 'Editar', className: 'all text-center' },
    { targets: 7, title: 'Visualizar', className: 'all text-center' },

]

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
            await ajaxAwaitFormData(requestData,'solicituanticipoSave', 'formularioRECURSOSEMPLEADO', 'guardaRECEMPLEADOS', { callbackAfter: true, callbackBefore: true }, () => {

        
               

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
                    Tablasolicitudanticipovobo.ajax.reload()

        
            })
            
            
            
        }, 1)
        
    } else {
            alertMensajeConfirm({
            title: "¿Desea editar la información de este formulario?",
            text: "Al guardarla, se podra usar",
            icon: "question",
        },async function () { 

            await loaderbtn('guardaRECEMPLEADOS')
            await ajaxAwaitFormData(requestData,'solicituanticipoSave', 'formularioRECURSOSEMPLEADO', 'guardaRECEMPLEADOS', { callbackAfter: true, callbackBefore: true }, () => {
        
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
                    Tablasolicitudanticipovobo.ajax.reload()


                }, 300);  
            })
        }, 1)
    }

} else {
    alertToast('Por favor, complete todos los campos del formulario.', 'error', 2000)

}
    
});








$(document).ready(function() {
    $('#Tablasolicitudanticipovobo tbody').on('click', 'td>button.VISUALIZAR', function () {


    var tr = $(this).closest('tr');
    var row = Tablasolicitudanticipovobo.row(tr);
    
    hacerSoloLectura(row.data(), '#miModal_RECURSOSEMPLEADOS');

    ID_FORMULARIO_RECURSOS_EMPLEADOS = row.data().ID_FORMULARIO_RECURSOS_EMPLEADOS;
        

    cargarConceptosDesdeJSON(row.data().CONCEPTOS_JSON);

    editarDatoTabla(row.data(), 'formularioRECURSOSEMPLEADO', 'miModal_RECURSOSEMPLEADOS', 1);
    

     
    if (row.data().TIPO_SOLICITUD === "1") {
        $('#PERMISO_AUSENCIA').show();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
    } else if (row.data().TIPO_SOLICITUD === "2") {
        $('#SALIDA_ALMACEN').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
    } else if (row.data().TIPO_SOLICITUD === "3") {
        $('#SOLICITUD_VACACIONES').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_ANTICIPO').hide();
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

        
        
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    const fechaHoy = `${yyyy}-${mm}-${dd}`;

    $("#FECHA_VO_BO_ANTICIPO").val(fechaHoy);

    });

    $('#miModal_RECURSOSEMPLEADOS').on('hidden.bs.modal', function () {
        resetFormulario('#miModal_RECURSOSEMPLEADOS');
    });
});

$('#Tablasolicitudanticipovobo tbody').on('click', 'td>button.EDITAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablasolicitudanticipovobo.row(tr);
    ID_FORMULARIO_RECURSOS_EMPLEADOS = row.data().ID_FORMULARIO_RECURSOS_EMPLEADOS;

    cargarConceptosDesdeJSON(row.data().CONCEPTOS_JSON);
    
    editarDatoTabla(row.data(), 'formularioRECURSOSEMPLEADO', 'miModal_RECURSOSEMPLEADOS', 1);
    

    document.getElementById("guardaRECEMPLEADOS").disabled = false;


    if (row.data().TIPO_SOLICITUD === "1") {
        $('#PERMISO_AUSENCIA').show();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
    } else if (row.data().TIPO_SOLICITUD === "2") {
        $('#SALIDA_ALMACEN').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SOLICITUD_VACACIONES').hide();
        $('#SOLICITUD_ANTICIPO').hide();
    } else if (row.data().TIPO_SOLICITUD === "3") {
        $('#SOLICITUD_VACACIONES').show();
        $('#PERMISO_AUSENCIA').hide();
        $('#SALIDA_ALMACEN').hide();
        $('#SOLICITUD_ANTICIPO').hide();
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



    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    const fechaHoy = `${yyyy}-${mm}-${dd}`;

    $("#FECHA_VO_BO_ANTICIPO").val(fechaHoy);

});





function cargarConceptosDesdeJSON(conceptosJson) {

    const contenedorConceptos = document.querySelector('.conceptodiv');
    const btnGuardar = document.getElementById("guardaRECEMPLEADOS");
    const inputTotalGeneral = document.getElementById("TOTAL_CONCEPTO");

    contenedorConceptos.innerHTML = '';
    contadorConceptos = 1;

    try {

        const conceptos = JSON.parse(conceptosJson || "[]");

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

        function tieneTarifaDefinida(valor) {

            return (valor !== null && valor !== undefined && String(valor).trim() !== "" && Number.isFinite(Number(valor)) && Number(valor) >= 0);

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
            const tarifaReadonly = conceptoGuardado && tieneTarifaDefinida(conceptoGuardado.TARIFA_DEFINIDA);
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
                    <input type="number" class="form-control tarifa" name="TARIFA" value="${formatoImporte(convertirCentavos(concepto.TARIFA))}" min="0" step="0.01" ${tarifaReadonly ? "readonly" : ""}
                        required>
                </div>
                <div class="col-2 mt-2">
                    <label class="form-label">Cantidad *</label>
                    <input type="number" class="form-control cantidad" name="CANTIDAD" value="${Number(concepto.CANTIDAD) || 0}" min="1" step="1" required>
                </div>
                <div class="col-2 mt-2">
                    <label class="form-label">Total</label>
                    <input type="number" class="form-control total" name="TOTAL" value="${formatoImporte(convertirCentavos(concepto.TOTAL))}" step="0.01" readonly required>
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

                const conceptoSeleccionado = viatico.find(item => String(item.ID_CATALOGO_VIATICO) === String(this.value));

                inputTarifa.value = "";
                inputTarifa.readOnly = false;

                if (conceptoSeleccionado) {

                    const tarifaDefinida = conceptoSeleccionado.TARIFA_DEFINIDA;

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

                if (contenedorConceptos.querySelectorAll('.concepto-item').length === 0) {

                    btnGuardar.disabled = true;

                }

            });

        });

        actualizarNumerosOrdenConcepto();

        calcularTotalGeneral();

        btnGuardar.disabled = contenedorConceptos.querySelectorAll('.concepto-item').length === 0;

    } catch (e) {

        console.error('Error al cargar CONCEPTOS_JSON:', e);

    }

}




 function actualizarNumerosOrdenConcepto() {
        const materiales = document.querySelectorAll('.concepto-item');
        let nuevoContadorConcepto = 1;
        materiales.forEach(material => {
            material.querySelector('input[name="NUMERO_CONCEPTO"]').value = nuevoContadorConcepto;
            nuevoContadorConcepto++;
        });
        contadorConceptos = nuevoContadorConcepto;
}



document.addEventListener("DOMContentLoaded", function () {
    const selectConcepto = document.getElementById("DAR_BUENO_ANTICIPO");
    const divExplique = document.getElementById("MOTIVO_RECHAZO_VOBO_ANTICIPO_DIV");

    selectConcepto.addEventListener("change", function () {
        if (this.value === "2") {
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
    const btnFirmar = document.getElementById("FIRMAR_SOLICITUD_VOBO");
    const inputFirmo = document.getElementById("FIRMO_VOBO_ANTICIPO");
    const inputFirmadoPor = document.getElementById("VO_BO_ANTICIPO_USUARIO");
    const inputFechaSalida = document.getElementById("FECHA_VO_BO_ANTICIPO");

    btnFirmar.addEventListener("click", function () {
        let usuarioNombre = btnFirmar.getAttribute("data-usuario");
        let fechaSalida = inputFechaSalida.value; // yyyy-mm-dd

        // Validar que exista fecha
        if (!fechaSalida) {
            alert("Debe ingresar la fecha antes de firmar la solicitud.");

            // Marcar el input en rojo
            inputFechaSalida.classList.add("is-invalid");

            // Quitar el rojo automáticamente cuando empiece a escribir
            inputFechaSalida.addEventListener("input", function () {
                if (this.value) {
                    this.classList.remove("is-invalid");
                }
            });

            return; // detener ejecución
        }

        // Obtener hora actual
        let ahora = new Date();
        let horas = ahora.getHours();
        let minutos = String(ahora.getMinutes()).padStart(2, "0");
        let segundos = String(ahora.getSeconds()).padStart(2, "0");

        // Determinar AM o PM
        let ampm = horas >= 12 ? "p.m." : "a.m.";

        // Convertir a formato de 12 horas
        horas = horas % 12;
        horas = horas ? horas : 12; // El 0 se convierte en 12

        let horaCompleta = horas + ":" + minutos + ":" + segundos + " " + ampm;

        // Asignar valores
        inputFirmo.value = "1";
        inputFirmadoPor.value = usuarioNombre + " el " + fechaSalida + " a las " + horaCompleta;
    });
});
