# JOBEN SRL — sitio web estático

Sitio web estático de JOBEN SRL. La página de entrada está en `index.html` y
redirige a `inicio/index.html`. Conserva las carpetas y los archivos de
recursos: las páginas usan rutas relativas para cargar imágenes, estilos y
scripts.

## Ver el sitio localmente

Abre `index.html` en un navegador. Para probarlo como sitio servido, inicia un
servidor estático desde esta carpeta y abre la dirección local que indique.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a la rama `main` de un repositorio de
   GitHub.
2. En el repositorio, ve a **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**, selecciona
   `main` y la carpeta `/(root)`, y guarda.
4. Espera a que termine el despliegue y comparte la URL que aparece en esa
   sección.

El archivo `.nojekyll` permite servir directamente los recursos exportados sin
procesarlos con Jekyll.

## Antes de compartir

Este proyecto es una exportación estática, no incluye un servidor ni una base de
datos. El formulario conduce a WhatsApp y requiere conexión a Internet; mapas,
redes sociales y otros enlaces externos también dependen de sus respectivos
servicios. Revisa los datos de contacto y prueba la URL publicada antes de
compartirla.
