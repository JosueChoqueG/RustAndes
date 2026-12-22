use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::User;

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct UpdateProfileInput {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email, ignore = user))]
    pub email: String,
}

pub async fn edit(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render("Profile/Edit", props! { user })
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<UpdateProfileInput>,
) -> laravel::Result<Redirect> {
    update!(user { ..form }).await?;
    inertia::flash("toast", "Perfil actualizado correctamente.")?;

    Ok(redirect!(edit))
}
