use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("marcas", |table| {
            table.id();
            table.string("nombre_marca").length(50).unique();
            table.timestamps();
        })
        .await
}
