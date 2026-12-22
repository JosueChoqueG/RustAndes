use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("bitacora_cambios", |table| {
            table.id();
            table
                .foreign_id("user_id")
                .nullable()
                .references("users")
                .null_on_delete()
                .cascade_on_update();
            table.string("modelo_type").length(100);
            table.big_integer("modelo_id").unsigned();
            table.string("accion").length(50).index();
            table.json("datos_anteriores").nullable();
            table.json("datos_nuevos").nullable();
            table.string("ip_address").length(45).nullable();
            table.timestamp("created_at").use_current().index();

            table.index(["modelo_type", "modelo_id"]);
        })
        .await
}
