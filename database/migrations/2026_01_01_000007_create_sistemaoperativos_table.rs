use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("sistemaoperativos", |table| {
            table.id();
            table.string("nombre_so").length(50).nullable();
            table.string("edicion").length(50).nullable();
            table.string("version").length(20).nullable();
            table.timestamps();
        })
        .await
}
