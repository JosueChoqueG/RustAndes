use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};

use crate::models::{Computadora, Impresora, Oficina, User};

pub async fn show(auth: Auth<User>) -> laravel::Result<Page> {
    let user = auth.user().await?;
    let total_equipos = Computadora::query().count().await.unwrap_or(0);
    let total_impresoras = Impresora::query().count().await.unwrap_or(0);
    let total_oficinas = Oficina::query().count().await.unwrap_or(0);

    Ok(inertia::render(
        "Welcome",
        props! {
            authenticated => user.is_some(),
            stats => serde_json::json!({
                "equipos": total_equipos,
                "impresoras": total_impresoras,
                "oficinas": total_oficinas,
            }),
        },
    ))
}
