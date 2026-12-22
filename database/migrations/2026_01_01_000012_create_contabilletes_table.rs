use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("contabilletes", |table| {
            table.id();
            table
                .foreign_id("oficina_id")
                .references("oficinas")
                .cascade_on_update();
            table
                .string("tipo_contabilletes")
                .length(50)
                .default("Contadora de billetes");
            table
                .foreign_id("marca_id")
                .nullable()
                .references("marcas")
                .null_on_delete()
                .cascade_on_update();
            table
                .foreign_id("modelo_id")
                .nullable()
                .references("modelos")
                .null_on_delete()
                .cascade_on_update();
            table.date("fecha_adquisicion").nullable();
            table.string("serie_contabilletes").length(50).unique();
            table
                .foreign_id("responsable_id")
                .nullable()
                .references("responsables")
                .null_on_delete()
                .cascade_on_update();
            table.string("velocidad_contabilletes").length(15).nullable();
            table.integer("capacidad_tolva").unsigned().nullable();
            table.integer("capacidad_bandeja").unsigned().nullable();
            table.string("tipo_deteccion").length(50).nullable();
            table.string("pantalla_contabilletes").length(50).nullable();
            table
                .enumeration(
                    "estado_contabilletes",
                    [
                        "Operativo",
                        "Operativo con Observacion",
                        "En mantenimiento",
                        "Fuera de servicio",
                        "Baja",
                    ],
                )
                .nullable()
                .default("Operativo");
            table
                .tiny_integer("estado_activo_id")
                .unsigned()
                .nullable()
                .references("estados_activo")
                .null_on_delete()
                .cascade_on_update();
            table.timestamps();
        })
        .await
}
