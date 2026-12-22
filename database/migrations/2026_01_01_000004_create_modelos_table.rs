use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("modelos", |table| {
            table.id();
            table.string("nombre_modelo").length(100);
            table
                .foreign_id("marca_id")
                .references("marcas")
                .cascade_on_delete();
            table.timestamps();

            table.unique(["nombre_modelo", "marca_id"]);
        })
        .await
}
