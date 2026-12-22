use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("hardwares", |table| {
            table.id();
            table.string("procesador").length(100).nullable();
            table.integer("ram_gb").nullable();
            table.integer("almacenamiento_gb").nullable();
            table.string("tipo_almacenamiento").length(20).nullable();
            table.timestamps();
        })
        .await
}
