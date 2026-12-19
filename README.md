# velia.uy · sitio público de Velia

Página pública de Velia (Seguridad e IT, marca de Datanet Uruguay). Funciona junto a la app en **app.velia.uy**: el formulario de contacto crea los tickets directamente en la app.

```
velia.uy        → este repositorio (velia-web)
app.velia.uy    → repositorio app-gestion (portal y gestión)
```

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | La página (servicios, cómo trabajamos, portal, preguntas, contacto) |
| `privacidad.html` | Política de privacidad (Ley 18.331) |
| `404.html` | Página de «no encontrada» |
| `assets/app.js` | **Configuración** (WhatsApp, Instagram, LinkedIn, correo) y el formulario |
| `assets/estilo.css` | Diseño (colores de Velia: verde #0f9d75 y negro #111214) |
| `assets/og-velia.png` | Imagen que aparece al compartir el enlace en WhatsApp, LinkedIn, Instagram |
| `robots.txt`, `sitemap.xml` | Para Google |
| `CNAME` | Dominio `velia.uy` |

## 1. Publicar en GitHub Pages

1. En GitHub: **New repository** → nombre `velia-web` → público → *Create*.
2. **Add file → Upload files** → arrastra todo el contenido de esta carpeta (incluida la carpeta `assets` e `icons`) → *Commit*.
3. **Settings → Pages** → *Deploy from a branch* → rama `main`, carpeta `/ (root)` → *Save*.
4. En la misma pantalla, *Custom domain*: `velia.uy` → *Save*. Cuando el DNS esté listo, marca **Enforce HTTPS**.

## 2. DNS del dominio velia.uy

En el panel donde registraste velia.uy:

| Tipo | Nombre | Valor |
|---|---|---|
| A | `@` | 185.199.108.153 |
| A | `@` | 185.199.109.153 |
| A | `@` | 185.199.110.153 |
| A | `@` | 185.199.111.153 |
| CNAME | `www` | `gasadurian-sys.github.io` |

El registro de `app` (CNAME → `gasadurian-sys.github.io`) queda como está.

## 3. Conectar el formulario con la app (Supabase, una sola vez)

Los archivos están en la carpeta `para-app-gestion` (no se suben a este repositorio).

1. **SQL Editor → New query** → pega `web-solicitudes.sql` → **Run**.
2. **Edge Functions → notificar-ticket → Code** → reemplaza todo por el nuevo `index.ts` → **Deploy**. (Verify JWT sigue desactivado.) Guarda también ese archivo en el repositorio `app-gestion`, en `supabase/functions/notificar-ticket/index.ts`.
3. Opcional, en **Edge Functions → Secrets**: `WEB_AVISO` = correos extra que deben recibir cada solicitud (separados por coma). Por defecto avisa a todos los administradores.

Qué pasa cuando alguien envía el formulario:

- **Presupuesto** → ticket `R-AAAA-NNNN` · **Problema** → ticket `I-AAAA-NNNN` (con la urgencia como prioridad) · **Consulta** → solo correo, sin ticket.
- Si el correo ya es contacto de una empresa, el ticket queda en esa empresa; si no, se agrega como **particular**.
- El cliente recibe el aviso «Recibimos tu ticket» con el enlace al portal; los administradores reciben el pedido completo (responder ese correo le contesta al cliente).
- Todo queda también en la tabla `solicitudes_web`.
- Antispam: campo trampa, tiempo mínimo de llenado y límite de 3 envíos por correo y 5 por conexión por hora.

Enlaces directos útiles (para la bio de Instagram, LinkedIn o la firma del correo):

- `https://velia.uy/?tipo=presupuesto#contacto`
- `https://velia.uy/?tipo=problema#contacto`
- `https://velia.uy/?tipo=presupuesto&servicio=Alarma#contacto`

## 4. Completar redes y WhatsApp

Abre `assets/app.js` (lápiz ✏️ en GitHub) y completa al principio:

```js
whatsapp:  '598XXXXXXXX',
instagram: 'https://www.instagram.com/…',
linkedin:  'https://www.linkedin.com/company/…',
```

Lo que esté vacío no se muestra. Al completarlos aparecen el botón flotante de WhatsApp, los íconos del pie y el vínculo de las redes para Google.

## 5. Google

1. **Google Search Console** (search.google.com/search-console) → *Agregar propiedad* → *Dominio* `velia.uy` → verifica con el registro TXT que te da → *Sitemaps* → `sitemap.xml`.
2. **Perfil de Empresa de Google** (business.google.com): crea «Velia» con la categoría *Servicio de sistemas de seguridad*, la web `https://velia.uy` y tus horarios. Es lo que más ayuda a aparecer en búsquedas locales y en Maps.
3. Pon `https://velia.uy` en la bio de Instagram y en la página de LinkedIn: los enlaces desde tus redes también suman.
