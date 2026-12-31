use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};

use crate::models::User;

pub async fn show(auth: Auth<User>) -> laravel::Result<Page> {
    let user = auth.user().await?;

    Ok(inertia::render("Welcome", props! { authenticated => user.is_some() }))
}
