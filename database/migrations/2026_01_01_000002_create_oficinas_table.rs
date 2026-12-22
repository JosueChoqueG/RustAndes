use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("oficinas", |table| {
            table.id();
            table.string("nombre_oficina").length(100).nullable();
            table
                .foreign_id("agencia_id")
                .references("agencias")
                .cascade_on_delete();
            table.timestamps();
        })
        .await
}
