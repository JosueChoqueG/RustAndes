use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tipoequipos", |table| {
            table.id();
            table.string("nombre_tipo").length(50).unique();
            table.timestamps();
        })
        .await
}
