var Tablareportesalidamtto = $("#Tablareportesalidamtto").DataTable({
   language: {
        url: "https://cdn.datatables.net/plug-ins/1.10.15/i18n/Spanish.json"
    },
    scrollX: true,
    autoWidth: false,
    responsive: false,
    paging: true,
    searching: true,
    filtering: true,
    lengthChange: true,
    info: true,   
    scrollY: false,
    scrollCollapse: false,
    fixedHeader: false,    
    lengthMenu: [[10, 25, 50, -1], [10, 25, 50, 'Todos']],
    ajax: {
        dataType: 'json',
        data: {},
        method: 'GET',
        cache: false,
        url: '/Tablareportesalidamtto',
        beforeSend: function () {
            mostrarCarga();
        },
        complete: function () {
            Tablareportesalidamtto.columns.adjust().draw();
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
    { data: 'SOLICITANTE_SALIDA' },    
    { data: 'FECHA_SALIDA' },  
    { data: 'OBSERVACIONES_SALIDA' },  
],

columnDefs: [
    { targets: 0, title: '#', className: 'all text-center' },
    { targets: 1, title: 'Solicitante', className: 'all text-center' }, 
    { targets: 2, title: 'Fecha de solicitud', className: 'all text-center' },
    { targets: 3, title: 'Motivo', className: 'all text-center descripcion-column' },

    ],

    infoCallback: function (settings, start, end, max, total, pre) {
            return `Total de ${total} registros`;
    },

});