use app::models::{
    ADMIN_ROLE_SLUG, Computadora, DEFAULT_PERMISSIONS, Hardware, Marca, Modelo, Oficina, Permission, Role,
    SistemaOperativo, TipoEquipo, User,
};
use laravel::model::create;
use laravel::testing::prelude::*;

async fn seed_all_permissions() -> laravel::Result<Vec<Permission>> {
    let mut created = Vec::new();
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
        created.push(perm);
    }
    Ok(created)
}

async fn create_admin_user() -> laravel::Result<User> {
    let user = User::factory().create().await?;
    let admin_role = Role::first_or_create(
        Role::slug.eq(ADMIN_ROLE_SLUG),
        create!(Role {
            name: "Administrador TI",
            description: "Sistema",
            is_system: true,
            ..
        }),
    )
    .await?;
    user.roles().attach_missing([admin_role.id]).await?;
    Ok(user)
}

async fn create_user_with_role(slug: &str, name: &str, perm_slugs: &[&str]) -> laravel::Result<(User, Role)> {
    let all_perms = seed_all_permissions().await?;
    let perm_ids: Vec<u64> = all_perms
        .into_iter()
        .filter(|p| perm_slugs.contains(&p.slug.as_str()))
        .map(|p| p.id)
        .collect();

    let role = create!(Role {
        name,
        slug,
        description: "Rol de prueba",
        is_system: false,
    })
    .await?;
    role.permissions().sync(&perm_ids).await?;

    let user = User::factory().create().await?;
    user.roles().sync(&[role.id]).await?;

    Ok((user, role))
}

#[laravel::test]
async fn guests_are_redirected_on_security_routes(app: Application) {
    app.get("/usuarios").await.assert_redirect_to("/login");
    app.get("/roles").await.assert_redirect_to("/login");
    app.get("/register").await.assert_not_found();
    app.post("/register").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn admin_prefix_is_removed_from_app_routes(app: Application) -> laravel::Result<()> {
    let user = create_admin_user().await?;

    app.get("/admin/computadoras").acting_as(&user).await.assert_not_found();
    app.get("/computadoras")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Assets/Computadoras");

    Ok(())
}

#[laravel::test]
async fn roles_crud_syncs_permissions_and_protects_system_roles(app: Application) -> laravel::Result<()> {
    let perms = seed_all_permissions().await?;
    let user = create_admin_user().await?;

    app.get("/roles")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Security/Roles")
        .has("roles")
        .has("permissions");

    app.post("/roles")
        .acting_as(&user)
        .form([
            ("name", "Soporte Regional".to_string()),
            ("description", "Atención en agencias".to_string()),
            ("permission_ids[0]", perms[0].id.to_string()),
            ("permission_ids[1]", perms[1].id.to_string()),
        ])
        .await
        .assert_redirect_to("/roles");

    let role = Role::query()
        .with(Role::permissions)
        .filter(Role::slug.eq("soporte-regional"))
        .first_or_fail()
        .await?;
    assert_eq!(role.permissions.len(), 2);

    app.put(format!("/roles/{}", role.id))
        .acting_as(&user)
        .form([
            ("name", "Soporte Cusco".to_string()),
            ("description", "Atención sede Cusco".to_string()),
            ("permission_ids[0]", perms[2].id.to_string()),
        ])
        .await
        .assert_redirect_to("/roles");

    let updated = Role::query().with(Role::permissions).find_or_fail(role.id).await?;
    assert_eq!(updated.name, "Soporte Cusco");
    assert_eq!(updated.slug, "soporte-cusco");
    assert_eq!(updated.permissions.len(), 1);
    assert_eq!(updated.permissions[0].id, perms[2].id);

    app.delete(format!("/roles/{}", role.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/roles");
    assert!(Role::find(role.id).await?.is_none());

    let system_role = Role::query()
        .filter(Role::slug.eq(ADMIN_ROLE_SLUG))
        .first_or_fail()
        .await?;

    app.delete(format!("/roles/{}", system_role.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/roles");
    assert!(Role::find(system_role.id).await?.is_some());

    Ok(())
}

#[laravel::test]
async fn usuarios_crud_syncs_roles_and_blocks_self_delete_and_self_demotion(app: Application) -> laravel::Result<()> {
    let current = create_admin_user().await?;
    let role_a = Role::factory().create().await?;
    let role_b = Role::factory().create().await?;

    app.get("/usuarios")
        .acting_as(&current)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Security/Usuarios")
        .has("usuarios")
        .has("roles");

    app.post("/usuarios")
        .acting_as(&current)
        .form([
            ("name", "Ana Pérez".to_string()),
            ("email", "ANA@ANDES.PE".to_string()),
            ("password", "SecretPass123!".to_string()),
            ("password_confirmation", "SecretPass123!".to_string()),
            ("role_ids[0]", role_a.id.to_string()),
        ])
        .await
        .assert_redirect_to("/usuarios");

    let created = User::query()
        .with(User::roles)
        .filter(User::email.eq("ana@andes.pe"))
        .first_or_fail()
        .await?;
    assert_eq!(created.roles.len(), 1);
    assert_eq!(created.roles[0].id, role_a.id);

    app.put(format!("/usuarios/{}", created.id))
        .acting_as(&current)
        .form([
            ("name", "Ana Pérez Gómez".to_string()),
            ("email", "ana@andes.pe".to_string()),
            ("role_ids[0]", role_b.id.to_string()),
        ])
        .await
        .assert_redirect_to("/usuarios");

    let updated = User::query().with(User::roles).find_or_fail(created.id).await?;
    assert_eq!(updated.name, "Ana Pérez Gómez");
    assert_eq!(updated.roles.len(), 1);
    assert_eq!(updated.roles[0].id, role_b.id);

    app.put(format!("/usuarios/{}", current.id))
        .acting_as(&current)
        .form([
            ("name", current.name.clone()),
            ("email", current.email.clone()),
            ("role_ids[0]", role_a.id.to_string()),
        ])
        .await
        .assert_redirect_to("/usuarios");
    assert!(current.is_system_admin().await?);

    app.delete(format!("/usuarios/{}", current.id))
        .acting_as(&current)
        .await
        .assert_redirect_to("/usuarios");
    assert!(User::find(current.id).await?.is_some());

    app.delete(format!("/usuarios/{}", created.id))
        .acting_as(&current)
        .await
        .assert_redirect_to("/usuarios");
    assert!(User::find(created.id).await?.is_none());

    Ok(())
}

#[laravel::test]
async fn auditor_and_tecnico_roles_are_restricted_from_editing_and_security_modules(
    app: Application,
) -> laravel::Result<()> {
    let (auditor, _) = create_user_with_role(
        "auditor-consulta",
        "Auditor / Consulta",
        &[
            "dashboard.view",
            "computadoras.view",
            "impresoras.view",
            "bitacora.view",
        ],
    )
    .await?;

    let (tecnico, _) = create_user_with_role(
        "tecnico-soporte",
        "Técnico Soporte",
        &[
            "dashboard.view",
            "computadoras.view",
            "computadoras.manage",
            "impresoras.view",
            "impresoras.manage",
            "contabilletes.manage",
            "mantenimientos.manage",
            "informes.manage",
        ],
    )
    .await?;

    let roleless = User::factory().create().await?;

    let oficina = Oficina::factory().create().await?;
    let tipo = TipoEquipo::factory().create().await?;
    let hardware = Hardware::factory().create().await?;
    let marca = Marca::factory().create().await?;
    let modelo = create!(Modelo {
        nombre_modelo: "ThinkCentre M70s",
        marca_id: marca.id,
    })
    .await?;
    let so = SistemaOperativo::factory().create().await?;
    let pc = create!(Computadora {
        nombre_dispositivo: "PC-AUDIT-01",
        numero_serie: "SN-AUDIT-01",
        estado_equipo: "Operativo",
        oficina_id: oficina.id,
        tipoequipo_id: tipo.id,
        hardware_id: hardware.id,
        modelo_id: modelo.id,
        sistemaoperativo_id: so.id,
    })
    .await?;

    // Auditor can view allowed modules...
    app.get("/computadoras").acting_as(&auditor).await.assert_ok();
    app.get("/impresoras").acting_as(&auditor).await.assert_ok();
    app.get("/bitacora").acting_as(&auditor).await.assert_ok();

    // Auditor cannot edit/create/delete/export computadoras...
    app.post("/computadoras")
        .acting_as(&auditor)
        .form([("nombre_dispositivo", "HACK")])
        .await
        .assert_forbidden();
    app.put(format!("/computadoras/{}", pc.id))
        .acting_as(&auditor)
        .form([("nombre_dispositivo", "HACK")])
        .await
        .assert_forbidden();
    app.delete(format!("/computadoras/{}", pc.id))
        .acting_as(&auditor)
        .await
        .assert_forbidden();
    app.get("/computadoras-export/excel")
        .acting_as(&auditor)
        .await
        .assert_forbidden();

    // Neither Auditor nor Técnico can access Usuarios, Roles, Catalogs, or Internet...
    for restricted_user in [&auditor, &tecnico, &roleless] {
        app.get("/usuarios").acting_as(restricted_user).await.assert_forbidden();
        app.post("/usuarios")
            .acting_as(restricted_user)
            .form([("name", "Test")])
            .await
            .assert_forbidden();
        app.get("/roles").acting_as(restricted_user).await.assert_forbidden();
        app.post("/roles")
            .acting_as(restricted_user)
            .form([("name", "Super")])
            .await
            .assert_forbidden();
        app.get("/agencias").acting_as(restricted_user).await.assert_forbidden();
        app.get("/servicios-internet")
            .acting_as(restricted_user)
            .await
            .assert_forbidden();
        app.post("/register")
            .acting_as(restricted_user)
            .form([
                ("name", "Intruso"),
                ("email", "intruso@andes.pe"),
                ("password", "SecretPass123!"),
                ("password_confirmation", "SecretPass123!"),
            ])
            .await
            .assert_forbidden();
    }

    // Roleless user can only access /profile...
    app.get("/dashboard").acting_as(&roleless).await.assert_forbidden();
    app.get("/computadoras").acting_as(&roleless).await.assert_forbidden();
    app.get("/profile").acting_as(&roleless).await.assert_ok();

    Ok(())
}

#[laravel::test]
async fn user_manager_without_roles_permission_cannot_escalate_privileges(app: Application) -> laravel::Result<()> {
    let admin = create_admin_user().await?;
    let admin_role = Role::query()
        .filter(Role::slug.eq(ADMIN_ROLE_SLUG))
        .first_or_fail()
        .await?;

    let (user_mgr, _) = create_user_with_role("gestor-usuarios", "Gestor Usuarios", &["users.manage"]).await?;
    let (_, basic_role) = create_user_with_role("consulta-basica", "Consulta Básica", &["dashboard.view"]).await?;

    // User manager cannot access /roles...
    app.get("/roles").acting_as(&user_mgr).await.assert_forbidden();

    // User manager can assign a non-privileged role to a regular user...
    let target = User::factory().create().await?;
    app.put(format!("/usuarios/{}", target.id))
        .acting_as(&user_mgr)
        .form([
            ("name", target.name.clone()),
            ("email", target.email.clone()),
            ("role_ids[0]", basic_role.id.to_string()),
        ])
        .await
        .assert_redirect_to("/usuarios");

    // User manager CANNOT assign administrador-ti to themselves or another user...
    app.put(format!("/usuarios/{}", user_mgr.id))
        .acting_as(&user_mgr)
        .form([
            ("name", user_mgr.name.clone()),
            ("email", user_mgr.email.clone()),
            ("role_ids[0]", admin_role.id.to_string()),
        ])
        .await
        .assert_forbidden();

    // User manager CANNOT edit or delete an Administrador TI account...
    app.put(format!("/usuarios/{}", admin.id))
        .acting_as(&user_mgr)
        .form([("name", "Hacked Admin".to_string()), ("email", admin.email.clone())])
        .await
        .assert_forbidden();
    app.delete(format!("/usuarios/{}", admin.id))
        .acting_as(&user_mgr)
        .await
        .assert_forbidden();

    Ok(())
}
