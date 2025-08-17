// En lugar de solo redirigir a dashboard.php
// window.location.href = "/dashboard.php";

// Usar esto para pasar los datos:
const params = new URLSearchParams({
  usuario: data.usuario.nombreCompleto,
  tipo: data.usuario.tipoUsuario
});
window.location.href = "/dashboard.php?" + params.toString();
