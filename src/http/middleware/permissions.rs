use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::User;

#[middleware]
pub async fn require_permission(
    auth: Auth<User>,
    request: Request,
    next: Next,
    permission: &'static str,
) -> laravel::Result<Response> {
    let Some(user) = auth.user().await? else {
        laravel::abort!(403, "No tienes permisos para acceder a este módulo.");
    };

    if !user.has_permission(permission).await? {
        laravel::abort!(403, "No tienes permisos para realizar esta acción.");
    }

    Ok(next.run(request).await)
}

#[middleware]
pub async fn require_any_permission(
    auth: Auth<User>,
    request: Request,
    next: Next,
    permissions: &'static [&'static str],
) -> laravel::Result<Response> {
    let Some(user) = auth.user().await? else {
        laravel::abort!(403, "No tienes permisos para acceder a este módulo.");
    };

    if !user.has_any_permission(permissions).await? {
        laravel::abort!(403, "No tienes permisos para realizar esta acción.");
    }

    Ok(next.run(request).await)
}
