use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tipos_incidencia", |table| {
            table.tiny_increments("id");
            table.string("nombre").length(100).unique();
            table.timestamps();
        })
        .await
}
