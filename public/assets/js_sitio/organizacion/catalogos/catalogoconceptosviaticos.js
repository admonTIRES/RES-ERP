//VARIABLES
ID_CATALOGO_VIATICO = 0




const ModalViaticos = document.getElementById('miModal_viaticos')
ModalViaticos.addEventListener('hidden.bs.modal', event => {
    
    
    ID_CATALOGO_VIATICO = 0
    document.getElementById('formularioviativos').reset();
   
    $('#miModal_viaticos .modal-title').html('Nuevo concepto');


})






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

    editarDatoTabla(row.data(), 'formularioviativos', 'miModal_viaticos',1);

    $('#miModal_viaticos .modal-title').html(row.data().NOMBRE_CONCEPTO);

});



$(document).ready(function() {
    $('#Tablaconceptoviaticos tbody').on('click', 'td>button.VISUALIZAR', function () {
        var tr = $(this).closest('tr');
        var row = Tablaconceptoviaticos.row(tr);
        
        hacerSoloLectura(row.data(), '#miModal_viaticos');

        ID_CATALOGO_VIATICO = row.data().ID_CATALOGO_VIATICO;
        editarDatoTabla(row.data(), 'formularioviativos', 'miModal_viaticos',1);
         $('#miModal_viaticos .modal-title').html(row.data().NOMBRE_viatico);

    });

    $('#miModal_viaticos').on('hidden.bs.modal', function () {
        resetFormulario('#miModal_viaticos');
    });
});

