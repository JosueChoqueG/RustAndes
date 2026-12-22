use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("computadoras", |table| {
            table.id();
            table.string("nombre_dispositivo").length(100);
            table.string("numero_serie").length(100).nullable().unique();
            table.string("direccion_ip").length(45).nullable().index();
            table.date("fecha_adquisicion").nullable();
            table
                .enumeration(
                    "estado_equipo",
                    [
                        "Operativo",
                        "Operativo con Observacion",
                        "En mantenimiento",
                        "Fuera de servicio",
                        "Baja",
                    ],
                )
                .nullable()
                .default("Operativo")
                .index();
            table
                .tiny_integer("estado_activo_id")
                .unsigned()
                .nullable()
                .references("estados_activo")
                .null_on_delete()
                .cascade_on_update();
            table.text("observacion").nullable();
            table.text("copias_seguridad").nullable();
            table.decimal("depreciacion_anual", 5, 2).nullable();
            table.text("programas_instalados").nullable();
            table.text("licencias").nullable();
            table
                .enumeration("vpn_cusco", ["Sí", "No"])
                .nullable()
                .default("No");
            table
                .enumeration("vpn_abancay", ["Sí", "No"])
                .nullable()
                .default("No");
            table.string("antivirus").length(100).nullable();
            table
                .foreign_id("oficina_id")
                .references("oficinas")
                .cascade_on_delete();
            table.foreign_id("tipoequipo_id").references("tipoequipos");
            table.foreign_id("hardware_id").references("hardwares");
            table.foreign_id("modelo_id").references("modelos");
            table
                .foreign_id("sistemaoperativo_id")
                .references("sistemaoperativos");
            table
                .foreign_id("responsable_id")
                .nullable()
                .references("responsables")
                .null_on_delete();
            table.timestamps();
            table.string("direccion_mac").length(17).nullable();
        })
        .await
}
