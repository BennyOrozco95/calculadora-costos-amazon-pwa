# Calculadora de costos Amazon PWA

Aplicación web progresiva para estimar el costo neto de una orden de Amazon en México, con productos guardados localmente en el navegador.

## Promociones soportadas

- Cupón fijo por unidad y cupón fijo total.
- Cupón porcentual.
- Planea y Ahorra.
- Descuentos de 5 o más, 10 o más y 10% en cualquier 5.
- Promoción 3x2.

Los descuentos son acumulables, independientes y se calculan sobre el subtotal original (precio base × cantidad). El resultado se redondea a centavos. La promoción 3x2 descuenta una unidad por cada grupo completo de tres.

## Uso local

```bash
npm install
npm run dev
```

Para ejecutar las pruebas y crear la versión de producción:

```bash
npm run test
npm run build
```

## PWA

La aplicación tiene manifiesto, icono y service worker para uso sin conexión después de la primera visita. En Chrome para Android, abre el menú del navegador y selecciona **Instalar aplicación** o **Agregar a pantalla principal**.

## Publicación

Al hacer push a `main`, GitHub Actions ejecuta pruebas, genera el build y publica en GitHub Pages. La versión publicada estará en `https://USUARIO.github.io/calculadora-costos-amazon-pwa/` cuando se configure Pages como fuente **GitHub Actions** en el repositorio.
