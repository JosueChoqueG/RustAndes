use laravel::db::seeder;
use laravel::model::create;

use crate::models::{
    Agencia, ESTADOS_ACTIVO, ESTADOS_INCIDENCIA, EstadoActivo, EstadoIncidencia, Hardware, Marca, Modelo, Oficina,
    PRIORIDADES_INCIDENCIA, Prioridad, SistemaOperativo, TipoEquipo, User,
};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let _admin = User::first_or_create(
        User::email.eq("admin@andes.pe"),
        create!(User {
            name: "Administrador TI",
            password: "password",
            email_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    for nombre in ESTADOS_ACTIVO {
        EstadoActivo::first_or_create(EstadoActivo::nombre.eq(nombre), create!(EstadoActivo { .. })).await?;
    }

    for nombre in ESTADOS_INCIDENCIA {
        EstadoIncidencia::first_or_create(EstadoIncidencia::nombre.eq(nombre), create!(EstadoIncidencia { .. }))
            .await?;
    }

    for nombre in PRIORIDADES_INCIDENCIA {
        Prioridad::first_or_create(Prioridad::nombre.eq(nombre), create!(Prioridad { .. })).await?;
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
