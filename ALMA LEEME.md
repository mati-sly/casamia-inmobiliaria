# Resumen: Sistema de Recuperación de Contraseña con Código por Email

## 1. Flujo general

- Usuario ingresa su correo en el formulario de recuperación.
- Se valida el correo en el frontend.
- Se envía el correo al backend para generar un código.
- Backend genera un código de 6 dígitos, lo guarda con fecha de expiración (2 minutos).
- Backend envía el código al correo usando PHPMailer.
- Frontend muestra un modal para que el usuario ingrese el código recibido.
- Backend valida el código y la expiración.
- Si el código es válido, el frontend pide una nueva contraseña.
- Backend actualiza la contraseña en la base de datos (campo `clave`) con hash.
- Código se elimina para que no se pueda reutilizar.

---

## 2. Código PHP (`codigo_recuperacion.php`)

- Usa `mysqli` para consultas seguras.
- Usa `PHPMailer` configurado con SMTP de Gmail.
- Usa `REPLACE INTO` para guardar el código y su expiración.
- Función `respuesta_json` para enviar respuesta JSON al frontend.
- Validación del correo y existencia en tabla `usuarios`.
- Generación y envío de código si no se recibe `codigo`.
- Validación del código recibido.
- Actualización de la contraseña con `password_hash()` (en la columna `clave`).
- Eliminación del código después del cambio de contraseña.

📌 **Importante**: la columna de contraseña se llama `clave`, no `contrasena`.

---

## 3. Código frontend (`recuperar.html`)

- Formulario simple para ingresar correo.
- Validación básica de formato de email.
- Usa `fetch()` para comunicación con backend.
- SweetAlert2 se usa para:
  - Pedir el código con temporizador.
  - Validar el código.
  - Pedir nueva contraseña.
  - Mostrar mensajes de éxito o error.

---

## 4. Configuración PHPMailer

- Servicio de correo usado para enviar el código.
- SMTP:
  - Host: `smtp.gmail.com`
  - Puerto: `587`
  - Seguridad: `tls`
  - Usuario: correo configurado (ej: `matias34890@gmail.com`)
  - Contraseña: contraseña de aplicación (generada en tu cuenta de Google)

---

## 5. Tabla MySQL `codigos_recuperacion`

```sql
CREATE TABLE codigos_recuperacion (
  correo VARCHAR(255) PRIMARY KEY,
  codigo CHAR(6) NOT NULL,
  expira DATETIME NOT NULL
);


## 6. Archivos que NO SE DEBEN MODIFICAR

A continuación, se listan los archivos y carpetas que no se deben tocar, y el motivo de cada uno:

### 1. `recuperar.html`

- Es la vista completa del sistema de recuperación.
- Tiene validaciones, lógica de interacción y flujos SweetAlert ya configurados.
- **Modificarlo puede romper el flujo completo.**

### 2. `codigo_recuperacion.php`

- Lógica crítica del backend: generación de código, validación, actualización de contraseña.
- Seguridad y validación delicada.
- **Cambiarlo sin saber puede romper la recuperación o comprometer la seguridad.**

### 3. `composer.json` y `composer.lock`

- Archivos generados por Composer para manejar dependencias (como PHPMailer).
- `composer.json`: define qué librerías usa el sistema.
- `composer.lock`: guarda exactamente qué versiones están instaladas.
- **Modificar esto puede romper el entorno o causar errores en PHPMailer.**

### 4. Carpeta `vendor/`

- Contiene todo el código de las dependencias instaladas (PHPMailer, etc).
- Es administrada por Composer.
- **No se debe tocar a mano. Solo Composer puede gestionarla.**

> ⛔ **Si no sabes exactamente lo que haces, NO edites ninguno de estos elementos.**

Archivos y carpetas que NO debes modificar

    recuperar.html

        ¿Para qué sirve?
        Contiene todo el flujo visual y las validaciones del formulario.

        ¿Por qué no modificarlo?
        Si lo editas sin saber, puedes romper la lógica del temporizador o de la validación.

    codigo_recuperacion.php

        ¿Para qué sirve?
        Archivo principal que procesa el código, verificación y cambio de clave.

        ¿Por qué no modificarlo?
        Cualquier error aquí podría comprometer la seguridad o romper la funcionalidad.

    composer.json

        ¿Para qué sirve?
        Declara las dependencias necesarias del proyecto.

        ¿Por qué no modificarlo?
        Si lo modificas incorrectamente, puedes eliminar PHPMailer o desconfigurar el entorno.

    composer.lock

        ¿Para qué sirve?
        Registra las versiones exactas de las dependencias instaladas.

        ¿Por qué no modificarlo?
        Composer usa este archivo para que todo funcione igual en todos los entornos.

    vendor/

        ¿Para qué sirve?
        Carpeta generada automáticamente por Composer. Contiene PHPMailer y librerías.

        ¿Por qué no modificarlo?
        No se debe modificar manualmente. Los cambios se hacen con composer install o composer update.

    ⚠️ Importante: Si necesitas modificar algo, pregunta antes o haz una copia de respaldo.
    Estos archivos están configurados correctamente y son esenciales para que el sistema funcione.

✅ Estado actual: FUNCIONANDO CORRECTAMENTE

    Verificado con cuenta Gmail real.

    Validaciones activas.

    Expiración del código funcionando.

    Cambio de contraseña asegurado con password_hash.


    LO PUSE 2 VECES POR SI ACASO JEJEJEJ


