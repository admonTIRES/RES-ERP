<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateRelaciondepositoviaticos extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('relaciondepositoviaticos', function (Blueprint $table) {
            $table->increments('ID_RELACION_DEPOSITO');
            $table->text('JSON_DEPOSITO')->nullable();
            $table->date('FECHA_DEPOSITO')->nullable();
            $table->text('MONTO_MXN')->nullable();
            $table->integer('CREO_USUARIO_ID');
            $table->text('FIRMO_USUARIO')->nullable();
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
        Schema::dropIfExists('relaciondepositoviaticos');
    }
}
