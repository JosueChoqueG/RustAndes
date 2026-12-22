use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("servicios_internet", |table| {
            table.id();
            table
                .foreign_id("oficina_id")
                .references("oficinas")
                .cascade_on_delete()
                .cascade_on_update();
            table.text("direccion").nullable();
            table.string("coordenada").length(100).nullable();
            table.string("megas_contratado").length(50);
            table.string("tipo_instalacion").length(50).nullable();
            table.string("nombre_proveedor").length(100);
            table.string("telefono_proveedor").length(15).nullable();
            table.string("contrasena_router").length(100).nullable();
            table.string("nombre_wifi").length(100).nullable();
            table.string("contrasena_wifi").length(100).nullable();
            table.string("direccion_ip").length(45).nullable();
            table.timestamps();
        })
        .await
}
