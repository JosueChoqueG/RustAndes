use app::models::{DEFAULT_PERMISSIONS, Permission, Role, User};
use laravel::model::create;
use laravel::testing::prelude::*;

async fn seed_sample_permissions() -> laravel::Result<Vec<Permission>> {
    let mut created = Vec::new();
    for (name, slug, group_name, description) in DEFAULT_PERMISSIONS.iter().take(3) {
        let perm = create!(Permission {
            name: *name,
            slug: *slug,
            group_name: *group_name,
            description: *description,
        })
        .await?;
        created.push(perm);
    }
    Ok(created)
}

#[laravel::test]
async fn guests_are_redirected_on_security_routes(app: Application) {
    app.get("/usuarios").await.assert_redirect_to("/login");
    app.get("/roles").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn admin_prefix_is_removed_from_app_routes(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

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
    let user = User::factory().create().await?;
    let perms = seed_sample_permissions().await?;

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

    let system_role = create!(Role {
        name: "Administrador TI",
        slug: "administrador-ti",
        description: "Sistema",
        is_system: true,
    })
    .await?;

    app.delete(format!("/roles/{}", system_role.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/roles");
    assert!(Role::find(system_role.id).await?.is_some());

    Ok(())
}

#[laravel::test]
async fn usuarios_crud_syncs_roles_and_blocks_self_delete(app: Application) -> laravel::Result<()> {
    let current = User::factory().create().await?;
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
