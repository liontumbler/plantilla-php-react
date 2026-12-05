
import { Head, Link } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';

interface Product {
    id: number;
    nombre: string;
    descripcion: string | null;
    precio: string;
    activo: boolean;
}

interface Pagination {
    data: Product[];
    current_page: number;
    last_page: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}

export default function Index() {

    // Estados
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [products, setProducts] = useState<Pagination>({
        data: [],
        current_page: 1,
        last_page: 1,
        links: []
    });

    // Consultar productos
    const cargarProductos = useCallback(async (url = '/api/products') => {

        setLoading(true);
        setError(null);

        try {

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(
                    `Error al consultar productos: ${response.status}`
                );
            }

            const data: Pagination = await response.json();

            console.log('data', data);

            setProducts(data);

        } catch (e) {

            setError(
                e instanceof Error
                    ? e.message
                    : 'Error al cargar productos'
            );

        } finally {

            setLoading(false);

        }

    }, []);

    // Ejecutar al montar el componente
    useEffect(() => {
        cargarProductos();
    }, [cargarProductos]);

    // Eliminar producto
    const eliminar = async (id: number) => {

        if (!confirm('¿Estás seguro de eliminar este producto?')) {
            return;
        }

        try {

            const response = await fetch(`/api/products/${id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json'
                },
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error al eliminar');
            }

            console.log('Producto eliminado:', data);

            // Actualizar tabla sin recargar
            setProducts(prev => ({
                ...prev,
                data: prev.data.filter(product => product.id !== id)
            }));

        } catch (e) {

            console.error('Error al eliminar:', e);

            alert(
                e instanceof Error
                    ? e.message
                    : 'Error al eliminar producto'
            );

        }

    };

    // Cambiar página
    const cambiarPagina = (url: string | null) => {

        if (url && !loading) {
            cargarProductos(url);
        }

    };

    // Formatear precio
    const formatearPrecio = (precio: string) => {

        return Number(precio).toLocaleString('es-CO', {
            style: 'currency',
            currency: 'COP'
        });

    };

    return (
        <>
            <Head title="Productos" />

            <div className="min-h-screen bg-gray-100 p-6 dark:bg-gray-950">

                <div className="mx-auto max-w-7xl">

                    {/* Encabezado */}
                    <div className="mb-6 flex items-center justify-between">

                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Productos
                            </h1>

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Administración de productos
                            </p>
                        </div>

                        <Link
                            href="/products/create"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            + Nuevo producto
                        </Link>

                    </div>

                    {/* Tabla */}
                    <div className="overflow-hidden rounded-xl bg-white shadow dark:bg-gray-900">

                        <div className="overflow-x-auto">

                            <table className="w-full text-left text-sm">

                                <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                    <tr>
                                        <th className="px-6 py-4">ID</th>
                                        <th className="px-6 py-4">Nombre</th>
                                        <th className="px-6 py-4">Descripción</th>
                                        <th className="px-6 py-4">Precio</th>
                                        <th className="px-6 py-4">Estado</th>
                                        <th className="px-6 py-4 text-center">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">

                                    {products.data.map(product => (

                                        <tr
                                            key={product.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-800"
                                        >

                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                                {product.id}
                                            </td>

                                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                {product.nombre}
                                            </td>

                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                                {product.descripcion || 'Sin descripción'}
                                            </td>

                                            <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                                                {formatearPrecio(product.precio)}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                        product.activo
                                                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                                            : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                                                    }`}
                                                >
                                                    {product.activo ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex justify-center gap-2">

                                                    <Link
                                                        href={`/products/${product.id}/edit`}
                                                        className="rounded-md bg-amber-500 px-3 py-1.5 text-white hover:bg-amber-600"
                                                    >
                                                        Editar
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => eliminar(product.id)}
                                                        className="rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700"
                                                    >
                                                        Eliminar
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                    {products.data.length === 0 && !loading && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-6 py-10 text-center text-gray-500"
                                            >
                                                No hay productos registrados.
                                            </td>
                                        </tr>
                                    )}

                                </tbody>

                            </table>

                        </div>

                        {/* Paginación */}
                        <div className="flex flex-wrap justify-center gap-2 border-t border-gray-200 p-4 dark:border-gray-700">

                            {products.links.map((link, index) => (

                                <button
                                    key={index}
                                    type="button"
                                    disabled={!link.url || loading}
                                    onClick={() => cambiarPagina(link.url)}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label
                                    }}
                                    className={`rounded-md px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                    } ${
                                        !link.url || loading
                                            ? 'pointer-events-none opacity-40'
                                            : ''
                                    }`}
                                />

                            ))}

                        </div>

                    </div>

                    {/* Cargando */}
                    {loading && (
                        <p className="mt-4 text-center text-gray-500">
                            Cargando productos...
                        </p>
                    )}

                    {/* Error */}
                    {error && (
                        <p className="mt-4 text-center text-red-600">
                            {error}
                        </p>
                    )}

                </div>

            </div>
        </>
    );
}
