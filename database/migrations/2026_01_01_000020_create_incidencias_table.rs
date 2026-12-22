use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("incidencias", |table| {
            table.id();
            table.string("tipo").nullable();
            table
                .tiny_integer("tipo_incidencia_id")
                .unsigned()
                .nullable()
                .references("tipos_incidencia")
                .null_on_delete()
                .cascade_on_update();
            table.string("modulo").nullable();
            table
                .tiny_integer("modulo_id")
                .unsigned()
                .nullable()
                .references("modulos")
                .null_on_delete()
                .cascade_on_update();
            table.string("problema").nullable();
            table.text("descripcion").nullable();
            table.text("solucion").nullable();
            table.string("usuario_afectado").nullable();
            table.string("agencia").nullable();
            table
                .foreign_id("agencia_id")
                .nullable()
                .references("agencias")
                .null_on_delete();
            table.string("sub_agencia").nullable();
            table
                .foreign_id("oficina_id")
                .nullable()
                .references("oficinas")
                .null_on_delete();
            table.string("afectado_type").length(50).nullable();
            table.big_integer("afectado_id").unsigned().nullable();
            table
                .enumeration("prioridad", ["Alta", "Media", "Baja"])
                .nullable()
                .index();
            table
                .tiny_integer("prioridad_id")
                .unsigned()
                .nullable()
                .references("prioridades")
                .null_on_delete()
                .cascade_on_update();
            table
                .enumeration("estado", ["Pendiente", "Derivado", "Atendido"])
                .default("Pendiente")
                .index();
            table
                .tiny_integer("estado_incidencia_id")
                .unsigned()
                .nullable()
                .references("estados_incidencia")
                .null_on_delete()
                .cascade_on_update();
            table
                .foreign_id("atendido_por")
                .references("users")
                .restrict_on_delete()
                .cascade_on_update();
            table.timestamps();

            table.index(["agencia_id", "oficina_id"]);
            table.index(["afectado_type", "afectado_id"]);
        })
        .await
}
