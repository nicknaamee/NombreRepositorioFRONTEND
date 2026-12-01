import api from './restClient.js';
import { apiLocal } from './apiLocal.js';

const modo = import.meta.env?.VITE_API_MODO || 'rest';
const claveToken = 'tienda.jwt';
const claveRenovacion = 'tienda.renovacion';
let renovacionEnCurso = null;

async function pedirRest(accion, datos) {
    const token = sessionStorage.getItem(claveToken);
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    const codigo = encodeURIComponent(datos.codigo || '');
    const id = encodeURIComponent(datos.id || '');
    let respuesta;
    switch (accion) {
        case 'catalogo': respuesta = await api.get('/productos', config); break;
        case 'sesion':
            if (!token) return null;
            respuesta = await api.get('/auth/me', config); break;
        case 'login':
        case 'registro': {
            const { email, clave } = datos;
            const cuerpo = accion === 'login' ? { email, clave } : { ...datos, rol: 'Cliente' };
            respuesta = await api.post(`/auth/${accion}`, cuerpo);
            if (!respuesta.data?.token) throw Error('El servidor no entregó el token de sesión.');
            sessionStorage.setItem(claveToken, respuesta.data.token);
            if (respuesta.data.tokenRenovacion) {
                sessionStorage.setItem(claveRenovacion, respuesta.data.tokenRenovacion);
            } else {
                sessionStorage.removeItem(claveRenovacion);
            }
            return respuesta.data.usuario;
        }
        case 'salir':
    sessionStorage.removeItem(claveToken);
    sessionStorage.removeItem(claveRenovacion);
    return true;
        case 'usuarios': respuesta = await api.get('/usuarios', config); break;
        case 'misOrdenes': respuesta = await api.get('/ordenes/mis-ordenes', config); break;
        case 'ordenes': respuesta = await api.get('/ordenes', config); break;
        case 'mensajes': respuesta = await api.get('/mensajes', config); break;
        case 'contacto': respuesta = await api.post('/mensajes', datos, config); break;
        case 'comprar': respuesta = await api.post('/ordenes', datos, config); break;
        case 'producto': {
            const { editar, ...producto } = datos;
            respuesta = editar ? await api.put(`/productos/${codigo}`, producto, config) : await api.post('/productos', producto, config);
            break;
        }
        case 'usuario': {
            const { editar, confirmacion, ...usuario } = datos;
            respuesta = id ? await api.put(`/usuarios/${id}`, usuario, config) : await api.post('/usuarios', usuario, config);
            break;
        }
        case 'borrarProducto': respuesta = await api.delete(`/productos/${codigo}`, config); break;
        case 'borrarUsuario': respuesta = await api.delete(`/usuarios/${id}`, config); break;
        default: throw Error('Solicitud desconocida.');
    }
    return respuesta.data;
}

async function renovarSesion() {
    const anterior = sessionStorage.getItem(claveRenovacion);
    if (!anterior) return false;

    // Si dos peticiones fallan juntas, ambas esperan la misma renovación.
    if (renovacionEnCurso?.anterior === anterior) {
        return renovacionEnCurso.promesa;
    }

    const promesa = api.post('/auth/renovar', { tokenRenovacion: anterior })
        .then(({ data }) => {
            // Si el usuario salió mientras esperaba, su sesión sigue cerrada.
            if (sessionStorage.getItem(claveRenovacion) !== anterior) return false;
            if (!data.token || !data.tokenRenovacion) {
                throw new Error('La respuesta de renovación está incompleta.');
            }

            sessionStorage.setItem(claveToken, data.token);
            sessionStorage.setItem(claveRenovacion, data.tokenRenovacion);
            return true;
        })
        .catch(error => {
            if (error.response?.status === 401) return false;
            throw error;
        })
        .finally(() => {
            if (renovacionEnCurso?.promesa === promesa) renovacionEnCurso = null;
        });

    renovacionEnCurso = { anterior, promesa };
    return promesa;
}

export const tiendaAPI = {
    async pedir(accion, datos = {}) {
        if (modo === 'local') return apiLocal.pedir(accion, datos);

        const tokenInicial = sessionStorage.getItem(claveToken);

        try {
            return await pedirRest(accion, datos);
        } catch (error) {
            const esPeticionAutenticada =
                error.response?.status === 401 &&
                tokenInicial &&
                error.config?.headers?.Authorization === `Bearer ${tokenInicial}`;

            if (!esPeticionAutenticada) {
                throw new Error(error.response?.data?.mensaje ||
                    error.response?.data?.error || error.message);
            }

            // Si otra petición ya cambió la sesión, evita repetir esta acción
            // con las credenciales de una cuenta distinta.
            if (sessionStorage.getItem(claveToken) !== tokenInicial) {
                if (accion === 'sesion') return pedirRest('sesion', {});
                throw new Error('La sesión cambió. Vuelve a intentar la acción.');
            }

            let tokenRechazado = tokenInicial;

            if (await renovarSesion()) {
                tokenRechazado = sessionStorage.getItem(claveToken);
                try {
                    return await pedirRest(accion, datos);
                } catch (reintento) {
                    if (reintento.response?.status !== 401) throw reintento;
                }
            }

            if (sessionStorage.getItem(claveToken) === tokenRechazado) {
                sessionStorage.removeItem(claveToken);
                sessionStorage.removeItem(claveRenovacion);
                window.dispatchEvent(new Event('tienda:sesion-vencida'));
            }

            if (accion === 'sesion') return null;
            throw new Error('Tu sesión venció. Vuelve a iniciar sesión.');
        }
    },
};
