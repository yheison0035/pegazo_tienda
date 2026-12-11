# Paquetes de tema (theme packages)

Un **paquete de tema** es un diseño completo de la tienda: su propio header,
footer, home, catálogo, ficha de producto, carrito, checkout y cuenta. Todos los
paquetes comparten la **misma lógica de negocio** (contextos, hooks de API,
carrito, Wompi): solo cambia la **capa de presentación**.

La empresa usa su paquete con el campo **`company.themePackage`** (distinto de
`company.theme`, que es solo la **paleta de colores**). Es un campo **de pago**:
solo la plataforma (Pegazo) lo cambia tras la compra; la empresa no puede
activarlo sola (no está en `UpdateWebsiteDto`). Si el valor está registrado en
`registry.js` (p. ej. `neon`) se usa ese paquete; si no, cae al `"default"`.

> Un paquete nuevo trae su propia estructura y puede registrar también su paleta
> en `styles/themes.js` para que el diseño y los colores queden alineados.

**Vista previa (tienda demo):** `?themePreview=<id>` fuerza un paquete SIN
guardarlo. Es lo que abre el botón "Previsualizar" del CRM para mostrar la tienda
con ese diseño sin activarlo (no persiste).

## El contrato (slots que exporta un paquete)

Cada paquete exporta por defecto un objeto con estos componentes ("slots"). Un
paquete **puede omitir** cualquier slot: el resolutor rellena los faltantes con
los del paquete `default` (así un tema nuevo se puede construir página por
página, y lo que aún no exista cae al diseño actual).

| Slot          | Qué es                               | Props que recibe                         |
|---------------|--------------------------------------|------------------------------------------|
| `Header`      | Cabecera fija de la tienda           | `ref?`, `navRef?` (para medir altura)    |
| `Footer`      | Pie de página                        | —                                        |
| `SimpleHeader`| Cabecera mínima del checkout         | —                                        |
| `Home`        | Cuerpo de la home                    | —                                        |
| `CategoryView`| Listado de productos por categoría   | `category`, `initialCatalog`             |
| `ProductView` | Ficha de producto (PDP)              | (las mismas que `productPage` hoy)       |
| `CartDrawer`  | Cajón del carrito (global)           | —                                        |
| `CheckoutView`| Cuerpo del checkout                  | —                                        |
| `AccountView` | Cuerpo de "Mi cuenta"                | —                                        |

Los datos NO se pasan a mano: cada slot consume los mismos contextos/hooks
globales (`useWebsiteContext`, `useCart`, `useCustomer`, `useCheckout`,
hooks de `lib/utils/api/...`). Un diseño hecho en Stitch solo tiene que cablear
su JSX a esos mismos hooks.

## Cómo se resuelve

- Cliente: `useThemePackage()` lee `company.theme` del contexto y devuelve el
  objeto de slots (ya con fallback a `default`).
- Páginas de servidor: renderizan el slot con `<ThemeSlot slot="CategoryView" …/>`
  (un componente cliente que resuelve el paquete desde el contexto). También
  existe `resolveThemePackage(key)` para resolver desde un módulo plano.

## Cómo añadir un tema nuevo (p. ej. "neon")

1. Crear `src/themes/neon/index.js` que exporte por defecto un objeto con los
   slots que ese tema redefine (empezar por `Home` está bien).
2. Registrarlo en `src/themes/registry.js`.
3. Lo que el tema no defina cae automáticamente al `default`.
4. (Opcional) tokens/fuentes propios del tema.

El diseño de Stitch (HTML/CSS) se adapta a React dentro de cada slot: se cablean
los mismos hooks de datos y se respeta el contrato de props de arriba.
