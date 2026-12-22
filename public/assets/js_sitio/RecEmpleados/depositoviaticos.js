ID_RELACION_DEPOSITO = 0





const ModalRelacion = document.getElementById('modalRelacionPagos')
ModalRelacion.addEventListener('hidden.bs.modal', event => {

    ID_RELACION_DEPOSITO = 0

    document.getElementById('formularioRELACION').reset();   

    $('#tablaRelacionPagosPersonal tbody').empty();
    $('#JSON_DEPOSITO').val('');


    $('#DIV_FIRMAR').show();
    $('#FIRMO_USUARIO').val('0');

})

$("#NUEVA_RELACION").click(function (e) {
    e.preventDefault();

    $("#modalRelacionPagos").modal("show");

    document.getElementById('formularioRELACION').reset();

    $('#tablaRelacionPagosPersonal tbody').empty();

    cargarTablaRelacionPagosPersonal();

    $('#JSON_DEPOSITO').val('');



    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    const fechaHoy = `${yyyy}-${mm}-${dd}`;

    $("#FECHA_DEPOSITO").val(fechaHoy);


});



function cargarTablaRelacionPagosPersonal() {

    $.get('/getPersonalRelacionPagos', function (data) {

        let html = '';

        data.forEach(function (item) {

            html += `
                <tr data-idsolicitud="${escapeHtml(String(item.ID_FORMULARIO_RECURSOS_EMPLEADOS))}">
                    <td class="text-center">
                        <input type="checkbox" class="form-check-input seleccionar-personal" value="${escapeHtml(String(item.ID_FORMULARIO_RECURSOS_EMPLEADOS))}">
                    </td>
                    <td>
                        <input type="text" class="form-control form-control-sm input-pago nombre-personal" value="${escapeHtml(String(item.PERSONAL ?? ''))}">
                    </td>
                    <td>
                        <input type="text" class="form-control form-control-sm input-pago banco-personal" value="${escapeHtml(String(item.BANCO ?? ''))}">
                    </td>
                    <td>
                        <input type="text" class="form-control form-control-sm input-pago cuenta-personal" value="${escapeHtml(String(item.NO_CUENTA ?? ''))}">
                    </td>
                    <td>
                        <input type="text" class="form-control form-control-sm input-pago total-personal" value="${escapeHtml(String(item.TOTAL ?? ''))}"  readonly>
                    </td>

                </tr>
            `;

        });

        $('#tablaRelacionPagosPersonal tbody').html(html);

        calcularTotalesRelacionPersonal();

    }).fail(function (error) {

        console.error('Error al consultar anticipos:', error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo consultar la relación de pagos del personal.'
        });

    });
}

function calcularTotalesRelacionPersonal() {

    let totalGeneral = 0;

    function convertirCentavos(valor) {
        const partes = String(valor || "0").replace(/,/g, '').split(".");
        const enteros = Number(partes[0]) || 0;
        const decimales = Number((partes[1] || "").padEnd(2, "0").slice(0, 2));
        return (enteros * 100) + decimales;
    }

    function formatoImporte(centavos) {
        const enteros = Math.trunc(centavos / 100);
        const decimales = String(centavos % 100).padStart(2, "0");
        return `${enteros}.${decimales}`;
    }

    $('#tablaRelacionPagosPersonal tbody tr').each(function () {

        const checked = $(this).find('.seleccionar-personal').is(':checked');

        if (!checked) {
            return;
        }
        const total = $(this).find('.total-personal').val();
        totalGeneral += convertirCentavos(total);

    });

    $('#MONTO_TOTAL_DEPOSITO').val(formatoImporte(totalGeneral));
}


$(document).on(
    'change','#tablaRelacionPagosPersonal .seleccionar-personal',
    function () {
        calcularTotalesRelacionPersonal();
    }
);





function obtenerPersonalRelacion() {

    let personal = [];

    $('#tablaRelacionPagosPersonal tbody tr').each(function () {

        const checked = $(this).find('.seleccionar-personal').is(':checked');

        if (!checked) {
            return;
        }

        personal.push({
            ID_FORMULARIO_RECURSOS_EMPLEADOS: $(this).attr('data-idsolicitud'),
            CURP: $(this).attr('data-curp'),
            PERSONAL: $(this).find('.nombre-personal').val(),
            BANCO: $(this).find('.banco-personal').val(),
            NO_CUENTA: $(this).find('.cuenta-personal').val(),
            TOTAL:  $(this).find('.total-personal').val()

        });

    });

    return personal;
}

$("#guardarRELACION").click(function (e) {

    e.preventDefault();

    formularioValido = validarFormulario3($('#formularioRELACION'))

    if (formularioValido) {

        let deposito = obtenerPersonalRelacion();
        $('#JSON_DEPOSITO').remove();
        $('<input>').attr({type: 'hidden',id: 'JSON_DEPOSITO',name: 'JSON_DEPOSITO',value: JSON.stringify(deposito)}).appendTo('#formularioRELACION');

    if (ID_RELACION_DEPOSITO == 0) {
        
        alertMensajeConfirm({
            title: "¿Desea guardar la información?",
            text: "Al guardarla, se podra usar",
            icon: "question",
        },async function () { 
            await loaderbtn('guardarRELACION')
            await ajaxAwaitFormData({ api: 1, ID_RELACION_DEPOSITO: ID_RELACION_DEPOSITO },  'depositoviaticosSave', 'formularioRELACION', 'guardarRELACION', { callbackAfter: true, callbackBefore: true }, 
                () => {
                    Swal.fire({
                        icon: 'info',
                        title: 'Espere un momento',
                        text: 'Estamos guardando la información',
                        showConfirmButton: false
                    })
                    $('.swal2-popup').addClass('ld ld-breath')
                }, 
                function (data) {
                    ID_RELACION_DEPOSITO = data.relacion.ID_RELACION_DEPOSITO
                    alertMensaje(
                        'success',
                        'Información guardada correctamente',
                        'Esta información esta lista para usarse',
                        null,
                        null,
                        1500
                    )
                    $('#modalRelacionPagos').modal('hide')
                    document.getElementById('formularioRELACION').reset();
                    Tablarelaciondepositoviaticos.ajax.reload()
                }
            )            
        }, 1)
        
    } else {

        alertMensajeConfirm({
            title: "¿Desea editar la información de este formulario?",
            text: "Al guardarla, se podra usar",
            icon: "question",
        }, async function () { 
            await loaderbtn('guardarRELACION')
            await ajaxAwaitFormData({ api: 1, ID_RELACION_DEPOSITO: ID_RELACION_DEPOSITO }, 'depositoviaticosSave', 'formularioRELACION','guardarRELACION', { callbackAfter: true, callbackBefore: true }, 
                () => {
                    Swal.fire({
                        icon: 'info',
                        title: 'Espere un momento',
                        text: 'Estamos guardando la información',
                        showConfirmButton: false
                    })
                    $('.swal2-popup').addClass('ld ld-breath')            
                }, 
                function (data) { 
                    setTimeout(() => {
                        ID_RELACION_DEPOSITO = data.relacion.ID_RELACION_DEPOSITO
                        alertMensaje(
                            'success',
                            'Información editada correctamente',
                            'Información guardada'
                        )
                        $('#modalRelacionPagos').modal('hide')
                        document.getElementById('formularioRELACION').reset();
                        Tablarelaciondepositoviaticos.ajax.reload()
                    }, 300);  
                }
            )
        }, 1)
    }

} else {

    alertToast(
        'Por favor, complete todos los campos del formulario.',
        'error',
        2000
    )

}
    
});



var Tablarelaciondepositoviaticos = $("#Tablarelaciondepositoviaticos").DataTable({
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
        url: '/Tablarelaciondepositoviaticos',
        beforeSend: function () {
            mostrarCarga();
        },
        complete: function () {
            Tablarelaciondepositoviaticos.columns.adjust().draw();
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
        { data: 'FECHA_DEPOSITO' },
        { data: 'BTN_EXCEL' },
        { data: 'BTN_EDITAR' },
        { data: 'BTN_VISUALIZAR' },
    ],
    columnDefs: [
        { targets: 0, title: '#', className: 'all  text-center' },
        { targets: 1, title: 'Fecha relación', className: 'all text-center nombre-column' },
        { targets: 2, title: 'Descargar', className: 'all text-center' },
        { targets: 3, title: 'Editar', className: 'all text-center' },
        { targets: 4, title: 'Visualizar', className: 'all text-center' },
    ]
});




$('#Tablarelaciondepositoviaticos tbody').on('change', 'td>label>input.ELIMINAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablarelaciondepositoviaticos.row(tr);

    var estado = $(this).is(':checked') ? 1 : 0;

    data = {
        api: 1,
        ELIMINAR: estado == 0 ? 1 : 0, 
        ID_RELACION_DEPOSITO: row.data().ID_RELACION_DEPOSITO
    };

    eliminarDatoTabla(data, [Tablarelaciondepositoviaticos], 'depositoviaticosDelete');
});

$('#Tablarelaciondepositoviaticos tbody').on('click', 'td>button.EDITAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablarelaciondepositoviaticos.row(tr);

    ID_RELACION_DEPOSITO = row.data().ID_RELACION_DEPOSITO;

    editarDatoTabla(row.data(), 'formularioRELACION', 'modalRelacionPagos',1);
    
    $('#tablaRelacionPagosPersonal tbody').empty();

    cargarTablaRelacionPersonalDesdeJSON(row.data().JSON_DEPOSITO);

    if (row.data().FIRMO_USUARIO === "1") {
        $('#DIV_FIRMAR').hide();
    } else  {
        $('#DIV_FIRMAR').show();
    } 

});

$(document).ready(function() {
    $('#Tablarelaciondepositoviaticos tbody').on('click', 'td>button.VISUALIZAR', function () {
        var tr = $(this).closest('tr');
        var row = Tablarelaciondepositoviaticos.row(tr);
        
        hacerSoloLectura(row.data(), '#modalRelacionPagos');

        ID_RELACION_DEPOSITO = row.data().ID_RELACION_DEPOSITO;
        editarDatoTabla(row.data(), 'formularioRELACION', 'modalRelacionPagos', 1);
        
        $('#tablaRelacionPagosPersonal tbody').empty();
        cargarTablaRelacionPersonalDesdeJSON(row.data().JSON_DEPOSITO);

        if (row.data().FIRMO_USUARIO === "1") {
            $('#DIV_FIRMAR').hide();
        } else  {
            $('#DIV_FIRMAR').show();
        } 
    });

    $('#modalRelacionPagos').on('hidden.bs.modal', function () {
        resetFormulario('#modalRelacionPagos');
    });
});




function cargarTablaRelacionPersonalDesdeJSON(jsonDeposito) {

    $('#tablaRelacionPagosPersonal tbody').empty();

    let personal = [];

    try {

        personal = typeof jsonDeposito === 'string'
            ? JSON.parse(jsonDeposito || '[]')
            : (jsonDeposito || []);

        if (!Array.isArray(personal)) {

            personal = [];

        }

    } catch (e) {

        console.error('Error al cargar JSON_DEPOSITO:', e);

        personal = [];

    }

    personal.forEach(function (item) {

        let fila = `
            <tr data-idsolicitud="${escapeHtml(String(item.ID_FORMULARIO_RECURSOS_EMPLEADOS ?? ''))}">

                <td class="text-center">
                    <input type="checkbox" 
                        class="form-check-input seleccionar-personal" 
                        value="${escapeHtml(String(item.ID_FORMULARIO_RECURSOS_EMPLEADOS ?? ''))}" 
                        checked>
                </td>

                <td>
                    <input type="text" 
                        class="form-control form-control-sm input-pago nombre-personal" 
                        value="${escapeHtml(String(item.PERSONAL ?? ''))}">
                </td>

                <td>
                    <input type="text" 
                        class="form-control form-control-sm input-pago banco-personal" 
                        value="${escapeHtml(String(item.BANCO ?? ''))}">
                </td>

                <td>
                    <input type="text" 
                        class="form-control form-control-sm input-pago cuenta-personal" 
                        value="${escapeHtml(String(item.NO_CUENTA ?? ''))}">
                </td>

                <td>
                    <input type="text" class="form-control form-control-sm input-pago total-personal" value="${escapeHtml(String(item.TOTAL ?? ''))}" readonly>
                </td>

            </tr>
        `;

        $('#tablaRelacionPagosPersonal tbody').append(fila);

    });

    calcularTotalesRelacionPersonal();

}



function descargarExcelRelacionPagos(id)
{
    window.open('/descargarPDFRelacionDeposito/' + id,'_blank');

}


document.addEventListener("DOMContentLoaded", function () {
     const btnFirmar = document.getElementById("FIRMAR_RELACION");
    const inputFirmo = document.getElementById("FIRMO_USUARIO");
    const inputFirmadoPor = document.getElementById("FIRMADO_POR");
    const inputFechaSalida = document.getElementById("FECHA_DEPOSITO");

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