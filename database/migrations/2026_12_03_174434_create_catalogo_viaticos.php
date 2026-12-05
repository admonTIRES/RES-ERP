<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCatalogoViaticos extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
       
        Schema::create('catalogo_viaticos', function (Blueprint $table) {
            $table->increments('ID_CATALOGO_VIATICO');
            $table->text('NOMBRE_CONCEPTO')->nullable();
            $table->text('TARIFA_DEFINIDA')->nullable();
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
        Schema::dropIfExists('catalogo_viaticos');
    }
}
