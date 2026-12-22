use app::models::{
    Agencia, Computadora, Contabillete, Hardware, Impresora, Incidencia, InformeImpresora, Mantenimiento, Marca,
    Modelo, Oficina, Responsable, ServicioInternet, SistemaOperativo, TipoEquipo, User,
};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login_on_protected_routes(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
    app.get("/admin/computadoras").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn authenticated_users_can_view_dashboard_and_manage_catalogs(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard")
        .has("kpis");

    app.post("/agencias")
        .acting_as(&user)
        .form([("codigo_agencia", "102"), ("nombre_agencia", "Andahuaylas")])
        .await
        .assert_redirect_to("/agencias");

    let agencia = Agencia::query()
        .filter(Agencia::codigo_agencia.eq("102"))
        .first_or_fail()
        .await?;
    assert_eq!(agencia.nombre_agencia, "Andahuaylas");

    app.post("/oficinas")
        .acting_as(&user)
        .form([
            ("nombre_oficina", "Operaciones Central"),
            ("agencia_id", &agencia.id.to_string()),
        ])
        .await
        .assert_redirect_to("/oficinas");

    let oficina = Oficina::query()
        .filter(Oficina::agencia_id.eq(agencia.id))
        .first_or_fail()
        .await?;

    app.post("/responsables")
        .acting_as(&user)
        .form([
            ("dni", "71234567"),
            ("nombre_responsable", "María Quispe"),
            ("cargo", "Soporte TI"),
            ("oficina_id", &oficina.id.to_string()),
        ])
        .await
        .assert_redirect_to("/responsables");

    let resp = Responsable::query()
        .filter(Responsable::dni.eq("71234567"))
        .first_or_fail()
        .await?;
    app.get(format!("/responsables/{}", resp.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Catalogs/ResponsableShow");

    Ok(())
}

#[laravel::test]
async fn assets_maintenances_reports_and_exports_work_end_to_end(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let oficina = Oficina::factory().create().await?;
    let tipo = TipoEquipo::factory().create().await?;
    let hardware = Hardware::factory().create().await?;
    let marca = Marca::factory().create().await?;
    let modelo = create!(Modelo {
        nombre_modelo: "OptiPlex 7010",
        marca_id: marca.id,
    })
    .await?;
    let so = SistemaOperativo::factory().create().await?;

    app.post("/admin/computadoras")
        .acting_as(&user)
        .form([
            ("nombre_dispositivo", "PC-CAJA-01"),
            ("numero_serie", "SN-DELL-9001"),
            ("direccion_ip", "10.10.20.15"),
            ("direccion_mac", "AA:BB:CC:DD:EE:01"),
            ("estado_equipo", "Operativo"),
            ("vpn_cusco", "si"),
            ("vpn_abancay", "No"),
            ("oficina_id", &oficina.id.to_string()),
            ("tipoequipo_id", &tipo.id.to_string()),
            ("hardware_id", &hardware.id.to_string()),
            ("modelo_id", &modelo.id.to_string()),
            ("sistemaoperativo_id", &so.id.to_string()),
        ])
        .await
        .assert_redirect_to("/admin/computadoras");

    let pc = Computadora::query()
        .filter(Computadora::numero_serie.eq("SN-DELL-9001"))
        .first_or_fail()
        .await?;
    assert_eq!(pc.vpn_cusco.as_deref(), Some("Sí"));

    app.get(format!("/admin/computadoras/{}/hoja-vida", pc.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Assets/ComputadoraHojaVida");

    app.get("/admin/computadoras/sugerencias?q=SN-DELL")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_json_count(1);

    let export_resp = app.get("/admin/computadoras-export/excel").acting_as(&user).await;
    export_resp.assert_ok();
    assert!(export_resp.text().contains("PC-CAJA-01"));

    let impresora = create!(Impresora {
        oficina_id: oficina.id,
        tipo_impresora: "Multifuncional Láser",
        marca_id: marca.id,
        modelo_id: modelo.id,
        serie_impresora: "IMP-KY-01",
        tipo_conexion: "ETHERNET",
        estado_impresora: "Operativo",
    })
    .await?;

    app.post("/admin/mantenimientos")
        .acting_as(&user)
        .form([
            ("mantenible_type", "impresora"),
            ("mantenible_id", &impresora.id.to_string()),
            ("tipo_mantenimiento", "Preventivo"),
            ("fecha_mantenimiento", "2026-12-20"),
            ("descripcion_mantenimiento", "Limpieza de rodillos y unidad fusora"),
        ])
        .await
        .assert_redirect_to("/admin/mantenimientos");

    assert_eq!(Mantenimiento::query().count().await?, 1);

    // Deleting an impresora that has maintenance records is blocked safely...
    app.delete(format!("/admin/impresoras/{}", impresora.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/admin/impresoras");
    assert!(Impresora::find(impresora.id).await?.is_some());

    app.post(format!("/admin/impresoras/{}/informes", impresora.id))
        .acting_as(&user)
        .form([
            ("fecha_informe", "2026-12-21"),
            ("tecnico_nombre", "Josue Choque"),
            ("tipo_informe", "Mantenimiento"),
            ("incidencias", "Atasco recurrente en bandeja 2"),
            ("procedimientos[0]", "Desmontaje de rodillo pickup"),
            ("procedimientos[1]", "Prueba de 50 copias continuas"),
            ("estado_equipo", "OPTIMO"),
        ])
        .await
        .assert_redirect();

    let informe = InformeImpresora::query().first_or_fail().await?;
    assert_eq!(informe.procedimientos.as_ref().map(|p| p.len()), Some(2));

    let cont = Contabillete::factory()
        .for_(Contabillete::oficina, &oficina)
        .create()
        .await?;
    app.get(format!("/admin/contabilletes/{}/hoja-vida", cont.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Assets/ContabilleteHojaVida");

    let _servicio = ServicioInternet::factory()
        .for_(ServicioInternet::oficina, &oficina)
        .create()
        .await?;
    app.get("/admin/servicios-internet")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Connectivity/ServiciosInternet");

    app.post("/admin/incidencias")
        .acting_as(&user)
        .form([
            ("tipo", "software"),
            ("modulo", "SFI"),
            ("problema", "USUARIO SFI BLOQUEADO"),
            ("prioridad", "Alta"),
            ("estado", "Pendiente"),
        ])
        .await
        .assert_redirect_to("/admin/incidencias");
    assert_eq!(Incidencia::query().count().await?, 1);

    Ok(())
}
