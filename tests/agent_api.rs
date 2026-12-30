use app::models::{Agencia, BitacoraCambio, Computadora, Oficina, TipoEquipo};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn agent_endpoints_reject_missing_or_invalid_tokens(app: Application) {
    app.get("/api/v1/agent/ping").await.assert_unauthorized();

    app.get("/api/v1/agent/ping")
        .header("x-andes-token", "wrong-token")
        .await
        .assert_unauthorized();
}

#[laravel::test]
async fn agent_ping_and_sync_create_and_update_computadoras_with_audit_log(app: Application) -> laravel::Result<()> {
    let agencia = create!(Agencia {
        codigo_agencia: "99",
        nombre_agencia: "Soporte Administrativo",
    })
    .await?;
    let oficina_ti = create!(Oficina {
        nombre_oficina: "TI",
        agencia_id: agencia.id,
    })
    .await?;
    create!(TipoEquipo { nombre_tipo: "Laptop" }).await?;

    app.get("/api/v1/agent/ping")
        .header("x-andes-token", "andes_secret_agent_token_2026")
        .await
        .assert_ok()
        .assert_json(json!({
            "success": true,
            "status": "online",
        }));

    app.post("/api/v1/agent/sync")
        .header("x-andes-token", "andes_secret_agent_token_2026")
        .json(json!({
            "hostname": "lap-ti-01",
            "serial_number": "PF3XYZ99",
            "mac_address": "aa:bb:cc:11:22:33",
            "ip_address": "192.168.50.10",
            "manufacturer": "Lenovo",
            "model": "ThinkPad E14",
            "processor": "AMD Ryzen 7 7730U",
            "ram_gb": 16,
            "storage_gb": 512,
            "storage_type": "NVMe",
            "os_name": "Windows 11",
            "os_edition": "Pro",
            "os_version": "24H2",
            "antivirus": "ESET Endpoint",
            "chassis_type": "Notebook",
            "logged_user": "jchoque",
            "origen": "Portable-Exe",
            "printers": [{"name": "HP LaserJet TI", "port": "192.168.50.200", "is_default": true}],
        }))
        .await
        .assert_ok()
        .assert_json(json!({
            "success": true,
            "action": "created",
        }));

    let pc = Computadora::query()
        .filter(Computadora::numero_serie.eq("PF3XYZ99"))
        .first_or_fail()
        .await?;
    assert_eq!(pc.nombre_dispositivo, "LAP-TI-01");
    assert_eq!(pc.oficina_id, oficina_ti.id);
    assert!(pc.observacion.as_deref().unwrap_or("").contains("HP LaserJet TI"));

    // Second sync updates IP and logs an agent_sync_updated entry in bitacora_cambios...
    app.post("/api/v1/agent/sync")
        .header("x-andes-token", "andes_secret_agent_token_2026")
        .json(json!({
            "hostname": "lap-ti-01",
            "serial_number": "PF3XYZ99",
            "mac_address": "aa:bb:cc:11:22:33",
            "ip_address": "192.168.50.77",
            "manufacturer": "Lenovo",
            "model": "ThinkPad E14",
            "processor": "AMD Ryzen 7 7730U",
            "ram_gb": 16,
            "storage_gb": 512,
            "storage_type": "NVMe",
            "os_name": "Windows 11",
            "os_edition": "Pro",
            "os_version": "24H2",
            "logged_user": "jchoque",
        }))
        .await
        .assert_ok()
        .assert_json(json!({
            "success": true,
            "action": "updated",
        }));

    let updated = Computadora::find_or_fail(pc.id).await?;
    assert_eq!(updated.direccion_ip.as_deref(), Some("192.168.50.77"));
    assert_eq!(BitacoraCambio::query().count().await?, 2);

    Ok(())
}
