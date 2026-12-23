use laravel::db::seeder;
use laravel::model::create;

use crate::models::{
    Agencia, DEFAULT_PERMISSIONS, ESTADOS_ACTIVO, EstadoActivo, Hardware, Marca, Modelo, Oficina, Permission, Role,
    SistemaOperativo, TipoEquipo, User,
};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let admin = User::first_or_create(
        User::email.eq("admin@andes.pe"),
        create!(User {
            name: "Administrador TI",
            password: "password",
            email_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    let mut all_permission_ids = Vec::new();
    let mut tecnico_permission_ids = Vec::new();
    let mut auditor_permission_ids = Vec::new();

    for (name, slug, group_name, description) in DEFAULT_PERMISSIONS {
        let perm = Permission::first_or_create(
            Permission::slug.eq(slug),
            create!(Permission {
                name,
                group_name,
                description,
                ..
            }),
        )
        .await?;

        all_permission_ids.push(perm.id);

        if matches!(
            slug,
            "dashboard.view"
                | "computadoras.view"
                | "computadoras.manage"
                | "impresoras.view"
                | "impresoras.manage"
                | "contabilletes.manage"
                | "mantenimientos.manage"
                | "informes.manage"
        ) {
            tecnico_permission_ids.push(perm.id);
        }

        if matches!(
            slug,
            "dashboard.view" | "computadoras.view" | "impresoras.view" | "bitacora.view"
        ) {
            auditor_permission_ids.push(perm.id);
        }
    }

    let admin_role = Role::first_or_create(
        Role::slug.eq("administrador-ti"),
        create!(Role {
            name: "Administrador TI",
            description: "Control total de inventario, usuarios, roles y auditoría.",
            is_system: true,
            ..
        }),
    )
    .await?;
    admin_role.permissions().sync(&all_permission_ids).await?;
    admin.roles().attach_missing([admin_role.id]).await?;

    let tecnico_role = Role::first_or_create(
        Role::slug.eq("tecnico-soporte"),
        create!(Role {
            name: "Técnico Soporte",
            description: "Gestión operativa de activos, mantenimientos e informes.",
            is_system: true,
            ..
        }),
    )
    .await?;
    tecnico_role.permissions().sync(&tecnico_permission_ids).await?;

    let auditor_role = Role::first_or_create(
        Role::slug.eq("auditor-consulta"),
        create!(Role {
            name: "Auditor / Consulta",
            description: "Acceso de solo lectura a reportes, hojas de vida y bitácora.",
            is_system: true,
            ..
        }),
    )
    .await?;
    auditor_role.permissions().sync(&auditor_permission_ids).await?;

    for nombre in ESTADOS_ACTIVO {
        EstadoActivo::first_or_create(EstadoActivo::nombre.eq(nombre), create!(EstadoActivo { .. })).await?;
    }

    let agencia = Agencia::first_or_create(
        Agencia::codigo_agencia.eq("99"),
        create!(Agencia {
            nombre_agencia: "Soporte Administrativo",
            ..
        }),
    )
    .await?;

    Oficina::first_or_create(
        Oficina::agencia_id.eq(agencia.id) & Oficina::nombre_oficina.eq("TI"),
        create!(Oficina { .. }),
    )
    .await?;

    for tipo in ["PC Escritorio", "Laptop", "All in One", "Mini PC"] {
        TipoEquipo::first_or_create(TipoEquipo::nombre_tipo.eq(tipo), create!(TipoEquipo { .. })).await?;
    }

    let marca = Marca::first_or_create(Marca::nombre_marca.eq("LENOVO"), create!(Marca { .. })).await?;

    Modelo::first_or_create(
        Modelo::marca_id.eq(marca.id) & Modelo::nombre_modelo.eq("THINKCENTRE M70S"),
        create!(Modelo { .. }),
    )
    .await?;

    Hardware::first_or_create(
        Hardware::procesador.eq("Intel Core i5-12400")
            & Hardware::ram_gb.eq(16)
            & Hardware::almacenamiento_gb.eq(512)
            & Hardware::tipo_almacenamiento.eq("NVMe"),
        create!(Hardware { .. }),
    )
    .await?;

    SistemaOperativo::first_or_create(
        SistemaOperativo::nombre_so.eq("Windows 11")
            & SistemaOperativo::edicion.eq("Pro")
            & SistemaOperativo::version.eq("24H2"),
        create!(SistemaOperativo { .. }),
    )
    .await?;

    Ok(())
}
