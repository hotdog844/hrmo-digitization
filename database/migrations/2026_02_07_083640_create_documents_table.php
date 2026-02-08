<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    Schema::create('documents', function (Blueprint $table) {
        $table->id();
        // Link sa Employee (Pag binura ang employee, burado din docs)
        $table->foreignId('employee_id')->constrained()->onDelete('cascade');
        
        // Link sa Document Type (Para alam kung SALN ba ito o Appointment)
        $table->foreignId('document_type_id')->constrained();
        
        $table->string('file_path'); // Location sa server folder
        $table->date('date_issued')->nullable(); // Kailan inissue ang document
        $table->text('remarks')->nullable(); // Extra notes
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
