# Subdirección del Kizazo - Tienda Online

## Descripción del proyecto

Proyecto de Desarrollo Fullstack II correspondiente a una tienda online de productos relacionados con "memes". La aplicación permite consultar productos, registrar usuarios, gestionar el carrito, realizar compras simuladas y administrar productos, usuarios y compras según el perfil de cada usuario.

## Tecnologías utilizadas

- React
- JavaScript
- JSX
- Bulma
- CSS
- Vite
- Axios
- CORS
- Atomic Design
- Jasmine
- Karma
- Testing Library
- Git y GitHub

## Organización del proyecto

El frontend utiliza la metodología Atomic Design para organizar y reutilizar los componentes de la interfaz.

| Carpeta | Descripción |
|---|---|
| `src/components/atoms` | Componentes básicos, como botones, imágenes y entradas de texto. |
| `src/components/molecules` | Combinación de componentes básicos, como campos de formularios y fichas de productos. |
| `src/components/organisms` | Secciones completas, como navegación, formularios y catálogo. |
| `src/components/templates` | Estructura general de las páginas. |
| `src/components/pages` | Páginas de la aplicación. |
| `src/context` | Gestión del estado del catálogo, sesión y carrito. |
| `src/services` | Comunicación con la API, almacenamiento y validaciones. |
| `src/styles` | Estilos personalizados de la aplicación. |
| `public` | Imágenes y recursos de la tienda. |
| `tests` | Pruebas de componentes y funciones. |
| `scripts` | Scripts de compilación y pruebas. |
| `server` y `api` | Servidor local para desarrollo y demostración. |

## Funcionalidades

- Registro e inicio de sesión.
- Visualización del catálogo de productos.
- Consulta del detalle de productos.
- Gestión del carrito de compras.
- Finalización de compra simulada.
- Perfil de usuario e historial de compras.
- Panel de administración.
- Gestión de productos y usuarios.
- Consulta de compras.
- Formulario de contacto.

Las compras son simuladas y no requieren datos bancarios ni tarjetas.

## Perfiles de usuario

| Rol | Permisos |
|---|---|
| Administrador | Gestión de productos, usuarios y compras. |
| Vendedor | Consulta de productos y compras. |
| Cliente | Consulta del catálogo, gestión del carrito y realización de compras. |

Los permisos deben ser validados por el backend.

## Integración con el backend

El frontend está preparado para comunicarse mediante Axios con una API REST desarrollada en Java 17 y Spring Boot.

El backend utiliza Spring Security, JWT, Maven y Swagger.

La comunicación se realiza mediante solicitudes HTTP y datos en formato JSON.

| Método | Endpoint del backend | Descripción |
|---|---|---|
| POST | `/api/v1/auth/login` | Inicio de sesión. |
| POST | `/api/v1/auth/register` | Registro de usuarios. |
| GET | `/api/v1/productos` | Consulta de productos. |
| POST | `/api/v1/productos` | Registro de productos. |
| PUT | `/api/v1/productos/{id}` | Actualización de productos. |
| DELETE | `/api/v1/productos/{id}` | Eliminación de productos. |
| GET | `/api/v1/usuarios` | Consulta de usuarios. |
| POST | `/api/v1/boletas` | Registro de compras. |
| GET | `/api/v1/boletas` | Consulta de compras. |
| GET | `/api/v1/boletas/mis-boletas` | Historial de compras del usuario. |

La API local se conserva para desarrollo y demostración. La integración con Spring Boot requiere configurar la dirección del servidor y comprobar la compatibilidad de los endpoints.

## Instalación y ejecución

Requisitos:

- Node.js 22.12 o superior.
- npm.
- Git.

Instalar las dependencias:

```bash
npm ci
```

Ejecutar el proyecto:

```bash
npm run dev
```

Abrir en el navegador la dirección indicada por Vite.

## Variables de entorno

Para la conexión con el backend REST se utiliza la configuración de entorno del frontend.

```env
VITE_API_MODO=rest
VITE_API_BASE_URL=http://
