<?php

namespace App\Http\Controllers\recursosempleado;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Artisan;
use Exception;
use Illuminate\Support\Facades\Storage;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

use Carbon\Carbon;

use DB;


use App\Models\recempleados\recemplaedosModel;
use App\Models\capacitacion\monedaModel;
use App\Models\organizacion\catalogoviaticosModel;



use App\Models\recempleados\comprobaciongastosModel;
use App\Models\recempleados\conceptoscomprobacionModel;




class comprobaciongastosController extends Controller
{



    public function Tablacomprobacion(Request $request)
    {
        try {
            $comprobacion = $request->get('comprobacion');

            $tabla = comprobaciongastosModel::where('SOLICITUD_ID', $comprobacion) ->orderBy('FECHA_INICIO_COMPROBACION', 'desc')->get();


            foreach ($tabla as $value) {

                $value->CONCEPTOS = conceptoscomprobacionModel::where('COMPROBACION_GASTOS_ID',$value->ID_COMPROBACION_GASTOS)->get();

               

                if ($value->FINALIZAR_COMPROBACION == 1) {
                    $value->BTN_VISUALIZAR = '<button type="button" class="btn btn-primary btn-custom rounded-pill VISUALIZAR"><i class="bi bi-eye"></i></button>';
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_COMPROBACION_GASTOS . '"><span class="slider round"></span></label>';
                    $value->BTN_EDITAR = '<button type="button" class="btn btn-secondary btn-custom rounded-pill EDITAR" disabled><i class="bi bi-ban"></i></button>';
                } else {
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_COMPROBACION_GASTOS . '" checked><span class="slider round"></span></label>';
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





    public function mostrarxmlcomprobacion($id)
    {
        $archivo = conceptoscomprobacionModel::findOrFail($id)->ARCHIVO_XML;
        return Storage::response($archivo);
    }
    public function mostrarpdfcomprobacion($id)
    {
        $archivo = conceptoscomprobacionModel::findOrFail($id)->ARCHIVO_PDF;
        return Storage::response($archivo);
    }




    public function store(Request $request)
    {
        try {

            switch (intval($request->api)) {

                case 1:

                    DB::beginTransaction();

                    if ($request->ID_COMPROBACION_GASTOS == 0) {

                        $comprobacion = comprobaciongastosModel::create($request->all());
                    } else {

                        if (isset($request->ELIMINAR)) {

                            if ($request->ELIMINAR == 1) {

                                $comprobacion = comprobaciongastosModel::where(
                                    'ID_COMPROBACION_GASTOS',
                                    $request['ID_COMPROBACION_GASTOS']
                                )->update(['ACTIVO' => 0]);

                                $response['code'] = 1;
                                $response['comprobacion'] = 'Desactivada';
                            } else {

                                $comprobacion = comprobaciongastosModel::where(
                                    'ID_COMPROBACION_GASTOS',
                                    $request['ID_COMPROBACION_GASTOS']
                                )->update(['ACTIVO' => 1]);

                                $response['code'] = 1;
                                $response['comprobacion'] = 'Activada';
                            }

                            DB::commit();

                            return response()->json($response);
                        } else {

                            $comprobacion = comprobaciongastosModel::findOrFail(
                                $request->ID_COMPROBACION_GASTOS
                            );

                            $comprobacion->update($request->all());
                        }
                    }

                    // =====================================================
                    // GUARDAR Y ACTUALIZAR CONCEPTOS DE COMPROBACION
                    // =====================================================

                    if ($request->has('ITEMS')) {

                        $idComprobacion = $comprobacion->ID_COMPROBACION_GASTOS;

                        $conceptosGuardados = [];

                        foreach ($request->ITEMS as $index => $item) {

                            $idConceptoExistente = $item['ID_CONCEPTOS_COMPROBACION'] ?? 0;

                            $datosConcepto = [

                                'COMPROBACION_GASTOS_ID' => $idComprobacion,
                                'FECHA' => $item['FECHA'],
                                'CONCEPTO' => $item['CONCEPTO'],
                                'DESCRIPCION' => $item['DESCRIPCION'],
                                'NUMERO_PERSONAS' => $item['NUMERO_PERSONAS'],
                                'CANTIDAD_GASTADA' => $item['CANTIDAD_GASTADA'],
                                'TOTAL' => $item['TOTAL'],
                                'JUSTIFICACION' => $item['JUSTIFICACION'] ?? null,
                                'TIENE_XML' => $item['TIENE_XML'],
                                'TOTAL_XML' => $item['TOTAL_XML'] ?? '0.00'

                            ];

                            // ACTUALIZAR CONCEPTO EXISTENTE

                            if ($idConceptoExistente > 0) {

                                $concepto = conceptoscomprobacionModel::where(
                                    'COMPROBACION_GASTOS_ID',
                                    $idComprobacion
                                )->where(
                                    'ID_CONCEPTOS_COMPROBACION',
                                    $idConceptoExistente
                                )->firstOrFail();

                                $concepto->update($datosConcepto);
                            } else {

                                // CREAR CONCEPTO NUEVO

                                $datosConcepto['ARCHIVO_XML'] = null;
                                $datosConcepto['ARCHIVO_PDF'] = null;

                                $concepto = conceptoscomprobacionModel::create(
                                    $datosConcepto
                                );
                            }

                            $idConcepto = $concepto->getKey();

                            // GUARDAR ID DEL CONCEPTO

                            $conceptosGuardados[] = $idConcepto;

                            // =====================================================
                            // GUARDAR O REEMPLAZAR ARCHIVO XML
                            // =====================================================

                            if ($item['TIENE_XML'] == 1) {

                                if ($request->hasFile("ITEMS.$index.ARCHIVO_XML")) {

                                    $documento = $request->file(
                                        "ITEMS.$index.ARCHIVO_XML"
                                    );

                                    $nombreArchivo = preg_replace(
                                        '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
                                        '_',
                                        pathinfo(
                                            $documento->getClientOriginalName(),
                                            PATHINFO_FILENAME
                                        )
                                    ) . '.' . $documento->getClientOriginalExtension();

                                    $rutaCarpeta = 'archivos_comprobacion/'
                                        . $idComprobacion . '/'
                                        . $idConcepto . '/xml';

                                    $rutaCompleta = $documento->storeAs(
                                        $rutaCarpeta,
                                        $nombreArchivo
                                    );

                                    if (!$rutaCompleta) {
                                        throw new \Exception(
                                            'No se pudo guardar el archivo XML.'
                                        );
                                    }

                                    $concepto->ARCHIVO_XML = $rutaCompleta;
                                }

                                // SI NO SE SUBE XML, CONSERVA EL EXISTENTE

                            } else {

                                // SI CAMBIA A NO TIENE XML

                                $concepto->ARCHIVO_XML = null;
                                $concepto->TOTAL_XML = '0.00';
                            }

                            // =====================================================
                            // GUARDAR O REEMPLAZAR ARCHIVO PDF
                            // =====================================================

                            if ($request->hasFile("ITEMS.$index.ARCHIVO_PDF")) {

                                $documento = $request->file(
                                    "ITEMS.$index.ARCHIVO_PDF"
                                );

                                $nombreArchivo = preg_replace(
                                    '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
                                    '_',
                                    pathinfo(
                                        $documento->getClientOriginalName(),
                                        PATHINFO_FILENAME
                                    )
                                ) . '.' . $documento->getClientOriginalExtension();

                                $rutaCarpeta = 'archivos_comprobacion/'
                                    . $idComprobacion . '/'
                                    . $idConcepto . '/pdf';

                                $rutaCompleta = $documento->storeAs(
                                    $rutaCarpeta,
                                    $nombreArchivo
                                );

                                if (!$rutaCompleta) {
                                    throw new \Exception(
                                        'No se pudo guardar el archivo PDF.'
                                    );
                                }

                                $concepto->ARCHIVO_PDF = $rutaCompleta;
                            }

                            // SI NO SE SUBE PDF, CONSERVA EL EXISTENTE

                            $concepto->save();
                        }

                        // =====================================================
                        // ELIMINAR UNICAMENTE LOS CONCEPTOS QUITADOS
                        // =====================================================

                        conceptoscomprobacionModel::where(
                            'COMPROBACION_GASTOS_ID',
                            $idComprobacion
                        )->whereNotIn(
                            'ID_CONCEPTOS_COMPROBACION',
                            $conceptosGuardados
                        )->delete();
                    }

                    $response['code'] = 1;
                    $response['comprobacion'] = $comprobacion;

                    DB::commit();

                    return response()->json($response);

                    break;


                case 2:

                    DB::beginTransaction();

                    if ($request->ID_COMPROBACION_GASTOS == 0) {

                        $comprobacion = comprobaciongastosModel::create($request->all());
                    } else {

                        if (isset($request->ELIMINAR)) {

                            if ($request->ELIMINAR == 1) {

                                $comprobacion = comprobaciongastosModel::where(
                                    'ID_COMPROBACION_GASTOS',
                                    $request['ID_COMPROBACION_GASTOS']
                                )->update(['ACTIVO' => 0]);

                                $response['code'] = 1;
                                $response['comprobacion'] = 'Desactivada';
                            } else {

                                $comprobacion = comprobaciongastosModel::where(
                                    'ID_COMPROBACION_GASTOS',
                                    $request['ID_COMPROBACION_GASTOS']
                                )->update(['ACTIVO' => 1]);

                                $response['code'] = 1;
                                $response['comprobacion'] = 'Activada';
                            }

                            DB::commit();

                            return response()->json($response);
                        } else {

                            $comprobacion = comprobaciongastosModel::findOrFail(
                                $request->ID_COMPROBACION_GASTOS
                            );

                            $comprobacion->update($request->all());
                        }
                    }

                    // =====================================================
                    // GUARDAR Y ACTUALIZAR CONCEPTOS DE COMPROBACION
                    // =====================================================

                    if ($request->has('ITEMS')) {

                        $idComprobacion = $comprobacion->ID_COMPROBACION_GASTOS;

                        $conceptosGuardados = [];

                        foreach ($request->ITEMS as $index => $item) {

                            $idConceptoExistente = $item['ID_CONCEPTOS_COMPROBACION'] ?? 0;

                            $datosConcepto = [

                                'COMPROBACION_GASTOS_ID' => $idComprobacion,
                                'FECHA' => $item['FECHA'],
                                'CONCEPTO' => $item['CONCEPTO'],
                                'DESCRIPCION' => $item['DESCRIPCION'],
                                'NUMERO_PERSONAS' => $item['NUMERO_PERSONAS'],
                                'CANTIDAD_GASTADA' => $item['CANTIDAD_GASTADA'],
                                'TOTAL' => $item['TOTAL'],
                                'JUSTIFICACION' => $item['JUSTIFICACION'] ?? null,
                                'TIENE_XML' => $item['TIENE_XML'],
                                'TOTAL_XML' => $item['TOTAL_XML'] ?? '0.00'

                            ];

                            // ACTUALIZAR CONCEPTO EXISTENTE

                            if ($idConceptoExistente > 0) {

                                $concepto = conceptoscomprobacionModel::where(
                                    'COMPROBACION_GASTOS_ID',
                                    $idComprobacion
                                )->where(
                                    'ID_CONCEPTOS_COMPROBACION',
                                    $idConceptoExistente
                                )->firstOrFail();

                                $concepto->update($datosConcepto);
                            } else {

                                // CREAR CONCEPTO NUEVO

                                $datosConcepto['ARCHIVO_XML'] = null;
                                $datosConcepto['ARCHIVO_PDF'] = null;

                                $concepto = conceptoscomprobacionModel::create(
                                    $datosConcepto
                                );
                            }

                            $idConcepto = $concepto->getKey();

                            // GUARDAR ID DEL CONCEPTO

                            $conceptosGuardados[] = $idConcepto;

                            // =====================================================
                            // GUARDAR O REEMPLAZAR ARCHIVO XML
                            // =====================================================

                            if ($item['TIENE_XML'] == 1) {

                                if ($request->hasFile("ITEMS.$index.ARCHIVO_XML")) {

                                    $documento = $request->file(
                                        "ITEMS.$index.ARCHIVO_XML"
                                    );

                                    $nombreArchivo = preg_replace(
                                        '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
                                        '_',
                                        pathinfo(
                                            $documento->getClientOriginalName(),
                                            PATHINFO_FILENAME
                                        )
                                    ) . '.' . $documento->getClientOriginalExtension();

                                    $rutaCarpeta = 'archivos_comprobacion/'
                                        . $idComprobacion . '/'
                                        . $idConcepto . '/xml';

                                    $rutaCompleta = $documento->storeAs(
                                        $rutaCarpeta,
                                        $nombreArchivo
                                    );

                                    if (!$rutaCompleta) {
                                        throw new \Exception(
                                            'No se pudo guardar el archivo XML.'
                                        );
                                    }

                                    $concepto->ARCHIVO_XML = $rutaCompleta;
                                }

                                // SI NO SE SUBE XML, CONSERVA EL EXISTENTE

                            } else {

                                // SI CAMBIA A NO TIENE XML

                                $concepto->ARCHIVO_XML = null;
                                $concepto->TOTAL_XML = '0.00';
                            }

                            // =====================================================
                            // GUARDAR O REEMPLAZAR ARCHIVO PDF
                            // =====================================================

                            if ($request->hasFile("ITEMS.$index.ARCHIVO_PDF")) {

                                $documento = $request->file(
                                    "ITEMS.$index.ARCHIVO_PDF"
                                );

                                $nombreArchivo = preg_replace(
                                    '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
                                    '_',
                                    pathinfo(
                                        $documento->getClientOriginalName(),
                                        PATHINFO_FILENAME
                                    )
                                ) . '.' . $documento->getClientOriginalExtension();

                                $rutaCarpeta = 'archivos_comprobacion/'
                                    . $idComprobacion . '/'
                                    . $idConcepto . '/pdf';

                                $rutaCompleta = $documento->storeAs(
                                    $rutaCarpeta,
                                    $nombreArchivo
                                );

                                if (!$rutaCompleta) {
                                    throw new \Exception(
                                        'No se pudo guardar el archivo PDF.'
                                    );
                                }

                                $concepto->ARCHIVO_PDF = $rutaCompleta;
                            }

                            // SI NO SE SUBE PDF, CONSERVA EL EXISTENTE

                            $concepto->save();
                        }

                        // =====================================================
                        // ELIMINAR UNICAMENTE LOS CONCEPTOS QUITADOS
                        // =====================================================

                        conceptoscomprobacionModel::where(
                            'COMPROBACION_GASTOS_ID',
                            $idComprobacion
                        )->whereNotIn(
                            'ID_CONCEPTOS_COMPROBACION',
                            $conceptosGuardados
                        )->delete();
                    }

                    // =====================================================
                    // FINALIZAR COMPROBACION NUEVA O EXISTENTE
                    // =====================================================

                    $comprobacion->FINALIZAR_COMPROBACION = 1;
                    $comprobacion->save();

                    $response['code'] = 1;
                    $response['comprobacion'] = $comprobacion;

                    DB::commit();

                    return response()->json($response);

                    break;


                default:

                    $response['code'] = 1;
                    $response['msj'] = 'Api no encontrada';

                    return response()->json($response);
            }
        } catch (Exception $e) {

            DB::rollBack();

            return response()->json([

                'code' => 0,
                'msj' => 'Error al guardar la comprobación: ' . $e->getMessage()

            ], 500);
        }
    }


}
