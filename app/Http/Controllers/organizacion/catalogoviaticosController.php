<?php

namespace App\Http\Controllers\organizacion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Exception;
use App\Models\organizacion\catalogoviaticosModel;
use App\Models\organizacion\historialcatalogoconceptoModel;


use DB;

class catalogoviaticosController extends Controller
{




    public function Tablaconceptoviaticos()
    {
        try {
            $tabla = catalogoviaticosModel::get();

            foreach ($tabla as $value) {
                if ($value->ACTIVO == 0) {
                    $value->BTN_VISUALIZAR = '<button type="button" class="btn btn-primary btn-custom rounded-pill VISUALIZAR"><i class="bi bi-eye"></i></button>';
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_CATALOGO_VIATICO . '"><span class="slider round"></span></label>';
                    $value->BTN_EDITAR = '<button type="button" class="btn btn-secondary btn-custom rounded-pill EDITAR" disabled><i class="bi bi-ban"></i></button>';
                } else {
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_CATALOGO_VIATICO . '" checked><span class="slider round"></span></label>';
                    $value->BTN_EDITAR = '<button type="button" class="btn btn-warning btn-custom rounded-pill EDITAR"><i class="bi bi-pencil-square"></i></button>';
                    $value->BTN_VISUALIZAR = '<button type="button" class="btn btn-primary btn-custom rounded-pill VISUALIZAR"><i class="bi bi-eye"></i></button>';
                }
            }

            // Respuesta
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



    public function guardarHistorialConcepto(Request $request)
    {
        try {

            $historial = historialcatalogoconceptoModel::updateOrCreate(
                [
                    'CONCEPTO_ID' => $request->CONCEPTO_ID,
                    'ANIO_HISTORIAL' => $request->ANIO_HISTORIAL
                ],
                [
                    'DIARIO_NACIONAL' => $request->DIARIO_NACIONAL,
                    'DIARIO_INTERNACIONAL' => $request->DIARIO_INTERNACIONAL,
                    'DIARIO_DESAYUNO' => $request->DIARIO_DESAYUNO,
                    'ACTIVO' => 1
                ]
            );

            return response()->json([
                'success' => true,
                'message' => $historial->wasRecentlyCreated
                    ? 'El registro se guardó correctamente en el historial.'
                    : 'Las tarifas de este año se actualizaron correctamente.',
                'data' => $historial
            ]);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Ocurrió un error al guardar el historial.'
            ], 500);
        }
    }





    public function Tablahistorialconcepto(Request $request)
    {
        try {
            $concepto = $request->get('concepto');

            $tabla = historialcatalogoconceptoModel::where('CONCEPTO_ID', $concepto)
                ->orderBy('ANIO_HISTORIAL', 'desc')
                ->get();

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


    public function store(Request $request)
    {
        try {
            switch (intval($request->api)) {
                case 1:
                    if ($request->ID_CATALOGO_VIATICO == 0) {
                        DB::statement('ALTER TABLE catalogo_viaticos AUTO_INCREMENT=1;');
                        $viaticos = catalogoviaticosModel::create($request->all());
                    } else {

                        if (isset($request->ELIMINAR)) {
                            if ($request->ELIMINAR == 1) {

                                $viaticos = catalogoviaticosModel::where('ID_CATALOGO_VIATICO', $request['ID_CATALOGO_VIATICO'])->update(['ACTIVO' => 0]);
                                $response['code'] = 1;
                                $response['viatico'] = 'Desactivada';
                            } else {
                                $viaticos = catalogoviaticosModel::where('ID_CATALOGO_VIATICO', $request['ID_CATALOGO_VIATICO'])->update(['ACTIVO' => 1]);
                                $response['code'] = 1;
                                $response['viatico'] = 'Activada';
                            }
                        } else {
                            $viaticos = catalogoviaticosModel::find($request->ID_CATALOGO_VIATICO);
                            $viaticos->update($request->all());
                            $response['code'] = 1;
                            $response['viatico'] = 'Actualizada';
                        }
                        return response()->json($response);
                    }
                    $response['code']  = 1;
                    $response['viatico']  = $viaticos;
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
