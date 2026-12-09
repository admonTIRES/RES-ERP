//VARIABLES
ID_CATALOGO_VIATICO = 0


var concepto_id = null; 

const ModalViaticos = document.getElementById('miModal_viaticos')
ModalViaticos.addEventListener('hidden.bs.modal', event => {
    ID_CATALOGO_VIATICO = 0
    document.getElementById('formularioviativos').reset();
    $('#miModal_viaticos .modal-title').html('Nuevo concepto');
    $("#tab1-concepto").click();
    concepto_id = 0; 

})

$('#NUEVO_CONCEPTO').on('click', function() {

    $('#formularioviativos')[0].reset(); 
    $('#miModal_viaticos').modal('show');

    $("#tab1-concepto").click();
    $("#tab2-historial").hide();

    concepto_id = 0; 

});


$("#guardarviaticos").click(function (e) {
    e.preventDefault();

    formularioValido = validarFormulario($('#formularioviativos'))

    if (formularioValido) {

    if (ID_CATALOGO_VIATICO == 0) {
        
        alertMensajeConfirm({
            title: "¿Desea guardar la información?",
            text: "Al guardarla, se podra usar",
            icon: "question",
        },async function () { 

            await loaderbtn('guardarviaticos')
            await ajaxAwaitFormData({ api: 1, ID_CATALOGO_VIATICO: ID_CATALOGO_VIATICO }, 'ViaticoSave', 'formularioviativos', 'guardarviaticos', { callbackAfter: true, callbackBefore: true }, () => {
        
               
                Swal.fire({
                    icon: 'info',
                    title: 'Espere un momento',
                    text: 'Estamos guardando la información',
                    showConfirmButton: false
                })

                $('.swal2-popup').addClass('ld ld-breath')
        
                
            }, function (data) {
                    
                    ID_CATALOGO_VIATICO = data.viatico.ID_CATALOGO_VIATICO
                    alertMensaje('success','Información guardada correctamente', 'Esta información esta lista para usarse',null,null, 1500)
                     $('#miModal_viaticos').modal('hide')
                    document.getElementById('formularioviativos').reset();
                    Tablaconceptoviaticos.ajax.reload()    
            })
            
        }, 1)
        
    } else {
            alertMensajeConfirm({
            title: "¿Desea editar la información de este formulario?",
            text: "Al guardarla, se podra usar",
            icon: "question",
        },async function () { 

            await loaderbtn('guardarviaticos')
            await ajaxAwaitFormData({ api: 1, ID_CATALOGO_VIATICO: ID_CATALOGO_VIATICO }, 'ViaticoSave', 'formularioviativos', 'guardarviaticos', { callbackAfter: true, callbackBefore: true }, () => {
        
                Swal.fire({
                    icon: 'info',
                    title: 'Espere un momento',
                    text: 'Estamos guardando la información',
                    showConfirmButton: false
                })

                $('.swal2-popup').addClass('ld ld-breath')
        
                
            }, function (data) {
                    
                setTimeout(() => {

                    
                    ID_CATALOGO_VIATICO = data.viatico.ID_CATALOGO_VIATICO
                    alertMensaje('success', 'Información editada correctamente', 'Información guardada')
                     $('#miModal_viaticos').modal('hide')
                    document.getElementById('formularioviativos').reset();
                    Tablaconceptoviaticos.ajax.reload()


                }, 300);  
            })
        }, 1)
    }

} else {
    alertToast('Por favor, complete todos los campos del formulario.', 'error', 2000)
} 
});

var Tablaconceptoviaticos = $("#Tablaconceptoviaticos").DataTable({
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
        url: '/Tablaconceptoviaticos',
        beforeSend: function () {
            mostrarCarga();
        },
        complete: function () {
            Tablaconceptoviaticos.columns.adjust().draw();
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
        { data: 'NOMBRE_CONCEPTO' },
        { data: 'BTN_EDITAR' },
        { data: 'BTN_VISUALIZAR' },
        { data: 'BTN_ELIMINAR' }
    ],
    columnDefs: [
        { targets: 0, title: '#', className: 'all  text-center' },
        { targets: 1, title: 'Concepto', className: 'all text-center nombre-column' },
        { targets: 2, title: 'Editar', className: 'all text-center' },
        { targets: 3, title: 'Visualizar', className: 'all text-center' },
        { targets: 4, title: 'Activo', className: 'all text-center' }
    ]
});

$('#Tablaconceptoviaticos tbody').on('change', 'td>label>input.ELIMINAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablaconceptoviaticos.row(tr);

    var estado = $(this).is(':checked') ? 1 : 0;

    data = {
        api: 1,
        ELIMINAR: estado == 0 ? 1 : 0, 
        ID_CATALOGO_VIATICO: row.data().ID_CATALOGO_VIATICO
    };

    eliminarDatoTabla(data, [Tablaconceptoviaticos], 'viaticoDelete');
});

$('#Tablaconceptoviaticos tbody').on('click', 'td>button.EDITAR', function () {
    var tr = $(this).closest('tr');
    var row = Tablaconceptoviaticos.row(tr);
    ID_CATALOGO_VIATICO = row.data().ID_CATALOGO_VIATICO;

    concepto_id = row.data().ID_CATALOGO_VIATICO;

    $("#tab1-concepto").click();
    $("#tab2-historial").show();

    $("#tab2-historial").off("click").on("click", function () {
        cargarHistorialConcepto();
    });

    editarDatoTabla(row.data(), 'formularioviativos', 'miModal_viaticos',1);

    $('#miModal_viaticos .modal-title').html(row.data().NOMBRE_CONCEPTO);

});

$(document).ready(function() {
    $('#Tablaconceptoviaticos tbody').on('click', 'td>button.VISUALIZAR', function () {
        var tr = $(this).closest('tr');
        var row = Tablaconceptoviaticos.row(tr);
        
        hacerSoloLectura(row.data(), '#miModal_viaticos');

        ID_CATALOGO_VIATICO = row.data().ID_CATALOGO_VIATICO;
        concepto_id = row.data().ID_CATALOGO_VIATICO;

        $("#tab1-concepto").click();
        $("#tab2-historial").show();

        $("#tab2-historial").off("click").on("click", function () {
            cargarHistorialConcepto();
        });


        editarDatoTabla(row.data(), 'formularioviativos', 'miModal_viaticos',1);
         $('#miModal_viaticos .modal-title').html(row.data().NOMBRE_viatico);

    });

    $('#miModal_viaticos').on('hidden.bs.modal', function () {
        resetFormulario('#miModal_viaticos');
    });
});




document.addEventListener('DOMContentLoaded', function () {
  const guardarBtn = document.getElementById('guardarviaticos');
  const tabs = document.querySelectorAll('#tabsConcepto button[data-bs-toggle="tab"]');

  tabs.forEach(tab => {
    tab.addEventListener('shown.bs.tab', function (event) {
      const target = event.target.getAttribute('data-bs-target');
      if (target === '#contenido-concepto') {
        guardarBtn.style.display = 'inline-block';
      } else {
        guardarBtn.style.display = 'none';
      }
    });
  });

  const activeTab = document.querySelector('#tabsConcepto button.active');
  if (activeTab && activeTab.getAttribute('data-bs-target') !== '#contenido-concepto') {
    guardarBtn.style.display = 'none';
  }
});



$(document).on('click', '#enviarhistorialconcepto', function () {

    const anio = $('#ANIO_HISTORIAL').val();
    const nacional = $('#TARIFA_DIARIA_NACIONAL').val();
    const internacional = $('#TARIFA_DIARIA_INTERNACIONAL').val();
    const desayuno = $('#TARIFA_DIARIA_DESAYUNO').val();

    if (!concepto_id) {

        Swal.fire({
            icon: 'warning',
            title: 'Concepto no registrado',
            text: 'Primero debes guardar el concepto para poder generar su historial.'
        });

        return;
    }

    if (!anio) {

        Swal.fire({
            icon: 'warning',
            title: 'Selecciona un año',
            text: 'Debes seleccionar el año que deseas guardar en el historial.'
        });

        return;
    }

    const datos = {
        _token: $('#formularioviativos input[name="_token"]').val(),
        CONCEPTO_ID: concepto_id,
        ANIO_HISTORIAL: anio,
        DIARIO_NACIONAL: nacional,
        DIARIO_INTERNACIONAL: internacional,
        DIARIO_DESAYUNO: desayuno
    };

    Swal.fire({
        title: '¿Enviar al historial?',
        text: `Se guardarán las tarifas correspondientes al año ${anio}. Si ya existe un registro de este año, sus tarifas serán reemplazadas.`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#198754',
        cancelButtonColor: '#dc3545',
        confirmButtonText: 'Sí, guardar',
        cancelButtonText: 'Cancelar'

    }).then((result) => {

        if (result.isConfirmed) {

            $.ajax({

                url: '/guardarhistorialconcepto',
                type: 'POST',
                dataType: 'json',
                data: datos,

                beforeSend: function () {

                    $('#enviarhistorialconcepto').prop('disabled', true);

                    Swal.fire({
                        title: 'Guardando historial...',
                        allowOutsideClick: false,
                        allowEscapeKey: false,
                        didOpen: () => {
                            Swal.showLoading();
                        }
                    });
                },

                success: function (response) {

                    if (response.success) {

                        Swal.fire({
                            icon: 'success',
                            title: 'Historial guardado',
                            text: response.message,
                            confirmButtonColor: '#198754'
                        });

                    } else {

                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: response.message
                        });
                    }
                },

                error: function (xhr) {

                    let mensaje = 'No se pudo guardar el historial.';

                    if (xhr.responseJSON?.message) {
                        mensaje = xhr.responseJSON.message;
                    }

                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: mensaje
                    });
                },

                complete: function () {

                    $('#enviarhistorialconcepto')
                        .prop('disabled', false);
                }
            });
        }
    });
});




function cargarHistorialConcepto() {
    if ($.fn.DataTable.isDataTable('#Tablahistorialconcepto')) {
        Tablahistorialconcepto.clear().destroy();
    }

    Tablahistorialconcepto = $("#Tablahistorialconcepto").DataTable({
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
            data: { concepto: concepto_id }, 
            method: 'GET',
            cache: false,
            url: '/Tablahistorialconcepto',  
            beforeSend: function () {
                $('#loadingIcon').css('display', 'inline-block');
            },
            complete: function () {
                $('#loadingIcon').css('display', 'none');
                Tablahistorialconcepto.columns.adjust().draw(); 
            },
            error: function (jqXHR, textStatus, errorThrown) {
                $('#loadingIcon').css('display', 'none');
                alertErrorAJAX(jqXHR, textStatus, errorThrown);
            },
            dataSrc: 'data'
        },
        columns: [
            { data: null, render: function(data, type, row, meta) { return meta.row + 1; }, className: 'text-center' },
            { data: 'ANIO_HISTORIAL', className: 'text-center' },
            { data: 'DIARIO_NACIONAL', className: 'text-center' },
            { data: 'DIARIO_INTERNACIONAL', className: 'text-center' },
            { data: 'DIARIO_DESAYUNO', className: 'text-center' },

        ],
        columnDefs: [
            { targets: 0, title: '#', className: 'all text-center' },
            { targets: 1, title: 'Año:', className: 'all text-center' },  
            { targets: 2, title: 'Diaria nacional', className: 'all text-center' },  
            { targets: 3, title: 'Diaria internacional', className: 'all text-center' }, 
            { targets: 4, title: 'Diaria con desayuno', className: 'all text-center' }, 


        ],
       
    });
}
