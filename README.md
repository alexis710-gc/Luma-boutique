# Tienda de ropa de mujer

Catálogo público en Nuxt 3, Supabase y Pinia. Las clientas no crean cuentas ni pagan dentro del sitio: el pedido se confirma por WhatsApp.

## Requisitos

- Node.js 20 o superior y npm.
- Un proyecto gratuito de Supabase.

## Preparar Supabase

1. En el panel de Supabase, abre **SQL Editor** y ejecuta el contenido de [`supabase/schema.sql`](./supabase/schema.sql).
2. En **Authentication → Sign In / Providers**, desactiva el registro público de usuarios.
3. En **Project Settings → API**, copia la **Project URL** y la clave pública **anon** (o publishable). Nunca uses la clave `service_role` en la aplicación.
4. En **Table Editor → site_settings**, edita la fila con `id = 1`: define `store_name`, `whatsapp_number` (código de país, solo dígitos; por ejemplo `503...`) y `message_template`.
5. El esquema crea el bucket público `product-images`. No hay productos iniciales; agrégalos desde el panel de administración.
6. Ejecuta [`supabase/migrations/20261202_admin_metrics.sql`](./supabase/migrations/20261202_admin_metrics.sql) desde SQL Editor. Esta migración agrega las tablas de vistas de producto y ventas confirmadas para el panel.
7. En **Authentication → Users**, crea manualmente el usuario administrador. Mantén desactivado el registro público.

## Ejecutar en local

Desde la carpeta del proyecto:

```bash
npm install
cp .env.example .env
```

Edita `.env` con los datos del proyecto:

```dotenv
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_KEY=tu_clave_anon_publica
```

Si todavía no tienes un proyecto, puedes arrancar Nuxt sin `.env`: mostrará una pantalla de configuración en vez de intentar crear un cliente Supabase vacío. Al añadir credenciales reales, reinicia `npm run dev` para cargar el módulo.

Inicia el servidor:

```bash
npm run dev
```

Abre la URL local indicada por Nuxt (normalmente `http://localhost:3000`). Para generar el build de producción, usa `npm run build`; para servirlo localmente, `npm run preview`.

## Notas de configuración

- El encabezado y el pie de página muestran la marca LUMA. Puedes actualizar el nombre de marca y los datos de contacto desde **Admin → Ajustes**.
- La identidad visual usa verde salvia y rosa tomados del logotipo, con marfil y salvia oscura como fondos y texto. Los colores se configuran en `tailwind.config.ts`.
- El encabezado usa una marca tipográfica; la portada usa una composición de color sin imagen de logo. La tipografía combina Cormorant Garamond para titulares y DM Sans para lectura.
- Los precios se presentan en dólares de EE. UU. con formato regional de El Salvador.
- Las páginas públicas usan `swr: 60`. El carrito no se renderiza en servidor para evitar leer `localStorage` durante SSR.
- El carrito queda en el navegador. Antes de enviar, la app consulta de nuevo los productos, actualiza precios y quita productos que estén agotados o inactivos. El pedido largo primero omite los enlaces por producto; si aun así supera el límite aproximado de WhatsApp, solicita dividirlo.
- Las inserciones de analítica se envían en segundo plano y no bloquean la apertura de WhatsApp.
- El repositorio no incluye secretos ni una clave `service_role`.
- El panel de administración se abre en `/admin/login`. Desde ahí puedes publicar/editar productos, subir fotos, ajustar la tienda y revisar métricas.
- Las ventas se registran manualmente desde **Estadísticas** después de confirmarlas con la clienta. Un clic o pedido por WhatsApp no se cuenta como venta.

## Fases

- El catálogo público incluye filtros de talla, color, disponibilidad y precio dentro de cada categoría.
- **Administración:** `/admin/login` permite gestionar prendas, categorías, fotos, ajustes y métricas.
- Las vistas de producto y las ventas confirmadas requieren la migración adicional indicada arriba.
