use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{
    agencias, bitacora, computadora_exports, computadora_hojas_vida, computadora_sugerencias, computadoras,
    contabillete_exports, contabillete_hojas_vida, contabillete_sugerencias, contabilletes, dashboard, hardwares,
    impresora_exports, impresora_hojas_vida, impresora_informes_historial, impresora_sugerencias, impresoras,
    incidencias, informe_impresora_impresiones, informes_impresora, mantenimientos, marcas, modelos, oficinas, profile,
    profile_passwords, registrations, responsables, servicio_internet_exports, servicios_internet, sessions,
    sistemaoperativos, tipoequipos, welcome,
};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
        route.get("/register", registrations::create);
    });

    route.post("/register", registrations::store);

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);
        route.get("/dashboard", dashboard::show);

        route.get("/profile", profile::edit);
        route.patch("/profile", profile::update);
        route.put("/profile/password", profile_passwords::update);

        route.get("/agencias", agencias::index);
        route.post("/agencias", agencias::store);
        route.put("/agencias/{agencia}", agencias::update);
        route.delete("/agencias/{agencia}", agencias::destroy);

        route.get("/oficinas", oficinas::index);
        route.post("/oficinas", oficinas::store);
        route.put("/oficinas/{oficina}", oficinas::update);
        route.delete("/oficinas/{oficina}", oficinas::destroy);

        route.get("/marcas", marcas::index);
        route.post("/marcas", marcas::store);
        route.put("/marcas/{marca}", marcas::update);
        route.delete("/marcas/{marca}", marcas::destroy);

        route.get("/modelos", modelos::index);
        route.post("/modelos", modelos::store);
        route.put("/modelos/{modelo}", modelos::update);
        route.delete("/modelos/{modelo}", modelos::destroy);

        route.get("/tipoequipos", tipoequipos::index);
        route.post("/tipoequipos", tipoequipos::store);
        route.put("/tipoequipos/{tipo_equipo}", tipoequipos::update);
        route.delete("/tipoequipos/{tipo_equipo}", tipoequipos::destroy);

        route.get("/hardwares", hardwares::index);
        route.post("/hardwares", hardwares::store);
        route.put("/hardwares/{hardware}", hardwares::update);
        route.delete("/hardwares/{hardware}", hardwares::destroy);

        route.get("/sistemaoperativos", sistemaoperativos::index);
        route.post("/sistemaoperativos", sistemaoperativos::store);
        route.put("/sistemaoperativos/{sistema_operativo}", sistemaoperativos::update);
        route.delete("/sistemaoperativos/{sistema_operativo}", sistemaoperativos::destroy);

        route.get("/responsables", responsables::index);
        route.post("/responsables", responsables::store);
        route.get("/responsables/{responsable}", responsables::show);
        route.put("/responsables/{responsable}", responsables::update);
        route.delete("/responsables/{responsable}", responsables::destroy);

        route.prefix("/admin").group(|route| {
            route.get("/computadoras/sugerencias", computadora_sugerencias::index);
            route.get("/computadoras", computadoras::index);
            route.post("/computadoras", computadoras::store);
            route.put("/computadoras/{computadora}", computadoras::update);
            route.delete("/computadoras/{computadora}", computadoras::destroy);
            route.get("/computadoras/{computadora}/hoja-vida", computadora_hojas_vida::show);
            route.get("/computadoras-export/excel", computadora_exports::show);

            route.get("/impresoras/sugerencias", impresora_sugerencias::index);
            route.get("/impresoras", impresoras::index);
            route.post("/impresoras", impresoras::store);
            route.put("/impresoras/{impresora}", impresoras::update);
            route.delete("/impresoras/{impresora}", impresoras::destroy);
            route.get("/impresoras/{impresora}/hoja-vida", impresora_hojas_vida::show);
            route.get("/impresoras-export/excel", impresora_exports::show);

            route.get("/contabilletes/sugerencias", contabillete_sugerencias::index);
            route.get("/contabilletes", contabilletes::index);
            route.post("/contabilletes", contabilletes::store);
            route.put("/contabilletes/{contabillete}", contabilletes::update);
            route.delete("/contabilletes/{contabillete}", contabilletes::destroy);
            route.get("/contabilletes/{contabillete}/hoja-vida", contabillete_hojas_vida::show);
            route.get("/contabilletes-export/excel", contabillete_exports::show);

            route.get("/mantenimientos", mantenimientos::index);
            route.post("/mantenimientos", mantenimientos::store);
            route.put("/mantenimientos/{mantenimiento}", mantenimientos::update);
            route.delete("/mantenimientos/{mantenimiento}", mantenimientos::destroy);

            route.get("/informes-impresora", informes_impresora::index);
            route.get("/impresoras/{impresora}/informes/create", informes_impresora::create);
            route.post("/impresoras/{impresora}/informes", informes_impresora::store);
            route.get(
                "/impresoras/{impresora}/informes/historial",
                impresora_informes_historial::show,
            );
            route.get("/informes-impresora/{informe_impresora}", informes_impresora::show);
            route.get(
                "/informes-impresora/{informe_impresora}/imprimir",
                informe_impresora_impresiones::show,
            );
            route.delete("/informes-impresora/{informe_impresora}", informes_impresora::destroy);

            route.get("/servicios-internet", servicios_internet::index);
            route.post("/servicios-internet", servicios_internet::store);
            route.put("/servicios-internet/{servicio_internet}", servicios_internet::update);
            route.delete("/servicios-internet/{servicio_internet}", servicios_internet::destroy);
            route.get("/servicios-internet-export/excel", servicio_internet_exports::show);

            route.get("/incidencias", incidencias::index);
            route.post("/incidencias", incidencias::store);
            route.put("/incidencias/{incidencia}", incidencias::update);
            route.delete("/incidencias/{incidencia}", incidencias::destroy);

            route.get("/bitacora", bitacora::index);
        });
    });

    route.fallback(async || laravel::abort(404));
}
