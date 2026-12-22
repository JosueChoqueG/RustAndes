use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia;
use laravel::prelude::*;

use crate::http::handlers::profile;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePasswordInput {
    #[validate(required, current_password)]
    pub current_password: Password,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

pub async fn update(auth: Auth<User>, Valid(form): Valid<UpdatePasswordInput>) -> laravel::Result<Redirect> {
    auth.update_password(&form.password).await?;
    inertia::flash("toast", "Contraseña actualizada correctamente.")?;

    Ok(redirect!(profile::edit))
}
