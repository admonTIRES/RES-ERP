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
    document.getElementById('FIRMO_APROBACION_ANTICIPO').value = "0"; 

    $('#motivo-rechazo-anticipo').hide();
    $('#TASA_DIV').hide();
    $('#DIV_FIRMAR_APROBACION').show();
    $('#SUBIR_DOCUMENTOS_SOLICITUDES').hide();


});









var Tablasolicitudanticipoaprobacion = $("#Tablasolicitudanticipoaprobacion").DataTable({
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
        url: '/Tablasolicitudanticipoaprobacion',
        beforeSend: function () {
            mostrarCarga();
        },
        complete: function () {
            Tablasolicitudanticipoaprobacion.columns.adjust().draw();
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
    { data: 'DESCARGAR_FORMATOS' },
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
    { targets: 6, title: 'Descargar formato', className: 'all text-center' }, 
    { targets: 7, title: 'Editar', className: 'all text-center' },
    { targets: 8, title: 'Visualizar', className: 'all text-center' },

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
                'CHECK_VO': $(this).find("select[name='CHECK_VO']").val(),
                'CHECK_MATERIAL': $(this).find("select[name='CHECK_MATERIAL']").val()
            };
            conceptos.push(concepto);
        });



        const requestData = {
            api: 2,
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
                    Tablasolicitudanticipoaprobacion.ajax.reload()

        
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
                    Tablasolicitudanticipoaprobacion.ajax.reload()


                }, 300);  
            })
        }, 1)
    }

} else {
    alertToast('Por favor, complete todos los campos del formulario.', 'error', 2000)

}
    
});








$(document).ready(function() {
    $('#Tablasolicitudanticipoaprobacion tbody').on('click', 'td>button.VISUALIZAR', function () {


    var tr = $(this).closest('tr');
    var row = Tablasolicitudanticipoaprobacion.row(tr);
    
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

    if (row.data().SOLICITUD_TIPO === "1") {
        $('#TASA_DIV').hide();
    } else {
        $('#TASA_DIV').show();
    }
        
        
     if (row.data().FIRMO_APROBACION_ANTICIPO === "1") {
            $('#DIV_FIRMAR_APROBACION').hide();
    } else  {
        $('#DIV_FIRMAR_APROBACION').show();

        const hoy = new Date();
        const yyyy = hoy.getFullYear();
        const mm = String(hoy.getMonth() + 1).padStart(2, '0');
        const dd = String(hoy.getDate()).padStart(2, '0');
        const fechaHoy = `${yyyy}-${mm}-${dd}`;

        $("#FECHA_APROBACION_ANTICIPO").val(fechaHoy);
    } 




    });

    $('#miModal_RECURSOSEMPLEADOS').on('hidden.bs.modal', function () {
        resetFormulario('#miModal_RECURSOSEMPLEADOS');
    });
});

$('#Tablasolicitudanticipoaprobacion tbody').on('click', 'td>button.EDITAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablasolicitudanticipoaprobacion.row(tr);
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

    if (row.data().SOLICITUD_TIPO === "1") {
        $('#TASA_DIV').hide();
    } else {
        $('#TASA_DIV').show();
    }
        

       
      
     if (row.data().FIRMO_APROBACION_ANTICIPO === "1") {
            $('#DIV_FIRMAR_APROBACION').hide();
    } else  {
        $('#DIV_FIRMAR_APROBACION').show();

        const hoy = new Date();
        const yyyy = hoy.getFullYear();
        const mm = String(hoy.getMonth() + 1).padStart(2, '0');
        const dd = String(hoy.getDate()).padStart(2, '0');
        const fechaHoy = `${yyyy}-${mm}-${dd}`;

        $("#FECHA_APROBACION_ANTICIPO").val(fechaHoy);
    } 



});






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

        // =====================================================
        // SELECT GENERAL DE APROBACION
        // =====================================================

        const filtrosDiv = document.createElement('div');

        filtrosDiv.classList.add(
            'row',
            'mb-3',
            'justify-content-center'
        );

        filtrosDiv.innerHTML = `
            <div class="col-3 text-center">
                <label class="form-label fw-bold">Aprobación</label>
                <select class="form-select" id="filtroAprobacionConceptos">
                    <option value=""></option>
                    <option value="SI">Sí</option>
                    <option value="NO">No</option>
                </select>
            </div>
        `;

        contenedorConceptos.appendChild(filtrosDiv);

        const filtroAprobacion = filtrosDiv.querySelector(
            '#filtroAprobacionConceptos'
        );

        // APLICAR APROBACION A TODOS LOS CONCEPTOS

       filtroAprobacion.addEventListener('change', function () {

            const valorSeleccionado = this.value;

            contenedorConceptos.querySelectorAll('.concepto-item').forEach(item => {

                const selectAprobado = item.querySelector(
                    'select[name="CHECK_MATERIAL"]'
                );

                if (selectAprobado) {

                    selectAprobado.value = valorSeleccionado;
                }

                actualizarColorConcepto(item);

            });

            calcularTotalGeneral();

        });

        // =====================================================
        // FUNCIONES DE CALCULO
        // =====================================================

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

            const decimales = String(
                centavos % 100
            ).padStart(2, "0");

            return `${enteros}.${decimales}`;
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

        function tieneTarifaDefinida(valor) {

            return (
                valor !== null &&
                valor !== undefined &&
                String(valor).trim() !== "" &&
                Number.isFinite(Number(valor)) &&
                Number(valor) >= 0
            );
        }

    

        function obtenerEstadoConcepto(item) {

            const selectAprobado = item.querySelector('select[name="CHECK_MATERIAL"]');
            const selectVoBo = item.querySelector('select[name="CHECK_VO"]');
            const aprobado = selectAprobado ? selectAprobado.value: '';
            const voBo = selectVoBo ? selectVoBo.value : '';


            if (aprobado === 'SI') {

                return 'SI';

            }

            if (aprobado === 'NO') {

                return 'NO';

            }
            return voBo;
        }


        function actualizarColorConcepto(item) {

            const estado = obtenerEstadoConcepto(item);

            item.classList.remove(
                'bg-verde-suave',
                'bg-rojo-suave'
            );

            if (estado === 'SI') {

                item.classList.add('bg-verde-suave');

            } else if (estado === 'NO') {

                item.classList.add('bg-rojo-suave');

            }
        }



        function calcularTotalGeneral() {

            let totalGeneral = 0;

            contenedorConceptos.querySelectorAll('.concepto-item').forEach(item => {

                const inputTotal = item.querySelector('.total');

                const estado = obtenerEstadoConcepto(item);

                // NO SUMAR CONCEPTOS RECHAZADOS

                if (estado === 'NO') {

                    return;
                }

                // SUMAR CONCEPTOS APROBADOS O PENDIENTES

                if (inputTotal) {

                    totalGeneral += convertirCentavos(inputTotal.value);
                }

            });

            // ACTUALIZAR TOTAL GENERAL

            inputTotalGeneral.value = formatoImporte(totalGeneral);

            // ACTUALIZAR TOTAL DE CONVERSION EN PESOS

            calcularTotalConversion();
        }

        // =====================================================
        // CARGAR CONCEPTOS GUARDADOS
        // =====================================================

        conceptos.forEach(concepto => {

            const conceptoGuardado = viatico.find(item =>
                String(item.ID_CATALOGO_VIATICO) === String(concepto.CONCEPTO)
            );

            const tarifaCatalogo = obtenerTarifaConcepto(conceptoGuardado);

            const tarifaReadonly = tieneTarifaDefinida(tarifaCatalogo);

            const divMaterial = document.createElement('div');

            divMaterial.classList.add(
                'row',
                'concepto-item',
                'mt-2',
                'p-3',
                'rounded',
                'color-vo'
            );

            divMaterial.innerHTML = `

                <div class="col-1 mt-2">
                    <label class="form-label">Aprobado</label>

                    <select class="form-select check-aprobado-select" name="CHECK_MATERIAL" required>

                        <option value=""></option>

                        <option value="SI" ${concepto.CHECK_MATERIAL === 'SI' ? 'selected' : ''}>
                            Sí
                        </option>

                        <option value="NO" ${concepto.CHECK_MATERIAL === 'NO' ? 'selected' : ''}>
                            No
                        </option>

                    </select>
                </div>

                <div class="col-1 mt-2">
                    <label class="form-label">N°</label>

                    <input type="text"
                        class="form-control"
                        name="NUMERO_CONCEPTO"
                        value="${contadorConceptos}"
                        readonly>
                </div>

                <div class="col-4 mt-2">
                    <label class="form-label">Concepto *</label>

                    <select class="form-control select-concepto"
                        name="CONCEPTO"
                        required>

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

                    <input type="number"
                        class="form-control tarifa"
                        name="TARIFA"
                        value="${formatoImporte(convertirCentavos(concepto.TARIFA))}"
                        min="0"
                        step="0.01"
                        ${tarifaReadonly ? "readonly" : ""}
                        required>
                </div>

                <div class="col-1 mt-2">
                    <label class="form-label">Cantidad</label>

                    <input type="number"
                        class="form-control cantidad"
                        name="CANTIDAD"
                        value="${Number(concepto.CANTIDAD) || 0}"
                        min="1"
                        step="1"
                        readonly
                        required>
                </div>

                <div class="col-2 mt-2">
                    <label class="form-label">Total</label>

                    <input type="number"
                        class="form-control total"
                        name="TOTAL"
                        value="${formatoImporte(convertirCentavos(concepto.TOTAL))}"
                        step="0.01"
                        readonly
                        required>
                </div>

                <div class="col-1 mt-2">
                    <label class="form-label">Vo. Bo.</label>

                    <select class="form-select check-vo-select"
                        name="CHECK_VO"
                        disabled>

                        <option value=""></option>

                        <option value="SI" ${concepto.CHECK_VO === 'SI' ? 'selected' : ''}>
                            Sí
                        </option>

                        <option value="NO" ${concepto.CHECK_VO === 'NO' ? 'selected' : ''}>
                            No
                        </option>

                    </select>
                </div>

                <div class="col-1 mt-3">
                    <br>

                    <button type="button"
                        class="btn btn-danger botonEliminarMaterial"
                        title="Eliminar">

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

           const selectAprobado = divMaterial.querySelector(
                '.check-aprobado-select'
            );

           

            actualizarColorConcepto(divMaterial);


            selectAprobado.addEventListener('change', function () {

                actualizarColorConcepto(divMaterial);

                calcularTotalGeneral();

            });
            

            actualizarColorConcepto(divMaterial);

         

            selectAprobado.addEventListener('change', function () {

                actualizarColorConcepto(divMaterial);

                calcularTotalGeneral();

            });

            // =====================================================
            // CALCULAR TOTAL INDIVIDUAL
            // =====================================================

            function calcularTotal() {

                const tarifa = convertirCentavos(inputTarifa.value);

                const cantidad = Math.trunc(
                    Number(inputCantidad.value) || 0
                );

                const total = tarifa * cantidad;

                inputTotal.value = formatoImporte(total);

                calcularTotalGeneral();
            }

            // =====================================================
            // CAMBIAR CONCEPTO Y TARIFA
            // =====================================================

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

                    if (tieneTarifaDefinida(tarifaDefinida)) {

                        inputTarifa.value = formatoImporte(
                            convertirCentavos(tarifaDefinida)
                        );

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

            // =====================================================
            // ELIMINAR CONCEPTO
            // =====================================================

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

            calcularTotal();

        });

        actualizarNumerosOrdenConcepto();

        calcularTotalGeneral();

        btnGuardar.disabled =
            contenedorConceptos.querySelectorAll('.concepto-item').length === 0;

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
    const selectEstado = document.getElementById("ESTADO_APROBACION_ANTICIPO");
    const motivoDiv = document.getElementById("motivo-rechazo-anticipo");

    if (selectEstado) {
        selectEstado.addEventListener("change", function () {
            if (this.value === "Rechazada") {
                motivoDiv.style.display = "block";
            } else {
                motivoDiv.style.display = "none";
            }
        });
    }
});

document.addEventListener("DOMContentLoaded", function () {
    const btnFirmar = document.getElementById("FIRMAR_ANTICIPO_APROBACION");
    const inputFirmo = document.getElementById("FIRMO_APROBACION_ANTICIPO");
    const inputFirmadoPor = document.getElementById("APROBACION_ANTICIPO_USUARIO");
    const inputFechaSalida = document.getElementById("FECHA_APROBACION_ANTICIPO");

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



function calcularTotalConversion() {

    const tasaCambio = parseFloat($('#TASA_CAMBIO').val()) || 0;

    const totalConcepto = parseFloat($('#TOTAL_CONCEPTO').val()) || 0;

    const totalConversion = tasaCambio * totalConcepto;

    $('#TOTAL_CONVERSION').val(totalConversion.toFixed(2));
}

$(document).on('input change', '#TASA_CAMBIO', function () {

    calcularTotalConversion();

});




/// SUBIR DOCUMENTO

document.addEventListener('DOMContentLoaded', function() {
    var archivorecibo = document.getElementById('SOLICITUD_ANTICIPO_PDF');
    var quitarecibo = document.getElementById('quitar_recibo');
    var errorecibo = document.getElementById('RECIBO_ERROR');

    if (archivorecibo) {
        archivorecibo.addEventListener('change', function() {
            var archivo = this.files[0];
            if (archivo && archivo.type === 'application/pdf') {
                if (errorecibo) errorecibo.style.display = 'none';
                if (quitarecibo) quitarecibo.style.display = 'block';
            } else {
                if (errorecibo) errorecibo.style.display = 'block';
                this.value = '';
                if (quitarecibo) quitarecibo.style.display = 'none';
            }
        });
        quitarecibo.addEventListener('click', function() {
            archivorecibo.value = ''; 
            quitarecibo.style.display = 'none'; 
            if (errorecibo) errorecibo.style.display = 'none'; 
        });
    }
});

document.addEventListener('DOMContentLoaded', function () {
    const selectSubir = document.getElementById('SUBIR_SOLICITUD_PDF');
    const divDocumento = document.getElementById('SUBIR_DOCUMENTOS_SOLICITUDES');

    selectSubir.addEventListener('change', function () {
        if (this.value === 'Sí') {
            divDocumento.style.display = 'block';
        } else {
            divDocumento.style.display = 'none';
        }
    });
});



$(document).on('click', '.pdf-button', function () {

    const id = $(this).data('id');
    const tipo = String($(this).data('tipo'));

    if (tipo === "4") {
        window.open('/generarSolicitudAnticipo/' + id,'_blank');
    }
});