use laravel::hash::Password;
use laravel::inertia;
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{User, UserPolicy};

#[laravel::input]
#[validate(authenticated)]
pub struct RegisterInput {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

pub async fn store(
    Authenticated(current): Authenticated<User>,
    Valid(form): Valid<RegisterInput>,
) -> laravel::Result<Redirect> {
    current.authorize(UserPolicy::create, ()).await?;

    create!(User {
        name: &form.name,
        email: &form.email,
        email_verified_at: laravel::now(),
        password: &form.password,
    })
    .await?;

    inertia::flash("toast", "Usuario registrado correctamente.")?;

    Ok(Redirect::back())
}
