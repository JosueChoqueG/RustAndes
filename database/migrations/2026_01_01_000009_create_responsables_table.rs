use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("responsables", |table| {
            table.id();
            table.string("dni").length(20).nullable().index();
            table.string("nombre_responsable").length(100);
            table.string("cargo").length(150).nullable();
            table
                .foreign_id("oficina_id")
                .nullable()
                .references("oficinas")
                .null_on_delete();
            table.timestamps();
        })
        .await
}
