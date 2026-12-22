<?php

namespace App\Http\Controllers\recursosempleado;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;


use Illuminate\Support\Facades\Storage;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;

use DB;

use App\Models\recempleados\recemplaedosModel;
use App\Models\organizacion\catalogocategoriaModel;
use App\Models\capacitacion\monedaModel;
use App\Models\organizacion\catalogoviaticosModel;


class solicitudanticipoController extends Controller
{

    public function index()
    {
        $moneda = monedaModel::where('ACTIVO', 1)->get();
        $viatico = catalogoviaticosModel::where('ACTIVO', 1)->get();
        return view('RH.RecEmpleados.solicitudanticipovobo', compact('moneda', 'viatico'));
    }

    public function index2()
    {
        $moneda = monedaModel::where('ACTIVO', 1)->get();
        $viatico = catalogoviaticosModel::where('ACTIVO', 1)->get();
        return view('RH.RecEmpleados.solicitudanticipoaprobacion', compact('moneda', 'viatico'));
    }

    public function Tablasolicitudanticipovobo()
    {
        try {
                $tabla = recemplaedosModel::where('DAR_BUENO_ANTICIPO', 0)
                    ->whereIn('TIPO_SOLICITUD', [4])
                    ->orderBy('FECHA_SALIDA', 'asc')
                    ->get();

                foreach ($tabla as $value) {

                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_FORMULARIO_RECURSOS_EMPLEADOS . '" checked><span class="slider round"></span></label>';
                    $value->BTN_EDITAR = '<button type="button" class="btn btn-warning btn-custom rounded-pill EDITAR"><i class="bi bi-pencil-square"></i></button>';
                    $value->BTN_VISUALIZAR = '<button type="button" class="btn btn-primary btn-custom rounded-pill VISUALIZAR"><i class="bi bi-eye"></i></button>';

                    if ($value->ACTIVO == 0) {
                        $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" disabled class="ELIMINAR" data-id="' . $value->ID_FORMULARIO_RECURSOS_EMPLEADOS . '"><span class="slider round"></span></label>';
                    } else {
                        $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" disabled checked class="ELIMINAR" data-id="' . $value->ID_FORMULARIO_RECURSOS_EMPLEADOS . '"><span class="slider round"></span></label>';
                    }

                    if ($value->TIPO_SOLICITUD == 1) {
                        $value->TIPO_SOLICITUD_TEXTO = 'Aviso de ausencia y/o permiso';
                    } elseif ($value->TIPO_SOLICITUD == 2) {
                        $value->TIPO_SOLICITUD_TEXTO = 'Salida de almacén de materiales y/o equipos';
                    } elseif ($value->TIPO_SOLICITUD == 3) {
                        $value->TIPO_SOLICITUD_TEXTO = 'Solicitud de Vacaciones';
                    } elseif ($value->TIPO_SOLICITUD == 4) {
                        $value->TIPO_SOLICITUD_TEXTO = 'Solicitud de anticipo de gastos de viaje';
                    } else {
                        $value->TIPO_SOLICITUD_TEXTO = '---';
                    }

                    if ($value->DAR_BUENO_ANTICIPO == 0) {
                        $value->ESTADO_REVISION = '<span class="badge bg-warning text-dark">Revisar</span>';
                    } elseif ($value->DAR_BUENO_ANTICIPO == 1) {
                        $value->ESTADO_REVISION = '<span class="badge bg-success">✔</span>';
                    } elseif ($value->DAR_BUENO_ANTICIPO == 2) {
                        $value->ESTADO_REVISION = '<span class="badge bg-danger">✖</span>';
                    } else {
                        $value->ESTADO_REVISION = '<span class="badge bg-secondary">Sin estado</span>';
                    }

                    if ($value->ESTADO_APROBACION_ANTICIPO == 'Aprobada') {
                        $value->ESTATUS = '<span class="badge bg-success">Aprobado</span>';
                    } elseif ($value->ESTADO_APROBACION_ANTICIPO == 'Rechazada') {
                        $value->ESTATUS = '<span class="badge bg-danger">Rechazado</span>';
                    } else {
                        $value->ESTATUS = '<span class="badge bg-secondary">Sin estatus</span>';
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

    public function Tablasolicitudanticipoaprobacion()
    {
        try {


            $tabla = recemplaedosModel::where('DAR_BUENO_ANTICIPO', 1)
                ->whereIn('TIPO_SOLICITUD', [4])
                ->where(function ($query) {
                    $query->where('ESTADO_APROBACION_ANTICIPO', '!=', 'Rechazada')
                        ->orWhereNull('ESTADO_APROBACION_ANTICIPO');
                })
                ->where(function ($query) {
                    $query->whereNull('SUBIR_SOLICITUD_PDF')
                        ->orWhere('SUBIR_SOLICITUD_PDF', '!=', 'Sí');
                })
                ->orderBy('FECHA_SALIDA', 'asc')
                ->get();

            foreach ($tabla as $value) {
                $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" class="ELIMINAR" data-id="' . $value->ID_FORMULARIO_RECURSOS_EMPLEADOS . '" checked><span class="slider round"></span></label>';
                $value->BTN_EDITAR = '<button type="button" class="btn btn-warning btn-custom rounded-pill EDITAR"><i class="bi bi-pencil-square"></i></button>';
                $value->BTN_VISUALIZAR = '<button type="button" class="btn btn-primary btn-custom rounded-pill VISUALIZAR"><i class="bi bi-eye"></i></button>';

                if ($value->ACTIVO == 0) {
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" disabled class="ELIMINAR" data-id="' . $value->ID_FORMULARIO_RECURSOS_EMPLEADOS . '"><span class="slider round"></span></label>';
                } else {
                    $value->BTN_ELIMINAR = '<label class="switch"><input type="checkbox" disabled checked class="ELIMINAR" data-id="' . $value->ID_FORMULARIO_RECURSOS_EMPLEADOS . '"><span class="slider round"></span></label>';
                }

                if ($value->TIPO_SOLICITUD == 1) {
                    $value->TIPO_SOLICITUD_TEXTO = 'Aviso de ausencia y/o permiso';
                } elseif ($value->TIPO_SOLICITUD == 2) {
                    $value->TIPO_SOLICITUD_TEXTO = 'Salida de almacén de materiales y/o equipos';
                } elseif ($value->TIPO_SOLICITUD == 3) {
                    $value->TIPO_SOLICITUD_TEXTO = 'Solicitud de Vacaciones';
                } elseif ($value->TIPO_SOLICITUD == 4) {
                    $value->TIPO_SOLICITUD_TEXTO = 'Solicitud de anticipo de gastos de viaje';
                } else {
                    $value->TIPO_SOLICITUD_TEXTO = '---';
                }

                if ($value->DAR_BUENO_ANTICIPO == 0) {
                    $value->ESTADO_REVISION = '<span class="badge bg-warning text-dark">Revisar</span>';
                } elseif ($value->DAR_BUENO_ANTICIPO == 1) {
                    $value->ESTADO_REVISION = '<span class="badge bg-success">✔</span>';
                } elseif ($value->DAR_BUENO_ANTICIPO == 2) {
                    $value->ESTADO_REVISION = '<span class="badge bg-danger">✖</span>';
                } else {
                    $value->ESTADO_REVISION = '<span class="badge bg-secondary">Sin estado</span>';
                }

                if ($value->ESTADO_APROBACION_ANTICIPO == 'Aprobada') {
                    $value->ESTATUS = '<span class="badge bg-success">Aprobado</span>';

                    $value->DESCARGAR_FORMATOS = '<button class="btn btn-danger btn-custom rounded-pill pdf-button"  data-id="' . $value->ID_FORMULARIO_RECURSOS_EMPLEADOS . '" data-tipo="' . $value->TIPO_SOLICITUD . '" title="Descargar"><i class="bi bi-filetype-pdf"></i></button>';

                } elseif ($value->ESTADO_APROBACION_ANTICIPO == 'Rechazada') {
                    $value->ESTATUS = '<span class="badge bg-danger">Rechazado</span>';
                } else {
                    $value->ESTATUS = '<span class="badge bg-secondary">Sin estatus</span>';
                    $value->DESCARGAR_FORMATOS = '<button type="button" class="btn btn-secondary btn-custom rounded-pill " disabled><i class="bi bi-ban"></i></button>';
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


    public function generarSolicitudAnticipo($id)
    {
        $registro = recemplaedosModel::where('TIPO_SOLICITUD', 4)
            ->findOrFail($id);

        $moneda = DB::table('capacitacion_moneda')
            ->where('ID_MONEDA', $registro->MONEDA_ANTICIPO)
            ->value('TIPO_MONEDA');

        $tipoSolicitud = '';
        $totalConcepto = $registro->TOTAL_CONCEPTO ?? 0;
        $tasaCambio = $registro->TASA_CAMBIO ?? 0;
        $totalConversion = $registro->TOTAL_CONVERSION ?? 0;
        $cantidadSolicitada = $totalConcepto;
        $monedaSolicitud = $moneda ?? '';
        $esExtranjera = $registro->SOLICITUD_TIPO == 2;


        if ($registro->SOLICITUD_TIPO == 1) {
            $tipoSolicitud = 'Nacional';
            $cantidadSolicitada = $totalConcepto;
            $monedaSolicitud = $moneda ?? '';
        } elseif ($registro->SOLICITUD_TIPO == 2) {
            $tipoSolicitud = 'Extranjera';
            $cantidadSolicitada = $totalConversion;
            $monedaSolicitud = 'MXN';
        }


        $catalogoConceptos = DB::table('catalogo_viaticos')
            ->select(
                'ID_CATALOGO_VIATICO',
                'NOMBRE_CONCEPTO'
            )
            ->get()
            ->keyBy('ID_CATALOGO_VIATICO');


        $conceptosJson = $registro->CONCEPTOS_JSON;

        if (is_string($conceptosJson)) {

            $conceptosJson = json_decode($conceptosJson, true);
        }

        if (!is_array($conceptosJson)) {

            $conceptosJson = [];
        }


        $conceptos = [];


        foreach ($conceptosJson as $item) {

            if (strtoupper(trim($item['CHECK_MATERIAL'] ?? '')) !== 'SI') {

                continue;
            }

            $idConcepto = $item['CONCEPTO'] ?? null;
            $conceptoCatalogo = $catalogoConceptos->get($idConcepto);
            $nombreConcepto = $conceptoCatalogo ? $conceptoCatalogo->NOMBRE_CONCEPTO : 'Concepto no encontrado';


            $conceptos[] = [
                'id_concepto' => $idConcepto,
                'concepto' => $nombreConcepto,
                'tarifa' => $item['TARIFA'] ?? 0,
                'cantidad' => $item['CANTIDAD'] ?? 0,
                'total' => $item['TOTAL'] ?? 0,

            ];
        }

        $solicito = DB::table('usuarios')
            ->select(
                'EMPLEADO_NOMBRE',
                'EMPLEADO_APELLIDOPATERNO',
                'EMPLEADO_APELLIDOMATERNO'
            )
            ->where('ID_USUARIO', $registro->USUARIO_ID)
            ->first();

        $vobo = DB::table('usuarios')
            ->select(
                'EMPLEADO_NOMBRE',
                'EMPLEADO_APELLIDOPATERNO',
                'EMPLEADO_APELLIDOMATERNO'
            )
            ->where('ID_USUARIO', $registro->VO_BO_ANTICIPO_USUARIO_ID)
            ->first();

        $aprobo = DB::table('usuarios')
            ->select(
                'EMPLEADO_NOMBRE',
                'EMPLEADO_APELLIDOPATERNO',
                'EMPLEADO_APELLIDOMATERNO'
            )
            ->where('ID_USUARIO', $registro->APROBACION_ANTICIPO_USUARIO_ID)
            ->first();


        $nombre_solicito = $solicito
            ? trim("{$solicito->EMPLEADO_NOMBRE} {$solicito->EMPLEADO_APELLIDOPATERNO} {$solicito->EMPLEADO_APELLIDOMATERNO}")
            : '';

        $nombre_vobo = $vobo
            ? trim("{$vobo->EMPLEADO_NOMBRE} {$vobo->EMPLEADO_APELLIDOPATERNO} {$vobo->EMPLEADO_APELLIDOMATERNO}")
            : '';

        $nombre_aprobo = $aprobo
            ? trim("{$aprobo->EMPLEADO_NOMBRE} {$aprobo->EMPLEADO_APELLIDOPATERNO} {$aprobo->EMPLEADO_APELLIDOMATERNO}")
            : '';

        $data = [
            'fecha' => $registro->FECHA_SALIDA,
            'nombre_empleado' => $registro->SOLICITANTE_SALIDA,
            'cargo' => $registro->CARGO_ANTICIPO,
            'cantidad_solicitada' => $cantidadSolicitada,
            'moneda_solicitud' => $monedaSolicitud,
            'moneda' => $moneda ?? '',
            'total_concepto' => $totalConcepto,
            'tasa_cambio' => $tasaCambio,
            'total_conversion' => $totalConversion,
            'tipo_solicitud' => $tipoSolicitud,
            'motivo' => $registro->OBSERVACIONES_REC,
            'conceptos' => $conceptos,
            'total' => $esExtranjera ? $totalConversion : $totalConcepto,
            'nombre_solicito' => $nombre_solicito,
            'nombre_vobo' => $nombre_vobo,
            'nombre_aprobo' => $nombre_aprobo,
            'es_extranjera' => $esExtranjera,

        ];


        // ==========================================
        // GENERAR Y DESCARGAR PDF
        // ==========================================

        return Pdf::loadView('pdf.solicitudanticipo', $data)
            ->setPaper('letter', 'portrait')
            ->download('PS-RH-FO-20 Solicitud de anticipo de gastos de viaje.pdf');
    }

    public function store(Request $request)
    {
        try {
            switch (intval($request->api)) {
              

                case 1:
                    if ($request->ID_FORMULARIO_RECURSOS_EMPLEADOS == 0) {
                        DB::statement('ALTER TABLE formulario_recempleados AUTO_INCREMENT=1;');

                        $materialesJson = is_string($request->MATERIALES_JSON)
                            ? $request->MATERIALES_JSON
                            : json_encode($request->MATERIALES_JSON, JSON_UNESCAPED_UNICODE);

                        $mrs = recemplaedosModel::create(array_merge(
                            $request->except(['MATERIALES_JSON']),
                            [
                                'USUARIO_ID' => auth()->user()->ID_USUARIO,
                                'CURP' => auth()->user()->CURP,
                                'MATERIALES_JSON' => $materialesJson
                            ]
                        ));

                        return response()->json([
                            'code' => 1,
                            'mr' => $mrs
                        ]);
                    } else {
                        if (isset($request->ELIMINAR)) {
                            $estado = $request->ELIMINAR == 1 ? 0 : 1;
                            recemplaedosModel::where('ID_FORMULARIO_RECURSOS_EMPLEADOS', $request->ID_FORMULARIO_RECURSOS_EMPLEADOS)->update(['ACTIVO' => $estado]);
                            return response()->json([
                                'code' => 1,
                                'mr' => $estado == 0 ? 'Desactivada' : 'Activada'
                            ]);
                        } else {
                            $mrs = recemplaedosModel::find($request->ID_FORMULARIO_RECURSOS_EMPLEADOS);
                            if ($mrs) {
                                $datos = $request->except(['USUARIO_ID', 'CURP']);
                                if (isset($datos['MATERIALES_JSON'])) {
                                    $datos['MATERIALES_JSON'] = is_string($datos['MATERIALES_JSON'])
                                        ? $datos['MATERIALES_JSON']
                                        : json_encode($datos['MATERIALES_JSON'], JSON_UNESCAPED_UNICODE);
                                }
                                $datos['VO_BO_ANTICIPO_USUARIO_ID'] = auth()->user()->ID_USUARIO;
                                $mrs->update($datos);
                                return response()->json([
                                    'code' => 1,
                                    'mr' => 'Actualizada'
                                ]);
                            }

                            return response()->json([
                                'code' => 0,
                                'msj' => 'MR no encontrada'
                            ], 404);
                        }
                    }
                    break;

                case 2:
                    if ($request->ID_FORMULARIO_RECURSOS_EMPLEADOS == 0) {
                        DB::statement('ALTER TABLE formulario_recempleados AUTO_INCREMENT=1;');

                        $materialesJson = is_string($request->MATERIALES_JSON)
                            ? $request->MATERIALES_JSON
                            : json_encode($request->MATERIALES_JSON, JSON_UNESCAPED_UNICODE);

                        $mrs = recemplaedosModel::create(array_merge(
                            $request->except(['MATERIALES_JSON', 'SOLICITUD_ANTICIPO_PDF']),
                            [
                                'USUARIO_ID' => auth()->user()->ID_USUARIO,
                                'CURP' => auth()->user()->CURP,
                                'MATERIALES_JSON' => $materialesJson
                            ]
                        ));

                        if ($request->hasFile('SOLICITUD_ANTICIPO_PDF')) {
                            $documento = $request->file('SOLICITUD_ANTICIPO_PDF');
                            $curp = auth()->user()->CURP;
                            $idDocumento = $mrs->ID_FORMULARIO_RECURSOS_EMPLEADOS;
                            $nombreArchivo = preg_replace('/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u', '_', pathinfo($documento->getClientOriginalName(), PATHINFO_FILENAME))
                                . '.' . $documento->getClientOriginalExtension();
                            $rutaCarpeta = 'reclutamiento/' . $curp . '/Formatos de solicitud/' . $idDocumento;
                            $rutaCompleta = $documento->storeAs($rutaCarpeta, $nombreArchivo);
                            $mrs->SOLICITUD_ANTICIPO_PDF = $rutaCompleta;
                            $mrs->save();
                        }

                        return response()->json([
                            'code' => 1,
                            'mr' => $mrs
                        ]);
                    } else {
                        if (isset($request->ELIMINAR)) {
                            $estado = $request->ELIMINAR == 1 ? 0 : 1;
                            recemplaedosModel::where('ID_FORMULARIO_RECURSOS_EMPLEADOS', $request->ID_FORMULARIO_RECURSOS_EMPLEADOS)->update(['ACTIVO' => $estado]);
                            return response()->json([
                                'code' => 1,
                                'mr' => $estado == 0 ? 'Desactivada' : 'Activada'
                            ]);
                        } else {
                            $mrs = recemplaedosModel::find($request->ID_FORMULARIO_RECURSOS_EMPLEADOS);

                            if ($mrs) {
                                $datos = $request->except(['USUARIO_ID', 'CURP', 'SOLICITUD_ANTICIPO_PDF']);

                                if (isset($datos['MATERIALES_JSON'])) {
                                    $datos['MATERIALES_JSON'] = is_string($datos['MATERIALES_JSON'])
                                        ? $datos['MATERIALES_JSON']
                                        : json_encode($datos['MATERIALES_JSON'], JSON_UNESCAPED_UNICODE);
                                }

                                if (empty($mrs->APROBACION_ANTICIPO_USUARIO_ID)) {
                                    $datos['APROBACION_ANTICIPO_USUARIO_ID'] = auth()->user()->ID_USUARIO;
                                } else {
                                    unset($datos['APROBACION_ANTICIPO_USUARIO_ID']);
                                }

                                $mrs->update($datos);

                                if ($request->hasFile('SOLICITUD_ANTICIPO_PDF')) {
                                    if ($mrs->SOLICITUD_ANTICIPO_PDF && Storage::exists($mrs->SOLICITUD_ANTICIPO_PDF)) {
                                        Storage::delete($mrs->SOLICITUD_ANTICIPO_PDF);
                                    }

                                    $documento = $request->file('SOLICITUD_ANTICIPO_PDF');
                                    $curp = $mrs->CURP;
                                    $idDocumento = $mrs->ID_FORMULARIO_RECURSOS_EMPLEADOS;

                                    $nombreArchivo = preg_replace('/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\-]/u', '_', pathinfo($documento->getClientOriginalName(), PATHINFO_FILENAME))
                                        . '.' . $documento->getClientOriginalExtension();

                                    $rutaCarpeta = 'reclutamiento/' . $curp . '/Formatos de solicitud/' . $idDocumento;
                                    $rutaCompleta = $documento->storeAs($rutaCarpeta, $nombreArchivo);

                                    $mrs->SOLICITUD_ANTICIPO_PDF = $rutaCompleta;
                                    $mrs->save();
                                }

                                return response()->json([
                                    'code' => 1,
                                    'mr' => 'Actualizada'
                                ]);
                            }

                            return response()->json([
                                'code' => 0,
                                'msj' => 'MR no encontrada'
                            ], 404);
                        }
                    }
                    break;

                case 4:
                    if ($request->ID_FORMULARIO_RECURSOS_EMPLEADOS == 0) {
                        DB::statement('ALTER TABLE formulario_recempleados AUTO_INCREMENT=1;');

                        $materialesJson = is_string($request->MATERIALES_JSON)
                            ? $request->MATERIALES_JSON
                            : json_encode($request->MATERIALES_JSON, JSON_UNESCAPED_UNICODE);

                        $mrs = recemplaedosModel::create(array_merge(
                            $request->except(['MATERIALES_JSON']),
                            [
                                'USUARIO_ID' => auth()->user()->ID_USUARIO,
                                'CURP' => auth()->user()->CURP,
                                'MATERIALES_JSON' => $materialesJson
                            ]
                        ));

                        return response()->json([
                            'code' => 1,
                            'mr' => $mrs
                        ]);
                    } else {
                        if (isset($request->ELIMINAR)) {
                            $estado = $request->ELIMINAR == 1 ? 0 : 1;
                            recemplaedosModel::where('ID_FORMULARIO_RECURSOS_EMPLEADOS', $request->ID_FORMULARIO_RECURSOS_EMPLEADOS)->update(['ACTIVO' => $estado]);
                            return response()->json([
                                'code' => 1,
                                'mr' => $estado == 0 ? 'Desactivada' : 'Activada'
                            ]);
                        } else {
                            $mrs = recemplaedosModel::find($request->ID_FORMULARIO_RECURSOS_EMPLEADOS);
                            if ($mrs) {
                                $datos = $request->except(['USUARIO_ID', 'CURP']);

                                if (isset($datos['MATERIALES_JSON'])) {
                                    $datos['MATERIALES_JSON'] = is_string($datos['MATERIALES_JSON'])
                                        ? $datos['MATERIALES_JSON']
                                        : json_encode($datos['MATERIALES_JSON'], JSON_UNESCAPED_UNICODE);
                                }
                                $datos['APROBACION_ANTICIPO_USUARIO_ID'] = auth()->user()->ID_USUARIO;
                                $mrs->update($datos);

                                return response()->json([
                                    'code' => 1,
                                    'mr' => 'Actualizada'
                                ]);
                            }

                            return response()->json([
                                'code' => 0,
                                'msj' => 'MR no encontrada'
                            ], 404);
                        }
                    }
                    break;

                default:
                    return response()->json([
                        'code' => 1,
                        'msj' => 'Api no encontrada'
                    ]);
            }
        } catch (Exception $e) {
            Log::error("Error al guardar  " . $e->getMessage());
            return response()->json([
                'code' => 0,
                'error' => 'Error al guardar la MR'
            ], 500);
        }
    }







    





}
