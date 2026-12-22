use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("prioridades", |table| {
            table.tiny_increments("id");
            table.string("nombre").length(50).unique();
            table.timestamps();
        })
        .await
}
