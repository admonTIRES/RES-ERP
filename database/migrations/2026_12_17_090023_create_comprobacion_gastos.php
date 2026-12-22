<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateComprobacionGastos extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('comprobacion_gastos', function (Blueprint $table) {
            $table->increments('ID_COMPROBACION_GASTOS');
            $table->integer('SOLICITUD_ID');
            $table->date('FECHA_INICIO_COMPROBACION')->nullable();
            $table->date('FECHA_FIN_COMPROBACION')->nullable();
            $table->text('TOTAL_ANTICIPO_COMPROBACION')->nullable();
            $table->text('CLIENTE_COMPROBACION')->nullable();
            $table->text('PROYECTO_COMPROBACION')->nullable();
            $table->text('LUGAR_COMPROBACION')->nullable();
            $table->text('TOTAL_COMPROBADO')->nullable();
            $table->text('TOTAL_FACTURAS_XML')->nullable();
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
        Schema::dropIfExists('comprobacion_gastos');
    }
}
