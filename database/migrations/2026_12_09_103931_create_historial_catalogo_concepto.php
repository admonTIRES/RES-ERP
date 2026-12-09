<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateHistorialCatalogoConcepto extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('historial_catalogo_concepto', function (Blueprint $table) {
            $table->increments('ID_HISTORIAL_CATALOGO_CONCEPTO');
            $table->integer('CONCEPTO_ID');
            $table->text('ANIO_HISTORIAL')->nullable();
            $table->text('DIARIO_NACIONAL')->nullable();
            $table->text('DIARIO_INTERNACIONAL')->nullable();
            $table->text('DIARIO_DESAYUNO')->nullable();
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
        Schema::dropIfExists('historial_catalogo_concepto');
    }
}
