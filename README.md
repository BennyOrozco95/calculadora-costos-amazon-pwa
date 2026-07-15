# Calculadora de costos Amazon PWA

Aplicación web progresiva para estimar el costo neto de una orden de Amazon México. Permite agregar varios productos, combinar promociones y conservar la orden en el navegador.

## Promociones soportadas

- Cupón fijo por unidad y cupón fijo total.
- Cupón porcentual.
- Planea y Ahorra.
- Descuentos de 5 unidades o más, 10 unidades o más y 10% en cualquier 5.
- Promoción 3x2.

Los descuentos son acumulables e independientes: cada descuento porcentual se calcula sobre el subtotal original de su producto (`precio base × cantidad`). Los importes se redondean a centavos. La promoción 3x2 descuenta una unidad por cada grupo completo de tres.

## Ejecutar localmente

Requiere Node.js 22 o posterior.

```bash
npm install
npm run dev
```

## Pruebas y compilación

```bash
npm run test
npm run build
```

Las pruebas cubren cada promoción, el redondeo y los dos escenarios obligatorios, incluido el total de orden de `$546.50`.

## PWA

La aplicación contiene manifiesto, icono y service worker. Después de la primera visita, Chrome para Android mostrará **Instalar aplicación** o **Agregar a pantalla principal** en el menú del navegador.

## Publicación en GitHub Pages

1. Crea un repositorio llamado `calculadora-costos-amazon-pwa` y sube estos archivos a la rama `main`.
2. En **Settings → Pages**, selecciona **GitHub Actions** como fuente.
3. El workflow `.github/workflows/deploy.yml` ejecutará pruebas, generará `dist` y publicará la aplicación.
4. La URL resultante será `https://TU-USUARIO.github.io/calculadora-costos-amazon-pwa/`.

Si cambias el nombre del repositorio, actualiza la propiedad `base` de `vite.config.ts` para que coincida con `/<nombre-del-repositorio>/`.
