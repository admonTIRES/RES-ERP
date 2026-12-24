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




    // public function store(Request $request)
    // {
    //     try {

    //         switch (intval($request->api)) {

    //             case 1:

    //                 DB::beginTransaction();

    //                 if ($request->ID_COMPROBACION_GASTOS == 0) {

    //                     $comprobacion = comprobaciongastosModel::create($request->all());
    //                 } else {

    //                     if (isset($request->ELIMINAR)) {

    //                         if ($request->ELIMINAR == 1) {

    //                             $comprobacion = comprobaciongastosModel::where(
    //                                 'ID_COMPROBACION_GASTOS',
    //                                 $request['ID_COMPROBACION_GASTOS']
    //                             )->update(['ACTIVO' => 0]);

    //                             $response['code'] = 1;
    //                             $response['comprobacion'] = 'Desactivada';
    //                         } else {

    //                             $comprobacion = comprobaciongastosModel::where(
    //                                 'ID_COMPROBACION_GASTOS',
    //                                 $request['ID_COMPROBACION_GASTOS']
    //                             )->update(['ACTIVO' => 1]);

    //                             $response['code'] = 1;
    //                             $response['comprobacion'] = 'Activada';
    //                         }

    //                         DB::commit();

    //                         return response()->json($response);
    //                     } else {

    //                         $comprobacion = comprobaciongastosModel::findOrFail(
    //                             $request->ID_COMPROBACION_GASTOS
    //                         );

    //                         $comprobacion->update($request->all());
    //                     }
    //                 }

    //                 // =====================================================
    //                 // GUARDAR Y ACTUALIZAR CONCEPTOS DE COMPROBACION
    //                 // =====================================================

    //                 if ($request->has('ITEMS')) {

    //                     $idComprobacion = $comprobacion->ID_COMPROBACION_GASTOS;

    //                     $conceptosGuardados = [];

    //                     foreach ($request->ITEMS as $index => $item) {

    //                         $idConceptoExistente = $item['ID_CONCEPTOS_COMPROBACION'] ?? 0;

    //                         $datosConcepto = [

    //                             'COMPROBACION_GASTOS_ID' => $idComprobacion,
    //                             'FECHA' => $item['FECHA'],
    //                             'CONCEPTO' => $item['CONCEPTO'],
    //                             'DESCRIPCION' => $item['DESCRIPCION'],
    //                             'NUMERO_PERSONAS' => $item['NUMERO_PERSONAS'],
    //                             'CANTIDAD_GASTADA' => $item['CANTIDAD_GASTADA'],
    //                             'TOTAL' => $item['TOTAL'],
    //                             'JUSTIFICACION' => $item['JUSTIFICACION'] ?? null,
    //                             'TIENE_XML' => $item['TIENE_XML'],
    //                             'TOTAL_XML' => $item['TOTAL_XML'] ?? '0.00'

    //                         ];

    //                         // ACTUALIZAR CONCEPTO EXISTENTE

    //                         if ($idConceptoExistente > 0) {

    //                             $concepto = conceptoscomprobacionModel::where(
    //                                 'COMPROBACION_GASTOS_ID',
    //                                 $idComprobacion
    //                             )->where(
    //                                 'ID_CONCEPTOS_COMPROBACION',
    //                                 $idConceptoExistente
    //                             )->firstOrFail();

    //                             $concepto->update($datosConcepto);
    //                         } else {

    //                             // CREAR CONCEPTO NUEVO

    //                             $datosConcepto['ARCHIVO_XML'] = null;
    //                             $datosConcepto['ARCHIVO_PDF'] = null;

    //                             $concepto = conceptoscomprobacionModel::create(
    //                                 $datosConcepto
    //                             );
    //                         }

    //                         $idConcepto = $concepto->getKey();

    //                         // GUARDAR ID DEL CONCEPTO

    //                         $conceptosGuardados[] = $idConcepto;

    //                         // =====================================================
    //                         // GUARDAR O REEMPLAZAR ARCHIVO XML
    //                         // =====================================================

    //                         if ($item['TIENE_XML'] == 1) {

    //                             if ($request->hasFile("ITEMS.$index.ARCHIVO_XML")) {

    //                                 $documento = $request->file(
    //                                     "ITEMS.$index.ARCHIVO_XML"
    //                                 );

    //                                 $nombreArchivo = preg_replace(
    //                                     '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
    //                                     '_',
    //                                     pathinfo(
    //                                         $documento->getClientOriginalName(),
    //                                         PATHINFO_FILENAME
    //                                     )
    //                                 ) . '.' . $documento->getClientOriginalExtension();

    //                                 $rutaCarpeta = 'archivos_comprobacion/'
    //                                     . $idComprobacion . '/'
    //                                     . $idConcepto . '/xml';

    //                                 $rutaCompleta = $documento->storeAs(
    //                                     $rutaCarpeta,
    //                                     $nombreArchivo
    //                                 );

    //                                 if (!$rutaCompleta) {
    //                                     throw new \Exception(
    //                                         'No se pudo guardar el archivo XML.'
    //                                     );
    //                                 }

    //                                 $concepto->ARCHIVO_XML = $rutaCompleta;
    //                             }

    //                             // SI NO SE SUBE XML, CONSERVA EL EXISTENTE

    //                         } else {

    //                             // SI CAMBIA A NO TIENE XML

    //                             $concepto->ARCHIVO_XML = null;
    //                             $concepto->TOTAL_XML = '0.00';
    //                         }

    //                         // =====================================================
    //                         // GUARDAR O REEMPLAZAR ARCHIVO PDF
    //                         // =====================================================

    //                         if ($request->hasFile("ITEMS.$index.ARCHIVO_PDF")) {

    //                             $documento = $request->file(
    //                                 "ITEMS.$index.ARCHIVO_PDF"
    //                             );

    //                             $nombreArchivo = preg_replace(
    //                                 '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
    //                                 '_',
    //                                 pathinfo(
    //                                     $documento->getClientOriginalName(),
    //                                     PATHINFO_FILENAME
    //                                 )
    //                             ) . '.' . $documento->getClientOriginalExtension();

    //                             $rutaCarpeta = 'archivos_comprobacion/'
    //                                 . $idComprobacion . '/'
    //                                 . $idConcepto . '/pdf';

    //                             $rutaCompleta = $documento->storeAs(
    //                                 $rutaCarpeta,
    //                                 $nombreArchivo
    //                             );

    //                             if (!$rutaCompleta) {
    //                                 throw new \Exception(
    //                                     'No se pudo guardar el archivo PDF.'
    //                                 );
    //                             }

    //                             $concepto->ARCHIVO_PDF = $rutaCompleta;
    //                         }

    //                         // SI NO SE SUBE PDF, CONSERVA EL EXISTENTE

    //                         $concepto->save();
    //                     }

    //                     // =====================================================
    //                     // ELIMINAR UNICAMENTE LOS CONCEPTOS QUITADOS
    //                     // =====================================================

    //                     conceptoscomprobacionModel::where(
    //                         'COMPROBACION_GASTOS_ID',
    //                         $idComprobacion
    //                     )->whereNotIn(
    //                         'ID_CONCEPTOS_COMPROBACION',
    //                         $conceptosGuardados
    //                     )->delete();
    //                 }

    //                 $response['code'] = 1;
    //                 $response['comprobacion'] = $comprobacion;

    //                 DB::commit();

    //                 return response()->json($response);

    //                 break;


    //             case 2:

    //                 DB::beginTransaction();

    //                 if ($request->ID_COMPROBACION_GASTOS == 0) {

    //                     $comprobacion = comprobaciongastosModel::create($request->all());
    //                 } else {

    //                     if (isset($request->ELIMINAR)) {

    //                         if ($request->ELIMINAR == 1) {

    //                             $comprobacion = comprobaciongastosModel::where(
    //                                 'ID_COMPROBACION_GASTOS',
    //                                 $request['ID_COMPROBACION_GASTOS']
    //                             )->update(['ACTIVO' => 0]);

    //                             $response['code'] = 1;
    //                             $response['comprobacion'] = 'Desactivada';
    //                         } else {

    //                             $comprobacion = comprobaciongastosModel::where(
    //                                 'ID_COMPROBACION_GASTOS',
    //                                 $request['ID_COMPROBACION_GASTOS']
    //                             )->update(['ACTIVO' => 1]);

    //                             $response['code'] = 1;
    //                             $response['comprobacion'] = 'Activada';
    //                         }

    //                         DB::commit();

    //                         return response()->json($response);
    //                     } else {

    //                         $comprobacion = comprobaciongastosModel::findOrFail(
    //                             $request->ID_COMPROBACION_GASTOS
    //                         );

    //                         $comprobacion->update($request->all());
    //                     }
    //                 }

    //                 // =====================================================
    //                 // GUARDAR Y ACTUALIZAR CONCEPTOS DE COMPROBACION
    //                 // =====================================================

    //                 if ($request->has('ITEMS')) {

    //                     $idComprobacion = $comprobacion->ID_COMPROBACION_GASTOS;

    //                     $conceptosGuardados = [];

    //                     foreach ($request->ITEMS as $index => $item) {

    //                         $idConceptoExistente = $item['ID_CONCEPTOS_COMPROBACION'] ?? 0;

    //                         $datosConcepto = [

    //                             'COMPROBACION_GASTOS_ID' => $idComprobacion,
    //                             'FECHA' => $item['FECHA'],
    //                             'CONCEPTO' => $item['CONCEPTO'],
    //                             'DESCRIPCION' => $item['DESCRIPCION'],
    //                             'NUMERO_PERSONAS' => $item['NUMERO_PERSONAS'],
    //                             'CANTIDAD_GASTADA' => $item['CANTIDAD_GASTADA'],
    //                             'TOTAL' => $item['TOTAL'],
    //                             'JUSTIFICACION' => $item['JUSTIFICACION'] ?? null,
    //                             'TIENE_XML' => $item['TIENE_XML'],
    //                             'TOTAL_XML' => $item['TOTAL_XML'] ?? '0.00'

    //                         ];

    //                         // ACTUALIZAR CONCEPTO EXISTENTE

    //                         if ($idConceptoExistente > 0) {

    //                             $concepto = conceptoscomprobacionModel::where(
    //                                 'COMPROBACION_GASTOS_ID',
    //                                 $idComprobacion
    //                             )->where(
    //                                 'ID_CONCEPTOS_COMPROBACION',
    //                                 $idConceptoExistente
    //                             )->firstOrFail();

    //                             $concepto->update($datosConcepto);
    //                         } else {

    //                             // CREAR CONCEPTO NUEVO

    //                             $datosConcepto['ARCHIVO_XML'] = null;
    //                             $datosConcepto['ARCHIVO_PDF'] = null;

    //                             $concepto = conceptoscomprobacionModel::create(
    //                                 $datosConcepto
    //                             );
    //                         }

    //                         $idConcepto = $concepto->getKey();

    //                         // GUARDAR ID DEL CONCEPTO

    //                         $conceptosGuardados[] = $idConcepto;

    //                         // =====================================================
    //                         // GUARDAR O REEMPLAZAR ARCHIVO XML
    //                         // =====================================================

    //                         if ($item['TIENE_XML'] == 1) {

    //                             if ($request->hasFile("ITEMS.$index.ARCHIVO_XML")) {

    //                                 $documento = $request->file(
    //                                     "ITEMS.$index.ARCHIVO_XML"
    //                                 );

    //                                 $nombreArchivo = preg_replace(
    //                                     '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
    //                                     '_',
    //                                     pathinfo(
    //                                         $documento->getClientOriginalName(),
    //                                         PATHINFO_FILENAME
    //                                     )
    //                                 ) . '.' . $documento->getClientOriginalExtension();

    //                                 $rutaCarpeta = 'archivos_comprobacion/'
    //                                     . $idComprobacion . '/'
    //                                     . $idConcepto . '/xml';

    //                                 $rutaCompleta = $documento->storeAs(
    //                                     $rutaCarpeta,
    //                                     $nombreArchivo
    //                                 );

    //                                 if (!$rutaCompleta) {
    //                                     throw new \Exception(
    //                                         'No se pudo guardar el archivo XML.'
    //                                     );
    //                                 }

    //                                 $concepto->ARCHIVO_XML = $rutaCompleta;
    //                             }

    //                             // SI NO SE SUBE XML, CONSERVA EL EXISTENTE

    //                         } else {

    //                             // SI CAMBIA A NO TIENE XML

    //                             $concepto->ARCHIVO_XML = null;
    //                             $concepto->TOTAL_XML = '0.00';
    //                         }

    //                         // =====================================================
    //                         // GUARDAR O REEMPLAZAR ARCHIVO PDF
    //                         // =====================================================

    //                         if ($request->hasFile("ITEMS.$index.ARCHIVO_PDF")) {

    //                             $documento = $request->file(
    //                                 "ITEMS.$index.ARCHIVO_PDF"
    //                             );

    //                             $nombreArchivo = preg_replace(
    //                                 '/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u',
    //                                 '_',
    //                                 pathinfo(
    //                                     $documento->getClientOriginalName(),
    //                                     PATHINFO_FILENAME
    //                                 )
    //                             ) . '.' . $documento->getClientOriginalExtension();

    //                             $rutaCarpeta = 'archivos_comprobacion/'
    //                                 . $idComprobacion . '/'
    //                                 . $idConcepto . '/pdf';

    //                             $rutaCompleta = $documento->storeAs(
    //                                 $rutaCarpeta,
    //                                 $nombreArchivo
    //                             );

    //                             if (!$rutaCompleta) {
    //                                 throw new \Exception(
    //                                     'No se pudo guardar el archivo PDF.'
    //                                 );
    //                             }

    //                             $concepto->ARCHIVO_PDF = $rutaCompleta;
    //                         }

    //                         // SI NO SE SUBE PDF, CONSERVA EL EXISTENTE

    //                         $concepto->save();
    //                     }

    //                     // =====================================================
    //                     // ELIMINAR UNICAMENTE LOS CONCEPTOS QUITADOS
    //                     // =====================================================

    //                     conceptoscomprobacionModel::where(
    //                         'COMPROBACION_GASTOS_ID',
    //                         $idComprobacion
    //                     )->whereNotIn(
    //                         'ID_CONCEPTOS_COMPROBACION',
    //                         $conceptosGuardados
    //                     )->delete();
    //                 }

    //                 // =====================================================
    //                 // FINALIZAR COMPROBACION NUEVA O EXISTENTE
    //                 // =====================================================

    //                 $comprobacion->FINALIZAR_COMPROBACION = 1;
    //                 $comprobacion->save();

    //                 $response['code'] = 1;
    //                 $response['comprobacion'] = $comprobacion;

    //                 DB::commit();

    //                 return response()->json($response);

    //                 break;


    //             default:

    //                 $response['code'] = 1;
    //                 $response['msj'] = 'Api no encontrada';

    //                 return response()->json($response);
    //         }
    //     } catch (Exception $e) {

    //         DB::rollBack();

    //         return response()->json([

    //             'code' => 0,
    //             'msj' => 'Error al guardar la comprobación: ' . $e->getMessage()

    //         ], 500);
    //     }
    // }



    public function store(Request $request)
    {
        try {

            switch (intval($request->api)) {

                // =====================================================
                // CASE 1 - GUARDAR COMPROBACION
                // =====================================================

                case 1:

                    DB::beginTransaction();

                    $datosComprobacion = $request->except([
                        'api',
                        'ITEMS',
                        'ELIMINAR',
                        'ID_COMPROBACION_GASTOS',
                        'FINALIZAR_COMPROBACION',
                        'TOTAL_COMPROBADO_USD'
                    ]);

                    if ($request->ID_COMPROBACION_GASTOS == 0) {

                        $comprobacion = comprobaciongastosModel::create(
                            $datosComprobacion
                        );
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

                            $comprobacion->update($datosComprobacion);
                        }
                    }

                    // GUARDAR CONCEPTOS NACIONALES O EXTRANJEROS

                    if ($request->has('ITEMS')) {

                        $this->guardarConceptosComprobacion(
                            $request,
                            $comprobacion
                        );
                    }

                    $response['code'] = 1;
                    $response['comprobacion'] = $comprobacion;

                    DB::commit();

                    return response()->json($response);

                    break;


                // =====================================================
                // CASE 2 - FINALIZAR COMPROBACION
                // =====================================================

                case 2:

                    DB::beginTransaction();

                    $datosComprobacion = $request->except([
                        'api',
                        'ITEMS',
                        'ELIMINAR',
                        'ID_COMPROBACION_GASTOS',
                        'FINALIZAR_COMPROBACION',
                        'TOTAL_COMPROBADO_USD'
                    ]);

                    if ($request->ID_COMPROBACION_GASTOS == 0) {

                        $comprobacion = comprobaciongastosModel::create(
                            $datosComprobacion
                        );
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

                            $comprobacion->update($datosComprobacion);
                        }
                    }

                    // GUARDAR CONCEPTOS NACIONALES O EXTRANJEROS

                    if ($request->has('ITEMS')) {

                        $this->guardarConceptosComprobacion(
                            $request,
                            $comprobacion
                        );
                    }

                    // FINALIZAR COMPROBACION NUEVA O EXISTENTE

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
        } catch (\Illuminate\Validation\ValidationException $e) {

            DB::rollBack();

            return response()->json([

                'code' => 0,
                'msj' => $e->validator->errors()->first(),
                'errors' => $e->errors()

            ], 422);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([

                'code' => 0,
                'msj' => 'Error al guardar la comprobación: ' . $e->getMessage()

            ], 500);
        }
    }


    // =====================================================
    // GUARDAR Y ACTUALIZAR CONCEPTOS DE COMPROBACION
    // NACIONAL Y EXTRANJERA
    // =====================================================

    private function guardarConceptosComprobacion(
        Request $request,
        $comprobacion
    ) {

        $idComprobacion = $comprobacion->ID_COMPROBACION_GASTOS;

        $tipoComprobacion = intval(
            $comprobacion->TIPO_COMPROBACION
        );

        $conceptosGuardados = [];

        $totalComprobadoUSD = 0;

        if (!in_array($tipoComprobacion, [1, 2])) {

            throw new \Exception(
                'El tipo de comprobación no es válido.'
            );
        }

        $request->validate([
            'ITEMS' => 'required|array|min:1'
        ]);

        foreach ($request->ITEMS as $index => $item) {

            $idConceptoExistente =
                $item['ID_CONCEPTOS_COMPROBACION'] ?? 0;


            // =====================================================
            // TIPO 1 - COMPROBACION NACIONAL
            // =====================================================

            if ($tipoComprobacion == 1) {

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

                    'TOTAL_XML' => $item['TOTAL_XML'] ?? '0.00',

                    // CAMPOS EXCLUSIVOS DE COMPROBACION EXTRANJERA

                    'TASA_CAMBIO' => null,

                    'MONEDA' => null,

                    'TOTAL_USD' => null

                ];
            }


            // =====================================================
            // TIPO 2 - COMPROBACION EXTRANJERA
            // =====================================================

            elseif ($tipoComprobacion == 2) {

                // VALIDAR CAMPOS DE COMPROBACION EXTRANJERA

                $request->validate([

                    "ITEMS.$index.TASA_CAMBIO" =>
                    'required|numeric|gt:0',

                    "ITEMS.$index.CONCEPTO" =>
                    'required|exists:catalogo_viaticos,ID_CATALOGO_VIATICO',

                    "ITEMS.$index.TOTAL" =>
                    'required|numeric|min:0',

                    "ITEMS.$index.MONEDA" =>
                    'required|exists:capacitacion_moneda,ID_MONEDA'

                ]);

                $tasaCambio = (float) $item['TASA_CAMBIO'];

                $total = (float) $item['TOTAL'];

                // CALCULAR TOTAL USD DESDE EL CONTROLADOR

                $totalUSD = round(
                    $total / $tasaCambio,
                    2
                );

                // ACUMULAR TOTAL USD EN CENTAVOS

                $totalComprobadoUSD += (int) round(
                    $totalUSD * 100
                );

                $datosConcepto = [

                    'COMPROBACION_GASTOS_ID' => $idComprobacion,

                    'CONCEPTO' => $item['CONCEPTO'],

                    'TOTAL' => $item['TOTAL'],

                    // CAMPOS DE COMPROBACION EXTRANJERA

                    'TASA_CAMBIO' => $item['TASA_CAMBIO'],

                    'MONEDA' => $item['MONEDA'],

                    'TOTAL_USD' => number_format(
                        $totalUSD,
                        2,
                        '.',
                        ''
                    ),

                    // CAMPOS QUE NO APLICAN EN EXTRANJERA

                    'FECHA' => null,

                    'DESCRIPCION' => null,

                    'NUMERO_PERSONAS' => null,

                    'CANTIDAD_GASTADA' => null,

                    'JUSTIFICACION' => null,

                    'TIENE_XML' => 0,

                    'TOTAL_XML' => '0.00'

                ];
            }


            // =====================================================
            // ACTUALIZAR CONCEPTO EXISTENTE
            // =====================================================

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

                // =================================================
                // CREAR CONCEPTO NUEVO
                // =================================================

                $datosConcepto['ARCHIVO_XML'] = null;

                $datosConcepto['ARCHIVO_PDF'] = null;

                $concepto = conceptoscomprobacionModel::create(
                    $datosConcepto
                );
            }

            $idConcepto = $concepto->ID_CONCEPTOS_COMPROBACION;

            $conceptosGuardados[] = $idConcepto;


            // =====================================================
            // GUARDAR O REEMPLAZAR ARCHIVO XML
            // SOLO PARA COMPROBACION NACIONAL
            // =====================================================

            if (
                $tipoComprobacion == 1 &&
                ($item['TIENE_XML'] ?? 0) == 1
            ) {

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

                // SI NO SUBE OTRO XML, CONSERVAR EL EXISTENTE

            } else {

                // SI ES EXTRANJERA O NO TIENE XML

                $concepto->ARCHIVO_XML = null;

                $concepto->TIENE_XML = 0;

                $concepto->TOTAL_XML = '0.00';
            }


            // =====================================================
            // GUARDAR O REEMPLAZAR ARCHIVO PDF
            // NACIONAL Y EXTRANJERA
            // =====================================================

            if ($request->hasFile("ITEMS.$index.ARCHIVO_PDF")) {

                $request->validate([

                    "ITEMS.$index.ARCHIVO_PDF" => 'file|mimes:pdf'

                ]);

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

            // SI NO SUBE OTRO PDF, CONSERVAR EL EXISTENTE

            if (empty($concepto->ARCHIVO_PDF)) {

                throw new \Exception(
                    'Debe adjuntar un archivo PDF al concepto '
                        . ($item['NUMERO'] ?? $index) . '.'
                );
            }

            if (
                $tipoComprobacion == 1 &&
                $concepto->TIENE_XML == 1 &&
                empty($concepto->ARCHIVO_XML)
            ) {

                throw new \Exception(
                    'Debe adjuntar un archivo XML al concepto '
                        . ($item['NUMERO'] ?? $index) . '.'
                );
            }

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


        // =====================================================
        // GUARDAR TOTAL GENERAL DE COMPROBACION EXTRANJERA
        // =====================================================

        if ($tipoComprobacion == 2) {

            $comprobacion->TOTAL_COMPROBADO_USD = number_format(
                $totalComprobadoUSD / 100,
                2,
                '.',
                ''
            );

            // LOS TOTALES NACIONALES NO APLICAN

            $comprobacion->TOTAL_COMPROBADO = '0.00';

            $comprobacion->TOTAL_FACTURAS_XML = '0.00';
        } else {

            // SI ES NACIONAL NO APLICA TOTAL USD

            $comprobacion->TOTAL_COMPROBADO_USD = '0.00';
        }

        $comprobacion->save();
    }
}
