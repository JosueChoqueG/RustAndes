use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("agencias", |table| {
            table.id();
            table.string("codigo_agencia").length(20).unique();
            table.string("nombre_agencia").length(100);
            table.timestamps();
        })
        .await
}
