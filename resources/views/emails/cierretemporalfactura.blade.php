<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">

    <style>
        body {
            font-family: Arial, Helvetica, sans-serif;
            background: #f4f6f9;
            margin: 0;
            padding: 20px 0;
        }

        .container {
            max-width: 650px;
            margin: auto;
            background: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
        }

        .header {
            background: #2C3E50;
            color: #ffffff;
            padding: 25px 20px;
            text-align: center;
            font-size: 20px;
            font-weight: bold;
            line-height: 1.5;
        }

        .content {
            padding: 25px;
            font-size: 15px;
            color: #333333;
            line-height: 1.7;
        }

        .no-reply {
            margin-top: 25px;
            padding: 15px;
            border: 2px solid #cc0000;
            background: #fff3f3;
            color: #cc0000;
            font-size: 14px;
            text-align: center;
            border-radius: 5px;
        }

        .no-reply a {
            color: #cc0000;
        }

        .footer {
            background: #f4f4f4;
            text-align: center;
            font-size: 13px;
            color: #777777;
            padding: 20px;
        }

        .footer a {
            color: #2C3E50;
            text-decoration: none;
            font-weight: bold;
        }
    </style>

</head>

<body>

    <div class="container">

        <div class="header">
            AVISO DE CIERRE TEMPORAL DEL ERP
            <br>
            PARA RECEPCIÓN DE FACTURAS
        </div>

        <div class="content">

            <p>
                {{ $saludo }}, estimado proveedor
                <b>{{ $razonSocial }}</b>:
            </p>

            <p>
                Por medio del presente, les informamos que, con motivo
                del cierre fiscal correspondiente al ejercicio 2026,
                nuestro sistema ERP destinado a la recepción y carga
                de facturas permanecerá temporalmente cerrado.
            </p>

            <p>
                Para mayor información sobre el periodo de cierre,
                la reanudación del servicio y las disposiciones aplicables,
                <b>le solicitamos consultar el archivo adjunto a este correo electrónico.</b>
            </p>

            <div class="no-reply">

                <b>NO responda a este correo electrónico.</b>

                <br><br>

                Si tiene alguna duda o aclaración contacte a:

                <br>

                <a href="mailto:vlicona@results-in-performance.com">
                    vlicona@results-in-performance.com
                </a>

            </div>

        </div>

        <div class="footer">

            © {{ date('Y') }}

            <a href="https://results-in-performance.com">
                Results In Performance
            </a>

            <br>

            Todos los derechos reservados.

        </div>

    </div>

</body>

</html>