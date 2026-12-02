// =====================================================================
//  CONFIGURACIÓN DE BOKADO  (el único archivo que tocas para conectar los datos)
//
//  modo:
//   'auto'      (recomendado) usa Supabase si pegaste las claves; si no, el servidor Node si pusiste su dirección;
//               y si no hay ninguno, el MODO DEMOSTRACIÓN (los datos viven solo en el navegador de cada persona).
//   'supabase'  base de datos en la nube; funciona desde GitHub Pages. Ver supabase/LEEME-supabase.md
//   'servidor'  tu servidor Node (carpeta server/). Deja `servidor` vacío si el mismo servidor entrega el sitio.
//   'local'     fuerza el modo demostración.
// =====================================================================
window.BOKADO_CONFIG = {
  modo: 'auto',

  // --- Supabase (Project Settings > API) ---
  supabaseUrl: '',          // ej. 'https://abcdxyz.supabase.co'
  supabaseKey: '',          // la clave "anon public" (es pública por diseño; la seguridad la dan las reglas RLS de supabase/schema.sql)

  // --- Servidor Node (solo si lo usas) ---
  servidor: '',             // ej. 'https://bokado.onrender.com'

  // --- Modo demostración: cuentas Premium de prueba (NO son seguras; solo para ver el panel sin base de datos) ---
  premiumDemo: [
    { usuario: 'demo', clave: 'demo1234', nombre: 'Restaurante Demo' }
  ]
};
