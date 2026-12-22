<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateConceptosComprobacion extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('conceptos_comprobacion', function (Blueprint $table) {
            $table->increments('ID_CONCEPTOS_COMPROBACION');
            $table->integer('COMPROBACION_GASTOS_ID')->nullable();
            $table->date('FECHA')->nullable();
            $table->text('CONCEPTO')->nullable();
            $table->text('DESCRIPCION')->nullable();
            $table->text('NUMERO_PERSONAS')->nullable();
            $table->text('CANTIDAD_GASTADA')->nullable();
            $table->text('TOTAL')->nullable();
            $table->text('JUSTIFICACION')->nullable();
            $table->text('TIENE_XML')->nullable();
            $table->text('ARCHIVO_XML')->nullable();
            $table->text('ARCHIVO_PDF')->nullable();
            $table->text('TOTAL_XML')->nullable();
            $table->boolean('ACTIVO')->default(1);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('conceptos_comprobacion');
    }
}
