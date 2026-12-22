<!DOCTYPE html>
<html lang="es">

<head>

    <meta charset="UTF-8">

    <title>
        Relación de depósitos de viáticos - {{ $relacion->FECHA_DEPOSITO ?? '' }}
    </title>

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
            margin: 35px 30px 35px 30px;
        }

        body {
            font-family: 'Poppins', sans-serif;
            font-size: 9px;
            color: #000;
            margin: 0;
            padding: 0;
        }

        .encabezado {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        .encabezado td {
            border: none !important;
            vertical-align: middle;
            padding: 0;
        }

        .logo {
            width: 120px;
            height: auto;
        }

        .titulo {
            text-align: center;
            font-size: 14px;
            font-weight: 600;
            line-height: 1.4;
        }

        .fecha-deposito {
            width: 100%;
            text-align: right;
            font-size: 10px;
            margin-bottom: 12px;
        }

        .fecha-deposito strong {
            font-weight: 600;
        }

        .tabla {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .tabla thead {
            display: table-header-group;
        }

        .tabla tr {
            page-break-inside: avoid;
        }

        .tabla th {
            background-color: #92D050;
            border: 1px solid #000;
            padding: 8px 4px;
            text-align: center;
            font-size: 9px;
            font-weight: 600;
            vertical-align: middle;
            line-height: 1.25;
        }

        .tabla td {
            border: 1px solid #BFBFBF;
            padding: 8px 5px;
            text-align: center;
            vertical-align: middle;
            word-wrap: break-word;
            overflow-wrap: break-word;
            font-size: 9px;
            font-weight: 400;
            line-height: 1.4;
        }

        .col-no {
            width: 6%;
        }

        .col-personal {
            width: 34%;
        }

        .col-banco {
            width: 16%;
        }

        .col-cuenta {
            width: 27%;
        }

        .col-total {
            width: 17%;
        }

        .tabla .nombre-personal {
            text-align: left;
        }

        .tabla .importe {
            text-align: right;
            padding-right: 8px;
        }

        .contenedor-totales {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            page-break-inside: avoid;
        }

        .contenedor-totales td {
            border: none;
            padding: 0;
            text-align: center;
        }

        .tabla-totales {
            width: 230px;
            margin: 0 auto;
            border-collapse: collapse;
        }

        .tabla-totales td {
            border: 1px solid #000 !important;
            padding: 8px 10px;
            font-size: 10px;
            font-weight: 600;
            text-align: center;
            vertical-align: middle;
        }

        .tabla-totales .total-label {
            width: 45%;
            background-color: #D9EAD3;
        }

        .tabla-totales .total-valor {
            width: 55%;
            background-color: #D9EAD3;
        }


        /* ==========================================
           ELABORADO POR
        ========================================== */

        .elaborado-por {
            width: 100%;
            margin-top: 45px;
            text-align: center;
            page-break-inside: avoid;
        }

        .elaborado-titulo {
            font-size: 10px;
            font-weight: 600;
            margin-bottom: 15px;
            text-align: center;
        }

        .elaborado-nombre {
            font-size: 9px;
            font-weight: 400;
            text-align: center;
            line-height: 1.5;
        }
    </style>

</head>

<body>

    @php

    // LOGO
    $logoPath = public_path('assets/images/Color@4x.png');

    $logoBase64 = '';

    if (file_exists($logoPath)) {

    $logoBase64 = 'data:image/png;base64,' .
    base64_encode(file_get_contents($logoPath));

    }


    // FORMATEAR IMPORTES SIN REDONDEAR

    $formatearImporte = function ($valor) {

    if ($valor === null || trim((string) $valor) === '') {

    return '0.00';

    }

    $valor = str_replace(',', '', trim((string) $valor));

    $partes = explode('.', $valor, 2);

    $entero = number_format(
    (int) $partes[0],
    0,
    '',
    ','
    );

    $decimales = $partes[1] ?? '';

    $decimales = substr(
    str_pad($decimales, 2, '0'),
    0,
    2
    );

    return $entero . '.' . $decimales;

    };

    @endphp


    <!-- ==========================================
         ENCABEZADO
    =========================================== -->

    <table class="encabezado">

        <tr>

            <td style="width: 25%;">

                @if($logoBase64)

                <img src="{{ $logoBase64 }}" class="logo">

                @endif

            </td>

            <td class="titulo" style="width: 50%;">

                Depósito de viáticos

            </td>

            <td style="width: 25%;"></td>

        </tr>

    </table>


    <!-- ==========================================
         FECHA DEL DEPÓSITO
    =========================================== -->

    <div class="fecha-deposito">

        <strong>Fecha de depósito:</strong>

        {{ $relacion->FECHA_DEPOSITO ?? '' }}

    </div>


    <!-- ==========================================
         TABLA DE DEPÓSITOS
    =========================================== -->

    <table class="tabla">

        <thead>

            <tr>

                <th class="col-no">
                    No.
                </th>

                <th class="col-personal">
                    Personal
                </th>

                <th class="col-banco">
                    Banco
                </th>

                <th class="col-cuenta">
                    No. Cuenta Bancaria
                </th>

                <th class="col-total">
                    Total
                </th>

            </tr>

        </thead>

        <tbody>

            @forelse($datos as $dato)

            <tr>

                <td>
                    {{ $loop->iteration }}
                </td>

                <td class="nombre-personal">
                    {{ $dato['PERSONAL'] ?? '' }}
                </td>

                <td>
                    {{ $dato['BANCO'] ?? '' }}
                </td>

                <td>
                    {{ $dato['NO_CUENTA'] ?? '' }}
                </td>

                <td class="importe">
                    ${{ $formatearImporte($dato['TOTAL'] ?? 0) }}
                </td>

            </tr>

            @empty

            <tr>

                <td colspan="5">
                    No existen registros en esta relación de depósitos.
                </td>

            </tr>

            @endforelse

        </tbody>

    </table>


    <!-- ==========================================
         TOTAL GENERAL
    =========================================== -->

    <table class="contenedor-totales">

        <tr>

            <td>

                <table class="tabla-totales">

                    <tr>

                        <td class="total-label">

                            Total MXN

                        </td>

                        <td class="total-valor">

                            ${{ $formatearImporte($relacion->MONTO_TOTAL_DEPOSITO ?? 0) }}

                        </td>

                    </tr>

                </table>

            </td>

        </tr>

    </table>


    <!-- ==========================================
         ELABORADO POR
    =========================================== -->

    @if(!empty($relacion->FIRMADO_POR))

    <div class="elaborado-por">

        <div class="elaborado-titulo">

            ELABORADO POR

        </div>

        <div class="elaborado-nombre">

            {{ $relacion->FIRMADO_POR }}

        </div>

    </div>

    @endif


</body>

</html>