<?php

namespace App\Http\Controllers\notificacion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Artisan;
use Exception;
use Illuminate\Support\Facades\Storage;

use Illuminate\Support\Facades\Auth;

use Carbon\Carbon;

use DB;


use App\Models\requisicionmaterial\mrModel;
use App\Models\recempleados\recemplaedosModel;
use App\Models\paginaweb\ContactoPaginaWeb;
use App\Models\proveedor\facturacionModel;
use App\Models\proveedor\relacionpagosModel;




// BITACORA


use App\Models\HojaTrabajo;

class notificacionController extends Controller
{



    public function notificaciones()
    {
        try {
            $usuario = Auth::user();
            $idUsuario = $usuario->ID_USUARIO;

            $roles = $usuario->roles()->pluck('NOMBRE_ROL')->toArray();

            $categoriasLideradas = DB::table('lideres_categorias as lc')
                ->join('catalogo_categorias as cc', 'cc.ID_CATALOGO_CATEGORIA', '=', 'lc.LIDER_ID')
                ->whereIn('cc.NOMBRE_CATEGORIA', $roles)
                ->pluck('lc.CATEGORIA_ID')
                ->toArray();

            $usuariosACargo = DB::table('asignar_rol')
                ->whereIn('NOMBRE_ROL', function ($query) use ($categoriasLideradas) {
                    $query->select('NOMBRE_CATEGORIA')
                        ->from('catalogo_categorias')
                        ->whereIn('ID_CATALOGO_CATEGORIA', $categoriasLideradas);
                })
                ->pluck('USUARIO_ID')
                ->toArray();

            if (in_array('Director', $roles)) {

                $usuariosSinLider = DB::table('asignar_rol as ar')
                    ->leftJoin('catalogo_categorias as cc', 'cc.NOMBRE_CATEGORIA', '=', 'ar.NOMBRE_ROL')
                    ->leftJoin('lideres_categorias as lc', 'lc.CATEGORIA_ID', '=', 'cc.ID_CATALOGO_CATEGORIA')
                    ->whereNull('lc.LIDER_ID')
                    ->pluck('ar.USUARIO_ID')
                    ->toArray();

                $usuariosACargo = array_merge($usuariosACargo, $usuariosSinLider);
            }

            $usuariosACargo = array_unique($usuariosACargo);


            /**
             * 1 NOTIFICACIONES DE Vo.Bo RECURSOS EMPLEADOS 
             */

            $badgeVoBo = "<span style='
            background-color:#f4c542;
            color:black;
            padding:3px 8px;
            border-radius:6px;
            font-size:11px;
            font-weight:bold;
            display:inline-block;
            '>Vo.Bo</span>";

            $notiVoBo = recemplaedosModel::whereIn('USUARIO_ID', $usuariosACargo)
                ->where('DAR_BUENO', 0)
                ->whereIn('TIPO_SOLICITUD', [1, 3])
                ->orderBy('FECHA_SALIDA', 'desc')
                ->get()
                ->map(function ($n) use ($badgeVoBo) {
                    return [
                        'titulo'        => $this->textoTipoSolicitud($n->TIPO_SOLICITUD),
                        'detalle'       => $n->SOLICITANTE_SALIDA ?? 'Sin nombre',
                        'fecha'         => 'Fecha solicitud: ' . $n->FECHA_SALIDA,
                        'estatus_badge' => $badgeVoBo,
                        'link'          => url('/solicitudesvobo')
                    ];
                });


                /**
                 * 2 NOTIFICACIONES AUTORIZAR RECURSOS EMPLEADOS (TIPOS 1 y 3)
                 */

                $autorizadores = [1,2,3];
                $notiAutorizar = collect([]);

                if (in_array($idUsuario, $autorizadores)) {

                    $badgeAutorizar = "<span style='
                    background-color:#3a87ad;
                    color:white;
                    padding:3px 8px;
                    border-radius:6px;
                    font-size:11px;
                    font-weight:bold;
                    display:inline-block;
                    '>Aprobar</span>";

                    $notiAutorizar = recemplaedosModel::where('DAR_BUENO', 1)
                        ->whereIn('TIPO_SOLICITUD', [1, 3])

                        ->where(function ($q) {
                            $q->whereNull('ESTADO_APROBACION')
                                ->orWhereNotIn('ESTADO_APROBACION', ['Aprobada', 'Rechazada']);
                        })

                        ->where(function ($q) use ($idUsuario, $autorizadores) {
                            $q->whereNull('JEFE_ID')
                                ->orWhereNotIn('JEFE_ID', $autorizadores)
                                ->orWhere('JEFE_ID', '!=', $idUsuario);
                        })

                        ->orderBy('FECHA_SALIDA', 'desc')
                        ->get()
                        ->map(function ($n) use ($badgeAutorizar) {

                            return [
                                'titulo'        => $this->textoTipoSolicitud($n->TIPO_SOLICITUD),
                                'detalle'       => $n->SOLICITANTE_SALIDA ?? 'Sin nombre',
                                'fecha'         => 'Fecha solicitud: ' . $n->FECHA_SALIDA,
                                'estatus_badge' => $badgeAutorizar,
                                'link'          => url('/solicitudesaprobaciones')
                            ];
                        });
                }


                /**
                 * 3 NOTIFICACIONES AUTORIZAR (TIPO 2 – SALIDA DE ALMACÉN)
                 */
                $notiTipo2 = collect([]);

                if (in_array($idUsuario, $autorizadores)) {

                    $badgeSalida = "<span style='
                    background-color:#3a87ad;
                    color:white;
                    padding:3px 8px;
                    border-radius:6px;
                    font-size:11px;
                    font-weight:bold;
                    display:inline-block;
                '>Aprobar</span>";

                    $notiTipo2 = recemplaedosModel::where('TIPO_SOLICITUD', 2)

                        ->where(function ($query) {
                            $query->whereNull('ESTADO_APROBACION')
                                ->orWhereNotIn('ESTADO_APROBACION', ['Aprobada', 'Rechazada']);
                        })

                        ->orderBy('FECHA_SALIDA', 'desc')
                        ->get()
                        ->map(function ($n) use ($badgeSalida) {
                            return [
                                'titulo'        => 'Aprobar salida de almacén',
                                'detalle'       => $n->SOLICITANTE_SALIDA ?? 'Sin nombre',
                                'fecha'         => 'Fecha solicitud: ' . $n->FECHA_SALIDA,
                                'estatus_badge' => $badgeSalida,
                                'link'          => url('/aprobacionalmacen')
                            ];
                        });
                }


                /**
                 * 4 NOTIFICACIONES – ENTREGA (Solo cuando solicitud tipo 2 aprobada)
                 */
            

                $notiEntrega = collect([]);

                $usuariosQuePuedenEntregar = [1,3,10];

                if (in_array($idUsuario, $usuariosQuePuedenEntregar)) {

                    $badgeEntrega = "<span style='
                        background-color:#ff9800;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                    '>Entregar</span>";

                    $notiEntrega = recemplaedosModel::where('TIPO_SOLICITUD', 2)
                        ->where('ESTADO_APROBACION', 'Aprobada')

                        ->where(function ($q) {
                            $q->whereNull('FINALIZAR_SOLICITUD_ALMACEN')
                                ->orWhere('FINALIZAR_SOLICITUD_ALMACEN', '!=', 1);
                        })

                        ->where('USUARIO_ID', '!=', $idUsuario)

                        ->orderBy('FECHA_SALIDA', 'desc')
                        ->get()
                        ->map(function ($n) use ($badgeEntrega) {
                            return [
                                'titulo'        => 'Salida de almacén',
                                'detalle'       => $n->SOLICITANTE_SALIDA ?? 'Sin nombre',
                                'fecha'         => 'Fecha solicitud: ' . $n->FECHA_SALIDA,
                                'estatus_badge' => $badgeEntrega,
                                'link'          => url('/salidaalmacen')
                            ];
                        });
                }


                /**
                 * 5 NOTIFICACIONES DE Vo.Bo MR 
                 */

                $badgeVoBoMR = "<span style='
                background-color:#f4c542;
                color:black;
                padding:3px 8px;
                border-radius:6px;
                font-size:11px;
                font-weight:bold;
                display:inline-block;
                '>Vo.Bo</span>";

                $notiVoBoMR = mrModel::whereIn('USUARIO_ID', $usuariosACargo)
                    ->where('DAR_BUENO', 0)
                    ->orderBy('FECHA_SOLICITUD_MR', 'desc')
                    ->get()
                    ->map(function ($n) use ($badgeVoBoMR) {
                        return [
                            'titulo' => 'Vo.Bo MR: ' . $n->NO_MR,
                            'detalle'       => $n->SOLICITANTE_MR ?? 'Sin nombre',
                            'fecha'         => 'Fecha solicitud: ' . $n->FECHA_SOLICITUD_MR,
                            'estatus_badge' => $badgeVoBoMR,
                            'link'          => url('/requisicionmaterialeslideres')
                        ];
                    });



                /**
                 * 6 NOTIFICACIONES DE AUTORIZAR MR  
                 */

                $autorizadores = [1,2, 3];
                $notiAutorizarMR = collect([]);

                if (in_array($idUsuario, $autorizadores)) {

                    $badgeAutorizarMR = "<span style='
                    background-color:#3a87ad;
                    color:white;
                    padding:3px 8px;
                    border-radius:6px;
                    font-size:11px;
                    font-weight:bold;
                    display:inline-block;
                    '>Aprobar</span>";

                    $notiAutorizarMR = mrModel::where('DAR_BUENO', 1)
                        ->where(function ($q) {
                            $q->whereNull('ESTADO_APROBACION')
                                ->orWhereNotIn('ESTADO_APROBACION', ['Aprobada', 'Rechazada']);
                        })

                        ->where(function ($q) use ($idUsuario, $autorizadores) {
                            $q->whereNull('JEFEINMEDIATO_ID')
                                ->orWhereNotIn('JEFEINMEDIATO_ID', $autorizadores)
                                ->orWhere('JEFEINMEDIATO_ID', '!=', $idUsuario);
                        })

                        ->orderBy('FECHA_SOLICITUD_MR', 'desc')
                        ->get()
                        ->map(function ($n) use ($badgeAutorizarMR) {

                            return [
                                'titulo' => 'Aprobar MR:<br> ' . $n->NO_MR,
                                'detalle'       => $n->SOLICITANTE_MR ?? 'Sin nombre',
                                'fecha'         => 'Fecha solicitud: ' . $n->FECHA_SOLICITUD_MR,
                                'estatus_badge' => $badgeAutorizarMR,
                                'link'          => url('/requisicionmaterialesaprobacion')
                            ];
                        });
                }


                /**
                 * 7 NOTIFICACIONES – MR PENDIENTE EN BITÁCORA 
                 */

                $notiBitacoraMR = collect([]);

                $usuariosMR = [1,3];

                if (in_array($idUsuario, $usuariosMR)) {

                    $badgeMR = "<span style='
                        background-color:#ff9800;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                        '>Pendiente</span>";

                    $notiBitacoraMR = mrModel::where('ESTADO_APROBACION', 'Aprobada')

                        ->whereNotIn('NO_MR', function ($q) {
                            $q->select('NO_MR')->from('hoja_trabajo');
                        })

                        ->orderBy('FECHA_SOLICITUD_MR', 'desc')
                        ->get()
                        ->map(function ($n) use ($badgeMR) {

                            return [
                                'titulo'        => 'Tienes una MR en la Bitácora:' . $n->NO_MR,
                                'detalle'       => $n->SOLICITANTE_MR ?? 'Sin nombre',
                                'fecha'         => 'Fecha solicitud: ' . $n->FECHA_SOLICITUD_MR,
                                'estatus_badge' => $badgeMR,
                                'link'          => url('/bitacora')
                            ];
                        });
                }



                /**
                 * 8 NOTIFICACIONES – APROBACION DE MR (BITACORA)
                 */
            
                $notiVerificacionMR = collect([]);

                $usuariosVerificacion = [1,2];

                if (in_array($idUsuario, $usuariosVerificacion)) {

                    $badgeVerif = "<span style='
                        background-color:#3a87ad;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                    '>Aprobar</span>";

                    $listaMR = HojaTrabajo::select('NO_MR')
                        ->where('SOLICITAR_VERIFICACION', 'Sí')
                        ->groupBy('NO_MR')
                        ->get();

                    $notiVerificacionMR = $listaMR->filter(function ($mr) {

                        $registros = HojaTrabajo::where('NO_MR', $mr->NO_MR)->get();

                    
                        $todosRequierenMatriz = $registros->every(function ($item) {
                            return $item->REQUIERE_MATRIZ === "Sí";
                        });
                        if ($todosRequierenMatriz) return false;

                    
                        $todosFinalizados = $registros->every(function ($item) {
                            return in_array($item->ESTADO_APROBACION, ['Aprobada', 'Rechazada']);
                        });
                        if ($todosFinalizados) return false;


                        $pendienteSinMatriz = $registros->contains(function ($item) {
                            return
                                $item->SOLICITAR_VERIFICACION === "Sí" &&
                                ($item->REQUIERE_MATRIZ !== "Sí" || $item->REQUIERE_MATRIZ === null) &&
                                !in_array($item->ESTADO_APROBACION, ['Aprobada', 'Rechazada']);
                        });

                        if ($pendienteSinMatriz) {
                            return true;
                        }

                    
                        $regSinMatriz = $registros->filter(function ($item) {
                            return $item->REQUIERE_MATRIZ !== "Sí" || $item->REQUIERE_MATRIZ === null;
                        });

                        if ($regSinMatriz->count() > 0) {
                            $sinMatrizFinalizados = $regSinMatriz->every(function ($item) {
                                return in_array($item->ESTADO_APROBACION, ['Aprobada', 'Rechazada']);
                            });

                            if ($sinMatrizFinalizados) return false;
                        }

                        return false; 
                    })

                        ->map(function ($mr) use ($badgeVerif) {

                            $registro = HojaTrabajo::where('NO_MR', $mr->NO_MR)->first();

                            return [
                                'titulo'        => 'Aprobar bitácora MR:<br> ' . $mr->NO_MR,
                                'detalle'       => 'Solicitud de aprobación',
                                'fecha'         => 'Fecha solicitud: ' . ($registro->FECHA_VERIFICACION ?? ''),
                                'estatus_badge' => $badgeVerif,
                                'link'          => url('/bitacora')
                            ];
                        });
                }


                /**
                 * 9  NOTIFICACIONES DE MATRIZ COMPARATIVA 
                 */
            
                $notiMatrizComparativa = collect([]);

                $usuariosMatriz = [1, 3];

                if (in_array($idUsuario, $usuariosMatriz)) {

                    $badgeMatriz = "<span style='
                        background-color:#ff9800;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                    '>Pendiente</span>";

                    $registros = DB::table('formulario_matrizcomparativa')
                        ->select('NO_MR', 'SOLICITAR_VERIFICACION', 'created_at')
                        ->orderBy('created_at', 'desc')
                        ->get()
                        ->groupBy('NO_MR'); 

                    $notiMatrizComparativa = collect($registros)->filter(function ($group) {

                        $yaSolicitada = collect($group)->contains(function ($item) {
                            return $item->SOLICITAR_VERIFICACION === "Sí";
                        });

                        return !$yaSolicitada;
                    })->map(function ($group) use ($badgeMatriz) {

                        $mr = $group->first();

                        return [
                            'titulo'        => 'Matriz comparativa: <br>' . $mr->NO_MR,
                            'detalle'       => 'Pendiente por realizar',
                            'fecha'         => date('Y-m-d', strtotime($mr->created_at)),
                            'fecha_sort'    => date('Y-m-d H:i:s', strtotime($mr->created_at)),
                            'estatus_badge' => $badgeMatriz,
                            'link'          => url('/matrizcomparativa')
                        ];
                    });
                }

                /**
                 * 10 NOTIFICACIONES – PARA APROBAR MATRIZ
                 * 
                 */
            
                $notiAprobarMatriz = collect([]);

                $usuariosAprobadoresVerif = [1, 2];

                if (in_array($idUsuario, $usuariosAprobadoresVerif)) {

                    $badgeVerificacion = "<span style='
                        background-color:#3a87ad;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                    '>Aprobar</span>";

                    $registros = DB::table('formulario_matrizcomparativa')
                        ->select('NO_MR', 'SOLICITAR_VERIFICACION', 'ESTADO_APROBACION', 'FECHA_SOLCITIUD')
                        ->orderBy('FECHA_SOLCITIUD', 'desc')
                        ->get()
                        ->groupBy('NO_MR');

                    $notiAprobarMatriz = collect($registros)->filter(function ($group) {

                        $solicitoVerificacion = collect($group)->contains(function ($item) {
                            return $item->SOLICITAR_VERIFICACION === "Sí";
                        });

                        if (!$solicitoVerificacion) return false;

                        $finalizados = collect($group)->every(function ($item) {
                            return in_array($item->ESTADO_APROBACION, ['Aprobada', 'Rechazada']);
                        });

                        if ($finalizados) return false;

                        return true;
                    })->map(function ($group) use ($badgeVerificacion) {

                        $mr = $group->first();

                        return [
                            'titulo'        => 'Aprobar de matriz comparativa:' . $mr->NO_MR,
                            'detalle'       => 'Solicitud de aprobación',
                            'fecha'         => 'Fecha solicitud: ' . ($mr->FECHA_SOLCITIUD ?? ''),
                            'estatus_badge' => $badgeVerificacion,
                            'link'          => url('/matrizaprobacion')
                        ];
                    });
                }


                /**
                 * 11 NOTIFICACIONES – PARA ORDEN DE COMPRA
                 * 
                 */

                $notiOrdencompra = collect([]);

                $usuariosPO = [1, 3];

                if (in_array($idUsuario, $usuariosPO)) {

                    $badgePO = "<span style='
                        background-color:#ff9800;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                        '>Pendiente</span>";

                    $registros = DB::table('formulario_ordencompra')
                        ->select('NO_PO', 'SOLICITAR_AUTORIZACION', 'created_at')
                        ->orderBy('created_at', 'desc')
                        ->get()
                        ->groupBy('NO_PO');

                    $notiOrdencompra = collect($registros)->filter(function ($group) {

                        $yaSolicitadapo = collect($group)->contains(function ($item) {
                            return $item->SOLICITAR_AUTORIZACION === "Sí";
                        });

                        return !$yaSolicitadapo;
                    })->map(function ($group) use ($badgePO) {

                        $mr = $group->first();

                        return [
                            'titulo'        => 'Orden de compra:<br>' . $mr->NO_PO,
                            'detalle'       => 'Pendiente por realizar',
                            'fecha'         => date('Y-m-d', strtotime($mr->created_at)),
                            'fecha_sort'    => date('Y-m-d H:i:s', strtotime($mr->created_at)),
                            'estatus_badge' => $badgePO,
                            'link'          => url('/ordencompra')
                        ];
                    });
                }





                /**
                 * 12 NOTIFICACIONES – PARA APROBAR ORDEN DE COMPRA
                 */

                $notiAprobarPO = collect([]);

                $usuariosAprobadoresPO = [1, 2];

                if (in_array($idUsuario, $usuariosAprobadoresPO)) {

                    $badgeVerificacionPo = "<span style='
                        background-color:#3a87ad;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                        '>Aprobar</span>";

                    $registros = DB::table('formulario_ordencompra')
                        ->select('NO_PO', 'SOLICITAR_AUTORIZACION', 'ESTADO_APROBACION', 'FECHA_SOLCITIUD')
                        ->orderBy('FECHA_SOLCITIUD', 'desc')
                        ->get()
                        ->groupBy('NO_PO');

                    $notiAprobarPO = collect($registros)->filter(function ($group) {

                        $solicitoVerificacionPo = collect($group)->contains(function ($item) {
                            return $item->SOLICITAR_AUTORIZACION === "Sí";
                        });

                        if (!$solicitoVerificacionPo) return false;

                        $finalizados = collect($group)->every(function ($item) {
                            return in_array($item->ESTADO_APROBACION, ['Aprobada', 'Rechazada']);
                        });

                        if ($finalizados) return false;

                        return true;
                    })->map(function ($group) use ($badgeVerificacionPo) {

                        $mr = $group->first();

                        return [
                            'titulo'        => 'Aprobar PO:<br>' . $mr->NO_PO,
                            'detalle'       => 'Solicitud de aprobación',
                            'fecha'         => 'Fecha solicitud: ' . ($mr->FECHA_SOLCITIUD ?? ''),
                            'estatus_badge' => $badgeVerificacionPo,
                            'link'          => url('/ordencompraaprobacion')
                        ];
                    });
                }


                /**
                 * 13 NOTIFICACIONES – Vo.Bo USUARIO BITACORA GR
                 * 
                 */
                $notiVoboGR = collect([]);

                $badgeVoBoGR = "<span style='
                    background-color:#f4c542;
                    color:black;
                    padding:3px 8px;
                    border-radius:6px;
                    font-size:11px;
                    font-weight:bold;
                    display:inline-block;
                '>Vo.Bo</span>";

                $notiVoboGR = DB::table('formulario_bitacoragr')
                    ->where('USUARIO_ID', $idUsuario)

                    ->where('MANDAR_USUARIO_VOBO', 'Sí')

                    ->where(function ($q) {
                        $q->whereNull('VO_BO_USUARIO')
                            ->orWhereNotIn('VO_BO_USUARIO', ['Aprobada', 'Rechazada']);
                    })

                    ->orderBy('CREATED_AT', 'desc')
                    ->get()
                    ->map(function ($gr) use ($badgeVoBoGR) {

                        return [
                            'titulo'        => 'Vo.Bo GR: ' . $gr->NO_RECEPCION,
                            'detalle'       => 'Pendiente de Vo.Bo del usuario',
                            'fecha'         => 'Fecha: ' . date('Y-m-d', strtotime($gr->CREATED_AT)),
                            'fecha_sort'    => date('Y-m-d H:i:s', strtotime($gr->CREATED_AT)),
                            'estatus_badge' => $badgeVoBoGR,
                            'link'          => url('/vobogrusuario')
                        ];
                    });


            /**
             * 14 NOTIFICACIÓN – ACTUALIZACIÓN DE DOCUMENTOS
             */



            // $notiActualizacionDocs = collect([]);

            // $curpUsuario = $usuario->CURP ?? null;

            // if ($curpUsuario) {

            //     $tieneContratacion = DB::table('formulario_contratacion')
            //         ->where('CURP', $curpUsuario)
            //         ->where('ACTIVO', 1)
            //         ->exists();

            //     if ($tieneContratacion) {

            //         $ultimaFecha = DB::table('fechas_actualizaciondocs')
            //             ->where('ACTIVO', 1)
            //             ->orderByDesc('ID_ACTUALIZACION_DOCUMENTOS')
            //             ->first();

            //         if ($ultimaFecha) {

            //             $tiposRequeridos = json_decode($ultimaFecha->TIPO_DOCUMENTO, true);

            //             if (!empty($tiposRequeridos)) {

            //                 $documentosUsuario = DB::table('documentos_soporte_contratacion')
            //                     ->where('CURP', $curpUsuario)
            //                     ->whereIn('TIPO_DOCUMENTO', $tiposRequeridos)
            //                     ->get();

            //                 if ($documentosUsuario->count() > 0) {

            //                     $faltanDocumentos = false;

            //                     foreach ($documentosUsuario as $doc) {

            //                         $existeActualizacion = DB::table('documento_actualizados')
            //                             ->where('DOCUMENTOS_ID', $doc->ID_DOCUMENTO_SOPORTE)
            //                             ->where('ACTIVO', 1)
            //                             ->whereBetween('created_at', [
            //                                 $ultimaFecha->FECHA_INICIO,
            //                                 $ultimaFecha->FECHA_FIN
            //                             ])
            //                             ->exists();

            //                         if (!$existeActualizacion) {
            //                             $faltanDocumentos = true;
            //                             break;
            //                         }
            //                     }

            //                     if ($faltanDocumentos) {

            //                         $badgeDocs = "<span style='
            //                 background-color:#d9534f;
            //                 color:white;
            //                 padding:3px 8px;
            //                 border-radius:6px;
            //                 font-size:11px;
            //                 font-weight:bold;
            //                 display:inline-block;
            //                 '>Importante</span>";

            //                         $notiActualizacionDocs = collect([
            //                             [
            //                                 'titulo'        => 'Actualización de documentos',
            //                                 'detalle'       => 'Periodo: ' . $ultimaFecha->FECHA_INICIO . ' al ' . $ultimaFecha->FECHA_FIN,
            //                                 'fecha'         => 'Vigencia hasta: ' . $ultimaFecha->FECHA_FIN,
            //                                 'fecha_sort'    => $ultimaFecha->FECHA_FIN,
            //                                 'estatus_badge' => $badgeDocs,
            //                                 'link'          => url('/expediente')
            //                             ]
            //                         ]);
            //                     }
            //                 }
            //             }
            //         }
            //     }
            // }


            /**
             * 15 NOTIFICACIONES – MENSAJES PÁGINA WEB
             */

                $notiPaginaWeb = collect([]);

                $usuariosPaginaWeb = [1, 2, 3];

                if (in_array($idUsuario, $usuariosPaginaWeb)) {

                    $badgePaginaWeb = "<span style='
                        background-color:#ff9800;
                        color:white;
                        padding:3px 8px;
                        border-radius:6px;
                        font-size:11px;
                        font-weight:bold;
                        display:inline-block;
                    '>Pendiente</span>";

                    $notiPaginaWeb = ContactoPaginaWeb::whereNull('SOLICITUD_ATENDIDA')
                        ->orderBy('created_at', 'desc')
                        ->get()
                        ->map(function ($n) use ($badgePaginaWeb) {
                            return [
                                'titulo'        => 'Mensaje página web',
                                'detalle'       => $n->NOMBRE ?? 'Sin nombre',
                                'fecha'         => 'Fecha solicitud: ' . \Carbon\Carbon::parse($n->created_at)->format('Y-m-d'),
                                'fecha_sort'    => $n->created_at,
                                'estatus_badge' => $badgePaginaWeb,
                                'link'          => url('/mensajespaginaweb') 
                            ];
                        });
                }


                /**
                 * 16. NOTIFICACIONES - FACTURAS POR REVISAR
                 */
            
                $notiFacturas = collect([]);

                $usuariosFacturacion = [1, 3, 6];

                if (in_array($idUsuario, $usuariosFacturacion)) {

                $badgeFactura = "<span style='
                background-color:#17a2b8;
                color:white;
                padding:3px 8px;
                border-radius:6px;
                font-size:11px;
                font-weight:bold;
                display:inline-block;
                '>Facturación</span>";

                $notiFacturas = DB::table('formulario_facturasproveedores as cp')
                    ->leftJoin('formulario_altaproveedor as fa', 'cp.RFC_PROVEEDOR', '=', 'fa.RFC_ALTA')
                    ->select(
                        'cp.*',
                        'fa.RAZON_SOCIAL_ALTA',
                        'fa.RFC_ALTA'
                    )
                    ->whereNull('cp.ESTATUS_FACTURA')
                    ->orderBy('cp.created_at', 'desc')
                    ->get()
                    ->map(function ($n) use ($badgeFactura) {

                        $fechaFactura = !empty($n->FECHA_FACTURA)
                            ? $n->FECHA_FACTURA
                            : $n->FECHA_FACTURA_EXTRANJERO;

                        return [
                            'titulo'        => 'Factura pendiente de revisión',
                            'detalle'       => 'Proveedor:'. $n->RAZON_SOCIAL_ALTA ?? 'Sin proveedor',
                            'fecha'         => 'Fecha: ' . ($fechaFactura ?: 'Sin fecha'),
                            'fecha_sort'    => $fechaFactura ?: $n->created_at,
                            'estatus_badge' => $badgeFactura,
                            'link'          => url('/listafacturas')
                        ];
                    });
            }


            /**
             * 17. NOTIFICACIONES - CARGAR COMPROBANTE DE PAGO
             * 
             */

            // $notiComprobantePago = collect([]);

            // $usuariosComprobantePago = [1, 3];

            // if (in_array($idUsuario, $usuariosComprobantePago)) {

            //     $badgeComprobantePago = "<span style='
            //     background-color:#ff9800;
            //     color:white;
            //     padding:3px 8px;
            //     border-radius:6px;
            //     font-size:11px;
            //     font-weight:bold;
            //     display:inline-block;
            // '>Pendiente</span>";

            //     $notiComprobantePago = DB::table('formulario_facturasproveedores as cp')
            //         ->leftJoin('formulario_altaproveedor as fa', 'cp.RFC_PROVEEDOR', '=', 'fa.RFC_ALTA')
            //         ->select(
            //             'cp.*',
            //             'fa.RAZON_SOCIAL_ALTA',
            //             'fa.RFC_ALTA'
            //         )
            //         ->where(function ($query) {
            //             $query->whereNull('cp.SUBIR_RECIBO_PAGO')->orWhere('cp.SUBIR_RECIBO_PAGO', '');
            //         })
            //         ->whereExists(function ($subquery) {
            //             $subquery->select(DB::raw(1))
            //                 ->from('relacionpagosproveedores as rp')
            //                 ->whereRaw("
            //         JSON_SEARCH(
            //             rp.JSON_RELACIONES,
            //             'one',
            //             CAST(cp.ID_FORMULARIO_FACTURACION AS CHAR),
            //             NULL,
            //             '$[*].ID_FORMULARIO_FACTURACION'
            //         ) IS NOT NULL
            //     ");
            //         })
            //         ->orderBy('cp.created_at', 'desc')
            //         ->get()
            //         ->map(function ($n) use ($badgeComprobantePago) {

            //             $nombreProveedor = !empty($n->RAZON_SOCIAL_ALTA) ? $n->RAZON_SOCIAL_ALTA : 'Sin proveedor';
            //             $fechaFactura = !empty($n->FECHA_FACTURA) ? $n->FECHA_FACTURA : $n->FECHA_FACTURA_EXTRANJERO;
            //             $numeroFactura = !empty($n->FOLIO_FISCAL) ? $n->FOLIO_FISCAL : $n->NO_FACTURA_EXTRANJERO;

            //             return [
            //                 'titulo' => 'Cargar comprobante de pago',
            //                 'detalle' => 'Proveedor: ' . $nombreProveedor . '<br>Factura: ' . ($numeroFactura ?: 'Sin número'),
            //                 'fecha' => 'Fecha de factura: ' . ($fechaFactura ?: 'Sin fecha'),
            //                 'fecha_sort' => $fechaFactura ?: $n->created_at,
            //                 'estatus_badge' => $badgeComprobantePago,
            //                 'link' => url('/comprobantepagos')
            //             ];
            //         });
            // }



            $notiComprobantePago = collect([]);

            $usuariosComprobantePago = [1, 3];

            if (in_array($idUsuario, $usuariosComprobantePago)) {

                $badgeComprobantePago = "<span style='
        background-color:#ff9800;
        color:white;
        padding:3px 8px;
        border-radius:6px;
        font-size:11px;
        font-weight:bold;
        display:inline-block;
    '>Pendiente</span>";

                $notiComprobantePago = DB::table('formulario_facturasproveedores as cp')
                    ->leftJoin('formulario_altaproveedor as fa', 'cp.RFC_PROVEEDOR', '=', 'fa.RFC_ALTA')
                    ->select(
                        'cp.*',
                        'fa.RAZON_SOCIAL_ALTA',
                        'fa.RFC_ALTA'
                    )
                    ->where(function ($query) {
                        $query->whereNull('cp.SUBIR_RECIBO_PAGO')
                            ->orWhere('cp.SUBIR_RECIBO_PAGO', '');
                    })
                    ->whereExists(function ($subquery) {
                        $subquery->select(DB::raw(1))
                            ->from('relacionpagosproveedores as rp')

                            // SOLO RELACIONES DE PAGO APROBADAS
                            ->where('rp.ESTADO_APROBACION', 'Aprobada')

                            ->whereRaw("
                    JSON_SEARCH(
                        rp.JSON_RELACIONES,
                        'one',
                        CAST(cp.ID_FORMULARIO_FACTURACION AS CHAR),
                        NULL,
                        '$[*].ID_FORMULARIO_FACTURACION'
                    ) IS NOT NULL
                ");
                    })
                    ->orderBy('cp.created_at', 'desc')
                    ->get()
                    ->map(function ($n) use ($badgeComprobantePago) {

                        $nombreProveedor = !empty($n->RAZON_SOCIAL_ALTA)
                            ? $n->RAZON_SOCIAL_ALTA
                            : 'Sin proveedor';

                        $fechaFactura = !empty($n->FECHA_FACTURA)
                            ? $n->FECHA_FACTURA
                            : $n->FECHA_FACTURA_EXTRANJERO;

                        $numeroFactura = !empty($n->FOLIO_FISCAL)
                            ? $n->FOLIO_FISCAL
                            : $n->NO_FACTURA_EXTRANJERO;

                        return [
                            'titulo' => 'Cargar comprobante de pago',
                            'detalle' => 'Proveedor: ' . $nombreProveedor . '<br>Factura: ' . ($numeroFactura ?: 'Sin número'),
                            'fecha' => 'Fecha de factura: ' . ($fechaFactura ?: 'Sin fecha'),
                            'fecha_sort' => $fechaFactura ?: $n->created_at,
                            'estatus_badge' => $badgeComprobantePago,
                            'link' => url('/comprobantepagos')
                        ];
                    });
            }

            
            /**
             * 18. NOTIFICACIONES - REP PENDIENTE DE REVISIÓN
             */

            $notiRevisionREP = collect([]);

            $usuariosRevisionREP = [1, 3, 6];

            if (in_array($idUsuario, $usuariosRevisionREP)) {

                $badgeRevisionREP = "<span style='
                    background-color:#17a2b8;
                    color:white;
                    padding:3px 8px;
                    border-radius:6px;
                    font-size:11px;
                    font-weight:bold;
                    display:inline-block;
                '>Revisar</span>";

                $notiRevisionREP = DB::table('formulario_facturasproveedores as cp')
                    ->leftJoin('formulario_altaproveedor as fa', 'cp.RFC_PROVEEDOR', '=', 'fa.RFC_ALTA')
                    ->select(
                        'cp.*',
                        'fa.RAZON_SOCIAL_ALTA',
                        'fa.RFC_ALTA'
                    )
                    ->where('cp.ESTATUS_FACTURA', 1)
                    ->whereRaw("UPPER(TRIM(cp.METODO_PAGO)) = 'PPD'")
                    ->where('cp.SUBIR_REP', 1)
                    ->whereNull('cp.ESTATUS_REP')
                    ->orderBy('cp.created_at', 'desc')
                    ->get()
                    ->map(function ($n) use ($badgeRevisionREP) {

                        $nombreProveedor = !empty($n->RAZON_SOCIAL_ALTA) ? $n->RAZON_SOCIAL_ALTA : 'Sin proveedor';
                        $fechaFactura = !empty($n->FECHA_FACTURA) ? $n->FECHA_FACTURA : $n->FECHA_FACTURA_EXTRANJERO;
                        $numeroFactura = !empty($n->FOLIO_FISCAL) ? $n->FOLIO_FISCAL : $n->NO_FACTURA_EXTRANJERO;

                        return [
                            'titulo' => 'REP pendiente de revisión',
                            'detalle' => 'Proveedor: ' . $nombreProveedor . '<br>Factura: ' . ($numeroFactura ?: 'Sin número'),
                            'fecha' => 'Fecha de factura: ' . ($fechaFactura ?: 'Sin fecha'),
                            'fecha_sort' => $fechaFactura ?: $n->created_at,
                            'estatus_badge' => $badgeRevisionREP,
                            'link' => url('/listarep')
                        ];
                    });
            }



            /**
             * 19. NOTIFICACIONES - APROBAR RELACIÓN DE PAGO
             */

            $notiAprobarRelacionPago = collect([]);

            $usuariosAprobarRelacionPago = [1, 2];

            if (in_array($idUsuario, $usuariosAprobarRelacionPago)) {

                $badgeAprobarRelacionPago = "<span style='
                background-color:#3a87ad;
                color:white;
                padding:3px 8px;
                border-radius:6px;
                font-size:11px;
                font-weight:bold;
                display:inline-block;
            '>Aprobar</span>";

                $notiAprobarRelacionPago = relacionpagosModel::where('FIRMO_USUARIO', 1)
                    ->whereNull('ESTADO_APROBACION')
                    ->orderBy('FECHA_RELACION', 'desc')
                    ->get()
                    ->map(function ($n) use ($badgeAprobarRelacionPago) {

                        return [
                            'titulo' => 'Aprobar Relación de pago',
                            'detalle' => '',
                            'fecha' => 'Fecha de relación: ' . ($n->FECHA_RELACION ?: 'Sin fecha'),
                            'fecha_sort' => $n->FECHA_RELACION,
                            'estatus_badge' => $badgeAprobarRelacionPago,
                            'link' => url('/relacionpagosaprobar')
                        ];
                    });
            }




            /**
             * 20.NOTIFICACIONES - GR PENDIENTE
             */

            $notiGRPendiente = collect([]);

            $usuariosGRPendiente = [1, 3, 10];

            if (in_array($idUsuario, $usuariosGRPendiente)) {

                $badgeGRPendiente = "<span style='
                background-color:#ff9800;
                color:white;
                padding:3px 8px;
                border-radius:6px;
                font-size:11px;
                font-weight:bold;
                display:inline-block;
            '>Pendiente</span>";


                $poUltimoNotificacionGR = DB::table('formulario_ordencompra as po')
                    ->select(
                        'po.ID_FORMULARIO_PO',
                        'po.NO_PO',
                        'po.HOJA_ID',
                        'po.FECHA_APROBACION',
                        'po.PROVEEDOR_SELECCIONADO',
                        'po.ESTADO_APROBACION',
                        'po.CANCELACION_PO'
                    )
                    ->join(DB::raw('(
                        SELECT
                            REPLACE(SUBSTRING_INDEX(NO_PO, "-Rev", 1), " ", "") AS PO_BASE,
                            MAX(FECHA_APROBACION) AS max_fecha
                        FROM formulario_ordencompra
                        GROUP BY PO_BASE
                    ) AS ult'), function ($join) {
                                    $join->on(DB::raw('REPLACE(SUBSTRING_INDEX(po.NO_PO, "-Rev", 1), " ", "")'), '=', 'ult.PO_BASE')
                            ->on('po.FECHA_APROBACION', '=', 'ult.max_fecha');
                    });

          

                $rowsConPONotificacionGR = DB::table('hoja_trabajo as ht')
                    ->join('formulario_requisiconmaterial as mr', 'mr.NO_MR', '=', 'ht.NO_MR')
                    ->leftJoinSub($poUltimoNotificacionGR, 'po', function ($join) {
                        $join->whereRaw("
                FIND_IN_SET(
                    CAST(ht.id AS CHAR),
                    REPLACE(REPLACE(REPLACE(REPLACE(po.HOJA_ID, '[', ''), ']', ''), '\"', ''), ' ', '')
                    )
                ");
                    })
                    ->leftJoin('formulario_altaproveedor as prov', 'prov.RFC_ALTA', '=', 'po.PROVEEDOR_SELECCIONADO')
                    ->leftJoin('formulario_proveedortemp as provtemp', 'provtemp.RAZON_PROVEEDORTEMP', '=', 'po.PROVEEDOR_SELECCIONADO')
                    ->whereNotNull('po.NO_PO')
                    ->where('po.ESTADO_APROBACION', 'Aprobada')
                    ->where(function ($query) {
                        $query->whereNull('po.CANCELACION_PO')->orWhere('po.CANCELACION_PO', '!=', 1);
                    })
                    ->select(
                        DB::raw('COALESCE(po.NO_PO, CONCAT("HT-", ht.id)) as AGRUPADOR'),
                        'mr.NO_MR',
                        'mr.FECHA_APRUEBA_MR',
                        'po.NO_PO',
                        DB::raw('po.PROVEEDOR_SELECCIONADO as PROVEEDOR_KEY'),
                        DB::raw("
                CASE
                    WHEN prov.RAZON_SOCIAL_ALTA IS NOT NULL THEN CONCAT(prov.RAZON_SOCIAL_ALTA, ' (', prov.RFC_ALTA, ')')
                    WHEN provtemp.RAZON_PROVEEDORTEMP IS NOT NULL THEN provtemp.RAZON_PROVEEDORTEMP
                    WHEN po.PROVEEDOR_SELECCIONADO IS NOT NULL THEN po.PROVEEDOR_SELECCIONADO
                    ELSE 'Sin proveedor'
                END as PROVEEDOR
                ")
                    );

        
                $rowsSinPONotificacionGR = DB::table('hoja_trabajo as ht')
                    ->join('formulario_requisiconmaterial as mr', 'mr.NO_MR', '=', 'ht.NO_MR')
                    ->leftJoinSub($poUltimoNotificacionGR, 'po', function ($join) {
                        $join->whereRaw("
                FIND_IN_SET(
                    CAST(ht.id AS CHAR),
                    REPLACE(REPLACE(REPLACE(REPLACE(po.HOJA_ID, '[', ''), ']', ''), '\"', ''), ' ', '')
                    )
                ");
                    })
                    ->leftJoin('formulario_altaproveedor as prov', 'prov.RFC_ALTA', '=', 'ht.PROVEEDOR_SELECCIONADO')
                    ->leftJoin('formulario_proveedortemp as provtemp', 'provtemp.RAZON_PROVEEDORTEMP', '=', 'ht.PROVEEDOR_SELECCIONADO')
                    ->whereNull('po.NO_PO')
                    ->where('ht.ESTADO_APROBACION', 'Aprobada')
                    ->select(
                        DB::raw('CONCAT("HT-", ht.NO_MR, "-", ht.PROVEEDOR_SELECCIONADO) as AGRUPADOR'),
                        'mr.NO_MR',
                        'mr.FECHA_APRUEBA_MR',
                        DB::raw('NULL as NO_PO'),
                        'ht.PROVEEDOR_SELECCIONADO as PROVEEDOR_KEY',
                        DB::raw("
                CASE
                    WHEN prov.RAZON_SOCIAL_ALTA IS NOT NULL THEN CONCAT(prov.RAZON_SOCIAL_ALTA, ' (', prov.RFC_ALTA, ')')
                    WHEN provtemp.RAZON_PROVEEDORTEMP IS NOT NULL THEN provtemp.RAZON_PROVEEDORTEMP
                    WHEN ht.PROVEEDOR_SELECCIONADO IS NOT NULL THEN ht.PROVEEDOR_SELECCIONADO
                    ELSE 'Sin proveedor'
                END as PROVEEDOR")
                    );

          
                $unionNotificacionGR = $rowsConPONotificacionGR->unionAll($rowsSinPONotificacionGR);

                $notiGRPendiente = DB::query()
                    ->fromSub($unionNotificacionGR, 't')
                    ->orderBy('t.FECHA_APRUEBA_MR', 'desc')
                    ->get()
                    ->groupBy('AGRUPADOR')
                    ->map(function ($group) use ($badgeGRPendiente) {

                        $registro = $group->first();

                        $registrosGR = DB::table('formulario_bitacoragr')
                            ->where('NO_MR', $registro->NO_MR)
                            ->when($registro->NO_PO, function ($query) use ($registro) {
                                $query->where('NO_PO', $registro->NO_PO);
                            }, function ($query) use ($registro) {
                                $query->where('PROVEEDOR_KEY', $registro->PROVEEDOR_KEY);
                            })
                            ->get(['FINALIZAR_GR']);

                        $mostrarNotificacion = $registrosGR->isEmpty() || !$registrosGR->every(function ($gr) {
                            return $gr->FINALIZAR_GR === 'Sí';
                        });

                        if (!$mostrarNotificacion) {
                            return null;
                        }

                        return [
                            'titulo' => 'Tienes GR pendiente de la MR: ' . $registro->NO_MR,
                            'detalle' => 'Proveedor: ' . ($registro->PROVEEDOR ?: 'Sin proveedor'),
                            'fecha' => 'Fecha MR: ' . ($registro->FECHA_APRUEBA_MR ?: 'Sin fecha'),
                            'fecha_sort' => $registro->FECHA_APRUEBA_MR,
                            'estatus_badge' => $badgeGRPendiente,
                            'link' => url('/bitacoragr')
                        ];
                    })
                    ->filter()
                    ->values();
            }



            $resultado = collect($notiVoBo)
                ->merge(collect($notiAutorizar))
                ->merge(collect($notiTipo2))
                ->merge(collect($notiEntrega))
                ->merge(collect($notiVoBoMR))
                ->merge(collect($notiAutorizarMR))
                ->merge(collect($notiBitacoraMR))
                ->merge(collect($notiVerificacionMR))
                ->merge(collect($notiMatrizComparativa))
                ->merge(collect($notiAprobarMatriz))
                ->merge(collect($notiOrdencompra))
                ->merge(collect($notiAprobarPO))
                ->merge(collect($notiVoboGR))
                // ->merge(collect($notiActualizacionDocs))
                ->merge(collect($notiPaginaWeb))
                ->merge(collect($notiFacturas))
                ->merge(collect($notiComprobantePago))
                ->merge(collect($notiRevisionREP))
                ->merge(collect($notiAprobarRelacionPago))
                ->merge(collect($notiGRPendiente))

                ->sortByDesc(function ($item) {

                if (isset($item['fecha_sort'])) {
                    return strtotime($item['fecha_sort']);
                }

                $fechaLimpia = trim(str_replace('Fecha solicitud:', '', $item['fecha']));
                return strtotime($fechaLimpia);
                })
                ->values();

         



            return response()->json([
                'total' => $resultado->count(),
                'notificaciones' => $resultado
            ]);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()]);
        }
    }

    private function textoTipoSolicitud($tipo)
    {
        if ($tipo == 1) return 'Aviso de ausencia y/o permiso';
        if ($tipo == 3) return 'Solicitud de Vacaciones';
        return 'Solicitud';
    }



}
