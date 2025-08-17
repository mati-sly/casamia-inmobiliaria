import { useState } from "react";
import Swal from "sweetalert2";
import { useNavigate, Link } from "react-router-dom";

export default function Registrarme() {
  const [formData, setFormData] = useState({
    tipoUsuario: "", rut: "", nombres: "", apellidoPaterno: "", apellidoMaterno: "",
    fechaNacimiento: "", correo: "", clave: "", confirmarclave: "", sexo: "", cel: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Validaciones corregidas
  const validators = {
    rut: (v) => !v ? "El RUT es requerido" : (/^[0-9]{7,8}-[0-9Kk]{1}$/.test(v) ? "" : "Formato: 12345678-9"),
    correo: (v) => !v ? "El correo es requerido" : (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v) ? "" : "Email inválido"),
    clave: (v) => !v ? "La contraseña es requerida" : (v.length >= 8 && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])/.test(v) ? "" : "Min 8 chars, may/min/num/especial"),
    cel: (v) => !v ? "El teléfono es requerido" : (/^(\+?56\s?)?9\s?\d{4}\s?\d{4}$/.test(v) ? "" : "Formato: +56 9 1234 5678"),
    nombres: (v) => !v ? "Los nombres son requeridos" : (v.trim().length >= 2 ? "" : "Mínimo 2 caracteres"),
    apellidoPaterno: (v) => !v ? "El apellido paterno es requerido" : (v.trim().length >= 2 ? "" : "Mínimo 2 caracteres"),
    apellidoMaterno: (v) => !v ? "El apellido materno es requerido" : (v.trim().length >= 2 ? "" : "Mínimo 2 caracteres"),
    confirmarclave: (v) => !v ? "Confirme su contraseña" : (v === formData.clave ? "" : "Las contraseñas no coinciden"),
    tipoUsuario: (v) => !v ? "Seleccione un tipo de usuario" : "",
    sexo: (v) => !v ? "Seleccione su sexo" : "",
    fechaNacimiento: (v) => {
      if (!v) return "La fecha de nacimiento es requerida";
      const fechaNac = new Date(v);
      const hoy = new Date();
      const edad = hoy.getFullYear() - fechaNac.getFullYear();
      return edad >= 18 ? "" : "Debe ser mayor de 18 años";
    }
  };

  // ✅ Formateo automático corregido
  const formatters = {
    rut: (v) => {
      let clean = v.replace(/[^0-9kK]/g, '');
      if (clean.length >= 2) {
        const body = clean.slice(0, -1);
        const dv = clean.slice(-1);
        return body + '-' + dv;
      }
      return clean;
    },
    cel: (v) => {
      let clean = v.replace(/[^0-9]/g, '');
      if (clean.startsWith('56')) clean = clean.substring(2);
      if (clean.length >= 8) {
        return '+56 ' + clean.substring(0, 1) + ' ' + clean.substring(1, 5) + ' ' + clean.substring(5, 9);
      }
      return v;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const formatted = formatters[name] ? formatters[name](value) : value;
    
    setFormData(prev => ({ ...prev, [name]: formatted }));
    
    if (validators[name]) {
      const error = validators[name](formatted);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
    
    // Revalidar confirmación si cambia la clave
    if (name === 'clave' && formData.confirmarclave) {
      const confirmError = formData.confirmarclave === formatted ? "" : "Las contraseñas no coinciden";
      setErrors(prev => ({ ...prev, confirmarclave: confirmError }));
    }
  };

  const isValid = () => Object.keys(formData).every(k => {
    const value = formData[k];
    const error = validators[k] ? validators[k](value) : "";
    return !error;
  });

  const getClass = (field) => `form-control${formData[field] ? (errors[field] ? ' is-invalid' : ' is-valid') : ''}`;

  // ✅ FUNCIÓN PARA OBTENER URL DINÁMICA
  const getBaseURL = () => {
    const host = window.location.hostname;
    const port = window.location.port;
    return `http://${host}${port ? ':' + port : ''}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar todo antes de enviar
    const newErrors = {};
    Object.keys(validators).forEach(k => {
      const error = validators[k](formData[k]);
      if (error) newErrors[k] = error;
    });
    
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      Swal.fire({ 
        icon: "error", 
        title: "Formulario incompleto",
        text: "Por favor, corrija los errores marcados en rojo"
      });
      return;
    }

    setLoading(true);
    try {
      console.log('🌐 Intentando registro...');

      // ✅ USAR PROXY DE VITE (más confiable)
      const response = await fetch('/registro_consulta.php', {
        method: 'POST',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          rut: formData.rut, 
          nombres: formData.nombres, 
          apellidoPaterno: formData.apellidoPaterno,
          apellidoMaterno: formData.apellidoMaterno, 
          fechaNacimiento: formData.fechaNacimiento,
          usuario: formData.correo, 
          clave: formData.clave, 
          sexo: formData.sexo,
          cel: formData.cel, 
          tipoUsuario: formData.tipoUsuario, 
          estado: 1
        })
      });

      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📥 Response data:', data);
      
      if (data.success) {
        Swal.fire({
          icon: "success", 
          title: "¡Registro exitoso!",
          html: `
            <div style="text-align: center;">
              <p><strong>¡Bienvenido a Casa Mía Inmobiliaria!</strong></p>
              <p>Cuenta creada exitosamente como <strong>${formData.tipoUsuario}</strong></p>
              <hr>
              <p style="color: #666; font-size: 0.9em;">
                <i class="fas fa-info-circle"></i> Ya puedes iniciar sesión con tu cuenta
              </p>
            </div>
          `,
          confirmButtonText: "Ir al Login", 
          showCancelButton: true, 
          cancelButtonText: "Quedar aquí"
        }).then(result => {
          if (result.isConfirmed) {
            navigate("/login");
          }
        });
      } else {
        let msg = data.message || "Error en el registro";
        
        // Mensajes específicos según el error
        if (msg.includes("usuario") || msg.includes("correo")) {
          msg = "Este correo electrónico ya está registrado";
        } else if (msg.includes("rut")) {
          msg = "Este RUT ya está registrado";
        }
        
        Swal.fire({ 
          icon: "error", 
          title: "Error en el registro", 
          text: msg 
        });
      }
    } catch (error) {
      console.error('❌ Error en registro:', error);
      
      // ✅ FALLBACK: Intentar con URL completa si el proxy falla
      try {
        console.log('🔄 Intentando con URL completa...');
        const baseURL = getBaseURL();
        const fallbackResponse = await fetch(`${baseURL}/registro_consulta.php`, {
          method: 'POST',
          mode: 'cors',
          credentials: 'include',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            rut: formData.rut, 
            nombres: formData.nombres, 
            apellidoPaterno: formData.apellidoPaterno,
            apellidoMaterno: formData.apellidoMaterno, 
            fechaNacimiento: formData.fechaNacimiento,
            usuario: formData.correo, 
            clave: formData.clave, 
            sexo: formData.sexo,
            cel: formData.cel, 
            tipoUsuario: formData.tipoUsuario, 
            estado: 1
          })
        });

        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          if (fallbackData.success) {
            Swal.fire({
              icon: "success", 
              title: "¡Registro exitoso!",
              html: `<p><strong>¡Bienvenido a Casa Mía!</strong></p><p>Cuenta creada como ${formData.tipoUsuario}</p>`,
              confirmButtonText: "Ir al Login", 
              showCancelButton: true, 
              cancelButtonText: "Quedar aquí"
            }).then(result => result.isConfirmed && navigate("/login"));
            return;
          }
        }
      } catch (fallbackError) {
        console.error('❌ Fallback también falló:', fallbackError);
      }
      
      Swal.fire({ 
        icon: "error", 
        title: "Error de conexión",
        html: `
          <p>No se pudo conectar con el servidor.</p>
          <hr>
          <small>
            <strong>Verifica que:</strong><br>
            • El servidor PHP esté funcionando<br>
            • La base de datos esté conectada<br>
            • El proxy de Vite esté configurado
          </small>
        `
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid vh-100 d-flex align-items-center justify-content-center bg-light">
      <button 
        onClick={() => window.location.href = `${getBaseURL()}/index.php`}
        className="position-fixed top-0 start-0 m-3 btn btn-outline-primary btn-sm"
      >
        <i className="fas fa-home"></i> Inicio
      </button>

      <div className="col-md-8 col-lg-6">
        <div className="card shadow-lg">
          <div className="card-header bg-primary text-white text-center">
            <h2 className="mb-0"><i className="fas fa-user-plus me-2"></i>Registro de Usuario</h2>
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              {/* Tipo Usuario */}
              <div className="mb-3">
                <label className="form-label">
                  <i className="fas fa-user-tag me-1"></i>Tipo de usuario:
                </label>
                <select className={getClass('tipoUsuario')} name="tipoUsuario" value={formData.tipoUsuario} onChange={handleChange} disabled={loading}>
                  <option value="">Seleccione una opción</option>
                  <option value="propietario">🏠 Dueño de Inmueble (Propietario)</option>
                  <option value="gestor">👨‍💼 Gestor Inmobiliario</option>
                </select>
                {errors.tipoUsuario && <div className="invalid-feedback d-block">{errors.tipoUsuario}</div>}
              </div>

              <div className="row">
                {/* RUT */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    <i className="fas fa-id-card me-1"></i>RUT:
                  </label>
                  <input 
                    type="text" 
                    className={getClass('rut')} 
                    name="rut" 
                    placeholder="12345678-9" 
                    value={formData.rut} 
                    onChange={handleChange} 
                    disabled={loading} 
                    maxLength="12" 
                  />
                  {errors.rut && <div className="invalid-feedback">{errors.rut}</div>}
                  {!errors.rut && formData.rut && <div className="valid-feedback">RUT válido</div>}
                </div>
                
                {/* Email */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    <i className="fas fa-envelope me-1"></i>Correo Electrónico:
                  </label>
                  <input 
                    type="email" 
                    className={getClass('correo')} 
                    name="correo" 
                    placeholder="ejemplo@correo.com"
                    value={formData.correo} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                  {errors.correo && <div className="invalid-feedback">{errors.correo}</div>}
                  {!errors.correo && formData.correo && <div className="valid-feedback">Email válido</div>}
                </div>
              </div>

              <div className="row">
                {/* Nombres */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">Nombres:</label>
                  <input 
                    type="text" 
                    className={getClass('nombres')} 
                    name="nombres" 
                    placeholder="Ej. Ana María"
                    value={formData.nombres} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                  {errors.nombres && <div className="invalid-feedback">{errors.nombres}</div>}
                </div>
                
                {/* Apellido Paterno */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">Apellido Paterno:</label>
                  <input 
                    type="text" 
                    className={getClass('apellidoPaterno')} 
                    name="apellidoPaterno" 
                    placeholder="Ej. Castillo"
                    value={formData.apellidoPaterno} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                  {errors.apellidoPaterno && <div className="invalid-feedback">{errors.apellidoPaterno}</div>}
                </div>
                
                {/* Apellido Materno */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">Apellido Materno:</label>
                  <input 
                    type="text" 
                    className={getClass('apellidoMaterno')} 
                    name="apellidoMaterno" 
                    placeholder="Ej. Ramírez"
                    value={formData.apellidoMaterno} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                  {errors.apellidoMaterno && <div className="invalid-feedback">{errors.apellidoMaterno}</div>}
                </div>
              </div>

              <div className="row">
                {/* Contraseña */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    <i className="fas fa-lock me-1"></i>Contraseña:
                  </label>
                  <input 
                    type="password" 
                    className={getClass('clave')} 
                    name="clave" 
                    placeholder="Mínimo 8 caracteres"
                    value={formData.clave} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                  {errors.clave && <div className="invalid-feedback">{errors.clave}</div>}
                  {!errors.clave && formData.clave && <div className="valid-feedback">Contraseña segura</div>}
                </div>
                
                {/* Confirmar */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    <i className="fas fa-lock me-1"></i>Confirmar Contraseña:
                  </label>
                  <input 
                    type="password" 
                    className={getClass('confirmarclave')} 
                    name="confirmarclave" 
                    placeholder="Repetir contraseña"
                    value={formData.confirmarclave} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                  {errors.confirmarclave && <div className="invalid-feedback">{errors.confirmarclave}</div>}
                  {!errors.confirmarclave && formData.confirmarclave && formData.clave === formData.confirmarclave && (
                    <div className="valid-feedback">Las contraseñas coinciden</div>
                  )}
                </div>
              </div>

              <div className="row">
                {/* Fecha */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">Fecha de Nacimiento:</label>
                  <input 
                    type="date" 
                    className={getClass('fechaNacimiento')} 
                    name="fechaNacimiento"
                    value={formData.fechaNacimiento} 
                    onChange={handleChange} 
                    disabled={loading}
                    max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]} 
                  />
                  {errors.fechaNacimiento && <div className="invalid-feedback">{errors.fechaNacimiento}</div>}
                </div>
                
                {/* Sexo */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">
                    <i className="fas fa-venus-mars me-1"></i>Sexo:
                  </label>
                  <select className={getClass('sexo')} name="sexo" value={formData.sexo} onChange={handleChange} disabled={loading}>
                    <option value="">Seleccione</option>
                    <option value="femenino">Femenino</option>
                    <option value="masculino">Masculino</option>
                  </select>
                  {errors.sexo && <div className="invalid-feedback d-block">{errors.sexo}</div>}
                </div>
                
                {/* Teléfono */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">
                    <i className="fas fa-mobile-alt me-1"></i>Teléfono Móvil:
                  </label>
                  <input 
                    type="text" 
                    className={getClass('cel')} 
                    name="cel" 
                    placeholder="+56 9 1234 5678"
                    value={formData.cel} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                  {errors.cel && <div className="invalid-feedback">{errors.cel}</div>}
                  {!errors.cel && formData.cel && <div className="valid-feedback">Teléfono válido</div>}
                </div>
              </div>

              {/* Botón */}
              <div className="d-grid mt-4">
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading || !isValid()}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Registrando...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-user-plus me-2"></i>
                      Registrarme
                    </>
                  )}
                </button>
              </div>

              {!isValid() && Object.keys(formData).some(k => formData[k]) && (
                <div className="mt-3 text-center">
                  <small className="text-muted">
                    <i className="fas fa-info-circle me-1"></i>Complete todos los campos correctamente para habilitar el registro
                  </small>
                </div>
              )}
            </form>
          </div>
          <div className="card-footer text-center bg-light">
            <p className="mb-0">¿Ya tienes cuenta? <Link to="/login" className="text-decoration-none fw-bold">Inicia sesión aquí</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}