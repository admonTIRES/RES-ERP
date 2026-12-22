<?php

namespace App\Http\Controllers\recursosempleado;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;


use App\Models\recempleados\relaciondepositoviaticosModel;
use App\Models\recempleados\recemplaedosModel;

use Barryvdh\DomPDF\Facade\Pdf;
use DB;


class depositoviaticosController extends Controller
{





    public function getPersonalRelacionPagos()
    {
        $idsUsados = [];

        $relaciones = DB::table('relaciondepositoviaticos')
            ->select('JSON_DEPOSITO')
            ->get();

        foreach ($relaciones as $relacion) {

            $json = json_decode($relacion->JSON_DEPOSITO, true);

            if (!is_array($json)) {
                continue;
            }

            foreach ($json as $item) {

                if (isset($item['ID_FORMULARIO_RECURSOS_EMPLEADOS']) && $item['ID_FORMULARIO_RECURSOS_EMPLEADOS'] != 0) 
                {

                    $idsUsados[] = $item['ID_FORMULARIO_RECURSOS_EMPLEADOS'];
                }
            }
        }

        $idsUsados = array_unique($idsUsados);

        $solicitudes = recemplaedosModel::where('TIPO_SOLICITUD', 4)
            ->where('ESTADO_APROBACION_ANTICIPO', 'Aprobada')
            ->whereNotIn('ID_FORMULARIO_RECURSOS_EMPLEADOS',$idsUsados)
            ->orderBy('ID_FORMULARIO_RECURSOS_EMPLEADOS', 'DESC')
            ->get();

        $datos = [];

        foreach ($solicitudes as $solicitud) {

            $banco = '';
            $cuenta = '';
            $cuentaPersonal = null;

            if (!empty(trim($solicitud->CURP ?? ''))) {

                $cuentaPersonal = DB::table('documentos_soporte_contratacion')
                    ->where('CURP', $solicitud->CURP)
                    ->where('TIPO_DOCUMENTO', 11)
                    ->orderBy('ID_DOCUMENTO_SOPORTE', 'DESC')
                    ->first();
            }

            if ($cuentaPersonal) {

                $tipoBanco = trim(strtolower($cuentaPersonal->TIPO_BANCO ?? ''));

                $bancosNumeroCuenta = [
                    'bbva',
                    'bancomer bbva',
                    'bancomer',
                    'bbva bancomer'
                ];

                if (in_array($tipoBanco, $bancosNumeroCuenta)) {
                    $banco = 'BBVA';
                    $cuenta = $cuentaPersonal->NUMERO_CUENTA;
                } else {
                    $banco = $cuentaPersonal->TIPO_BANCO;
                    $cuenta = $cuentaPersonal->CLABE_INTERBANCARIA;
                }
            }

            $total = 0;

            if ($solicitud->SOLICITUD_TIPO == 1) {
                $total = $solicitud->TOTAL_CONCEPTO ?? 0;
            } elseif ($solicitud->SOLICITUD_TIPO == 2) {
                $total = $solicitud->TOTAL_CONVERSION ?? 0;
            }


            $datos[] = [
                'ID_FORMULARIO_RECURSOS_EMPLEADOS' => $solicitud->ID_FORMULARIO_RECURSOS_EMPLEADOS,
                'PERSONAL' => $solicitud->SOLICITANTE_SALIDA,
                'BANCO' => $banco ?? '',
                'NO_CUENTA' => (string) ($cuenta ?? ''),
                'TOTAL' => $total,
            ];
        }

        return response()->json($datos);
    }



    public function Tablarelaciondepositoviaticos()
    {
        try {
            $tabla = relaciondepositoviaticosModel::get();

            foreach ($tabla as $value) {
                if ($value->ACTIVO == 0) {
                    $value->BTN_VISUALIZAR = '<button type="button" class="btn btn-primary btn-custom rounded-pill VISUALIZAR"><i class="bi bi-eye"></i></button>';
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_CATALOGO_VIATICO . '"><span class="slider round"></span></label>';
                    $value->BTN_EDITAR = '<button type="button" class="btn btn-secondary btn-custom rounded-pill EDITAR" disabled><i class="bi bi-ban"></i></button>';
                } else {
                    $value->BTN_EXCEL = '<button type="button" class="btn btn-danger btn-custom rounded-pill EXCEL" onclick="descargarExcelRelacionPagos(' . $value->ID_RELACION_DEPOSITO . ')" title="Descargar Excel"><i class="bi bi-filetype-pdf"></i></button>';
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_CATALOGO_VIATICO . '" checked><span class="slider round"></span></label>';
                    $value->BTN_EDITAR = '<button type="button" class="btn btn-warning btn-custom rounded-pill EDITAR"><i class="bi bi-pencil-square"></i></button>';
                    $value->BTN_VISUALIZAR = '<button type="button" class="btn btn-primary btn-custom rounded-pill VISUALIZAR"><i class="bi bi-eye"></i></button>';
                }
            }


           

            return response()->json([
                'data' => $tabla,
                'msj' => 'Información consultada correctamente'
            ]);
        } catch (Exception $e) {
            return response()->json([
                'msj' => 'Error ' . $e->getMessage(),
                'data' => 0
            ]);
        }
    }



    public function descargarPDFRelacionDeposito($ID_RELACION_DEPOSITO)
    {
        try {

            $relacion = DB::table('relaciondepositoviaticos')
                ->where('ID_RELACION_DEPOSITO', $ID_RELACION_DEPOSITO)
                ->first();

            if (!$relacion) {

                abort(404);
            }

            $datos = json_decode($relacion->JSON_DEPOSITO, true);

            if (!is_array($datos)) {

                $datos = [];
            }

            usort($datos, function ($a, $b) {

                $bancoA = strtoupper(trim($a['BANCO'] ?? ''));
                $bancoB = strtoupper(trim($b['BANCO'] ?? ''));

                $aEsBBVA = $bancoA == 'BBVA';
                $bEsBBVA = $bancoB == 'BBVA';

                if ($aEsBBVA == $bEsBBVA) {

                    return 0;
                }

                return $aEsBBVA ? -1 : 1;
            });


            // OBTENER QUIÉN ELABORÓ LA RELACIÓN DE DEPÓSITOS

            $firmadoPor = $relacion->FIRMADO_POR ?? '';


            // GENERAR PDF

            $pdf = Pdf::loadView(
                'pdf.relaciondeposito',
                compact('relacion', 'datos', 'firmadoPor')
            );

            $pdf->setPaper('letter', 'portrait');

            $nombreArchivo = 'Relación de depósitos de viáticos - ' .
                $relacion->FECHA_DEPOSITO . '.pdf';

            return $pdf->download($nombreArchivo);
        } catch (\Symfony\Component\HttpKernel\Exception\HttpException $e) {

            throw $e;
        } catch (\Exception $e) {

            return response()->json([
                'msj' => 'Error ' . $e->getMessage(),
                'data' => []
            ], 500);
        }
    }
    


    public function store(Request $request)
    {
        try {
            switch (intval($request->api)) {


                case 1:

                    if ($request->ID_RELACION_DEPOSITO == 0) {

                        DB::statement('ALTER TABLE relaciondepositoviaticos AUTO_INCREMENT=1;');
                        $datos = $request->except('CREO_USUARIO_ID');
                        $datos['CREO_USUARIO_ID'] = auth()->user()->ID_USUARIO;
                        $relacion = relaciondepositoviaticosModel::create($datos);
                    } else {

                        if (isset($request->ELIMINAR)) {

                            if ($request->ELIMINAR == 1) {

                                $relacion = relaciondepositoviaticosModel::where('ID_RELACION_DEPOSITO', $request['ID_RELACION_DEPOSITO'])->update(['ACTIVO' => 0]);
                                $response['code'] = 1;
                                $response['relacion'] = 'Desactivada';
                            } else {

                                $relacion = relaciondepositoviaticosModel::where('ID_RELACION_DEPOSITO', $request['ID_RELACION_DEPOSITO'])->update(['ACTIVO' => 1]);
                                $response['code'] = 1;
                                $response['relacion'] = 'Activada';
                            }
                        } else {

                            $relacion = relaciondepositoviaticosModel::find($request->ID_RELACION_DEPOSITO);

                            if (!$relacion) {

                                return response()->json([
                                    'code'     => 0,
                                    'relacion' => 'La relación de pagos no existe'
                                ]);
                            }

                            $datos = $request->except('CREO_USUARIO_ID');

                            if (is_null($relacion->CREO_USUARIO_ID) || $relacion->CREO_USUARIO_ID === '') {
                                $datos['CREO_USUARIO_ID'] = auth()->user()->ID_USUARIO;
                            }

                            $relacion->update($datos);

                            $response['code'] = 1;
                            $response['relacion'] = 'Actualizada';
                        }

                        return response()->json($response);
                    }

                    $response['code'] = 1;
                    $response['relacion'] = $relacion;

                    return response()->json($response);

                    break;

                default:
                    $response['code']  = 1;
                    $response['msj']  = 'Api no encontrada';
                    return response()->json($response);
            }
        } catch (Exception $e) {
            return response()->json('Error al guardar');
        }
    }


}
