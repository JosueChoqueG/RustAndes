use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("informes_impresora", |table| {
            table.id();
            table
                .foreign_id("impresora_id")
                .references("impresoras")
                .cascade_on_update();
            table.date("fecha_informe");
            table.string("tecnico_nombre").nullable();
            table
                .foreign_id("tecnico_id")
                .nullable()
                .references("users")
                .null_on_delete()
                .cascade_on_update();
            table.enumeration(
                "tipo_informe",
                [
                    "Atasco de Papel",
                    "Mantenimiento",
                    "Falla",
                    "Revisión",
                    "Otro",
                ],
            );
            table.text("incidencias").nullable();
            table.json("procedimientos").nullable();
            table.text("descripcion_problema").nullable();
            table.text("diagnostico").nullable();
            table.text("acciones_realizadas").nullable();
            table.integer("contador_copias").unsigned().nullable();
            table.string("imagen_01_path").nullable();
            table.string("imagen_01_caption").nullable();
            table.string("imagen_02_path").nullable();
            table.string("imagen_02_caption").nullable();
            table.text("recomendaciones").nullable();
            table
                .enumeration(
                    "estado_equipo",
                    ["OPTIMO", "BUENO", "REGULAR", "DEFICIENTE"],
                )
                .default("REGULAR");
            table.boolean("en_garantia").default(false);
            table.text("observaciones").nullable();
            table.timestamps();
        })
        .await
}
