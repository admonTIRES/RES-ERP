<!DOCTYPE html>
<html lang="es">

<head>

    <meta charset="UTF-8">

    <title>PS-RH-FO-20 Solicitud de anticipo de gastos de viaje</title>

    <style>
        @font-face {
            font-family: 'Poppins';
            font-weight: 400;
            src: url("{{ public_path('fonts/poppins/Poppins-Regular.ttf') }}") format('truetype');
        }

        @font-face {
            font-family: 'Poppins';
            font-weight: 500;
            src: url("{{ public_path('fonts/poppins/Poppins-Medium.ttf') }}") format('truetype');
        }

        @font-face {
            font-family: 'Poppins';
            font-weight: 600;
            src: url("{{ public_path('fonts/poppins/Poppins-SemiBold.ttf') }}") format('truetype');
        }

        @page {
            margin: 25px 30px 25px 30px;
        }

        body {
            font-family: 'Poppins', sans-serif;
            font-size: 10px;
            margin: 0;
            padding: 0;
            color: #000000;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            border-spacing: 0;
        }

        th,
        td {
            border: 1px solid #000000;
            padding: 4px;
        }

        .tabla-borde {
            border-left: 2px solid #000000;
            border-right: 2px solid #000000;
        }

        .tabla-superior {
            border-top: 2px solid #000000;
        }

        .tabla-inferior {
            border-bottom: 2px solid #000000;
        }

        .bg-azul {
            background-color: #23345c;
            color: #ffffff;
            font-weight: 600;
        }

        .bg-gris {
            background-color: #d9d9d9;
        }

        .text-center {
            text-align: center;
        }

        .text-right {
            text-align: right;
        }

        .text-left {
            text-align: left;
        }

        .bold {
            font-weight: 600;
        }

        .logo {
            width: 115px;
            height: auto;
        }

        .tabla-encabezado td {
            padding: 3px;
            vertical-align: middle;
        }

        .titulo-formato {
            font-size: 13px;
            font-weight: 600;
            text-align: center;
        }

        .codigo-formato {
            font-size: 9px;
            font-weight: 600;
            text-align: center;
        }

        .tabla-fecha td {
            height: 18px;
            padding: 0;
        }

        .tabla-datos {
            background-color: #d9d9d9;
        }

        .tabla-datos td {
            border: none;
            padding: 4px 0;
            vertical-align: middle;
        }

        .etiqueta {
            text-align: right;
            font-weight: 600;
            padding-right: 7px !important;
            font-size: 10px;
        }

        .campo {
            background-color: #ffffff;
            border: 1px solid #000000;
            padding: 3px 6px;
            min-height: 13px;
            font-size: 10px;
        }

        .titulo-motivo {
            text-align: center;
            font-size: 10px;
            line-height: 1.4;
            padding: 4px;
        }

        .contenido-motivo {
            height: 220px;
            text-align: center;
            vertical-align: middle;
            padding: 10px;
            font-size: 11px;
            line-height: 1.6;
            word-wrap: break-word;
        }

        .contenido-motivo-extranjera {
            height: 190px;
        }

        .tabla-conceptos {
            font-size: 10px;
        }

        .tabla-conceptos th {
            background-color: #23345c;
            color: #ffffff;
            font-weight: 600;
            padding: 3px;
            text-align: center;
        }

        .tabla-conceptos td {
            padding: 3px 5px;
            height: 14px;
            vertical-align: middle;
        }

        .tabla-conceptos tr {
            page-break-inside: avoid;
        }

        .fila-total td {
            font-weight: 600;
            padding: 5px;
        }

        .fila-conversion td {
            background-color: #d9d9d9;
            font-weight: 600;
            padding: 5px;
        }

        .tabla-nota td {
            background-color: #d9d9d9;
            font-size: 8px;
            font-weight: 500;
            line-height: 1.5;
            padding: 5px;
            text-align: justify;
        }

        .tabla-firmas {
            table-layout: fixed;
            page-break-inside: avoid;
        }

        .tabla-firmas th {
            background-color: #23345c;
            color: #ffffff;
            text-align: center;
            font-size: 10px;
            font-weight: 600;
            padding: 4px;
        }

        .espacio-firma {
            height: 55px;
            vertical-align: bottom;
            text-align: center;
            padding: 5px;
        }

        .nombre-firma {
            font-size: 9px;
            font-weight: 500;
            text-align: center;
            min-height: 15px;
        }

        .texto-firma {
            text-align: center;
            font-size: 8px;
            padding: 3px;
        }
    </style>

</head>

<body>


    <table class="tabla-encabezado tabla-borde tabla-superior">
        <tr>
            <td rowspan="3" style="width: 23%; text-align: center;">
                <img src="{{ public_path('assets/images/Color@4x.png') }}" class="logo">
            </td>
            <td rowspan="3" class="titulo-formato" style="width: 62%;">
                Solicitud de anticipo de gastos de viaje
            </td>
            <td class="codigo-formato" style="width: 15%;">
                PS-RH-FO-20
            </td>
        </tr>
        <tr>
            <td class="codigo-formato">
                Versión 1
            </td>
        </tr>
        <tr>
            <td class="codigo-formato">
                Página 1 de 1
            </td>
        </tr>
    </table>

    <table class="tabla-fecha tabla-borde">
        <tr>
            <td colspan="3" style="border: none; height: 15px;"></td>
        </tr>
        <tr>
            <td style="width: 23%; border: none;"></td>
            <td class="bg-azul text-center" style="width: 39%;">
                Fecha de Solicitud
            </td>
            <td class="text-center" style="width: 38%;">
                {{ $fecha ?? '' }}
            </td>
        </tr>
        <tr>
            <td colspan="3" style="border: none; height: 15px;"></td>
        </tr>
    </table>


    <table class="tabla-datos tabla-borde tabla-superior">
        <tr>
            <td colspan="2" style="height: 3px;"></td>
        </tr>
        <tr>
            <td class="etiqueta" style="width: 23%;">
                Nombre colaborador
            </td>
            <td style="width: 77%; padding-right: 8px;">
                <div class="campo">
                    {{ $nombre_empleado ?? '' }}
                </div>
            </td>
        </tr>
        <tr>
            <td class="etiqueta">
                Cargo
            </td>
            <td>
                <div class="campo" style="width: 65%;">
                    {{ $cargo ?? '' }}
                </div>
            </td>
        </tr>
        <tr>
            <td class="etiqueta">
                Cantidad solicitada
            </td>
            <td>
                <div class="campo" style="width: 40%;">
                    $ {{ number_format((float) ($cantidad_solicitada ?? 0), 2, '.', ',') }}
                    {{ $moneda_solicitud ?? '' }}
                </div>
            </td>
        </tr>

        <tr>
            <td class="etiqueta">
                Moneda
            </td>
            <td>
                <div class="campo" style="width: 35%;">
                    {{ $moneda_solicitud ?? '' }}
                </div>
            </td>
        </tr>

        <tr>
            <td class="etiqueta">
                Tipo
            </td>
            <td>
                <div class="campo" style="width: 30%;">
                    {{ $tipo_solicitud ?? '' }}
                </div>
            </td>
        </tr>
        <tr>
            <td colspan="2" style="height: 3px;"></td>
        </tr>
    </table>

    <table class="tabla-borde">
        <tr>
            <td class="bg-azul titulo-motivo">
                Motivo
                <br>
                (Especificar lugar del viaje, duración, servicio a prestar, cliente)
            </td>
        </tr>
        <tr>
            <td class="contenido-motivo {{ ($es_extranjera ?? false) ? 'contenido-motivo-extranjera' : '' }}">
                {!! nl2br(e($motivo ?? '')) !!}
            </td>
        </tr>
    </table>

    <table class="tabla-conceptos tabla-borde">
        <thead>
            <tr>
                <th style="width: 5%;">
                    #
                </th>
                <th style="width: 43%;">
                    Concepto
                </th>
                <th style="width: 15%;">
                    Tarifa
                </th>
                <th style="width: 12%;">
                    Cantidad
                </th>
                <th style="width: 25%;">
                    Total
                </th>
            </tr>
        </thead>
        <tbody>

            @forelse ($conceptos as $index => $concepto)
            <tr>
                <td class="text-center">
                    {{ $index + 1 }}
                </td>
                <td class="text-left">
                    {{ $concepto['concepto'] ?? '' }}
                </td>
                <td class="text-right">
                    {{ number_format((float) ($concepto['tarifa'] ?? 0), 2, '.', ',') }}
                </td>

                <td class="text-center">
                    {{ $concepto['cantidad'] ?? 0 }}
                </td>
                <td class="text-right">
                    {{ number_format((float) ($concepto['total'] ?? 0), 2, '.', ',') }}
                </td>
            </tr>
            @empty
            <tr>
                <td colspan="5" class="text-center">
                    Sin conceptos seleccionados
                </td>
            </tr>
            @endforelse

            <tr class="fila-total">
                <td colspan="4" class="text-center">
                    Total {{ $moneda ?? '' }}
                </td>
                <td class="text-right">
                    $ {{ number_format((float) ($total_concepto ?? 0), 2, '.', ',') }}
                    {{ $moneda ?? '' }}
                </td>
            </tr>

            @if ($es_extranjera ?? false)

            <tr class="fila-total">
                <td colspan="4" class="text-center">
                    Tasa de cambio
                </td>
                <td class="text-right">
                    {{ $tasa_cambio ?? 0 }}
                </td>
            </tr>

            <tr class="fila-conversion">
                <td colspan="4" class="text-center">
                    Total convertido a pesos mexicanos
                </td>
                <td class="text-right">
                    $ {{ number_format((float) ($total_conversion ?? 0), 2, '.', ',') }} MXN
                </td>
            </tr>
            @endif
        </tbody>
    </table>

    <table class="tabla-nota tabla-borde">
        <tr>
            <td>
                <strong>NOTA:</strong>
                En caso de NO legalizar este anticipo en los tiempos establecidos
                en el procedimiento de gastos de viaje (PS-RH-PO-21), el
                colaborador que solicita el anticipo autoriza a Results In
                Performance SA de CV. a descontar el mismo de su salario.
            </td>
        </tr>
    </table>
    <table class="tabla-firmas tabla-borde tabla-inferior">
        <thead>
            <tr>
                <th style="width: 33.33%;">
                    Solicitado por:
                </th>
                <th style="width: 33.33%;">
                    Vo. Bo. por:
                </th>
                <th style="width: 33.33%;">
                    Aprobado por:
                </th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="espacio-firma">
                    <div class="nombre-firma">
                        {{ $nombre_solicito ?? '' }}
                    </div>
                </td>
                <td class="espacio-firma">
                    <div class="nombre-firma">
                        {{ $nombre_vobo ?? '' }}
                    </div>
                </td>
                <td class="espacio-firma">
                    <div class="nombre-firma">
                        {{ $nombre_aprobo ?? '' }}
                    </div>
                </td>
            </tr>
            <tr>
                <td class="texto-firma">
                    (Nombre y Firma)
                </td>
                <td class="texto-firma">
                    (Nombre y Firma)
                </td>
                <td class="texto-firma">
                    (Nombre y Firma)
                </td>
            </tr>
        </tbody>
    </table>
</body>

</html>