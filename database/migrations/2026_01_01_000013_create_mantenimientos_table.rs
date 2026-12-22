use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("mantenimientos", |table| {
            table.id();
            table.string("mantenible_type").length(50);
            table.big_integer("mantenible_id").unsigned();
            table
                .foreign_id("tecnico_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table
                .enumeration("tipo_mantenimiento", ["Preventivo", "Correctivo"])
                .index();
            table.date("fecha_mantenimiento").index();
            table.text("descripcion_mantenimiento");
            table.text("fallas_detectadas").nullable();
            table.text("soluciones_aplicadas").nullable();
            table.text("observaciones").nullable();
            table.timestamps();

            table.index(["mantenible_type", "mantenible_id"]);
        })
        .await
}
