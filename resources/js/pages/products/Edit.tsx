
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Product {
    id: number;
    nombre: string;
    descripcion: string | null;
    precio: string;
    activo: boolean;
}

interface Props {
    product: Product;
}

export default function Edit({ product }: Props) {

    // Estado del formulario
    const [form, setForm] = useState({
        nombre: product.nombre,
        descripcion: product.descripcion ?? '',
        precio: product.precio,
        activo: Boolean(product.activo)
    });

    // Estado de errores
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Estado de procesamiento
    const [processing, setProcessing] = useState(false);

    // Actualizar valores del formulario
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {

        const { name, value, type } = e.target;

        const newValue = type === 'checkbox'
            ? (e.target as HTMLInputElement).checked
            : value;

        setForm(prev => ({
            ...prev,
            [name]: newValue
        }));

        // Limpiar error del campo al modificarlo
        setErrors(prev => ({
            ...prev,
            [name]: ''
        }));

    };

    // Actualizar producto
    const actualizar = async (e: React.FormEvent<HTMLFormElement>) => {

        e.preventDefault();

        setProcessing(true);
        setErrors({});

        try {

            const response = await fetch(`/api/products/${product.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    nombre: form.nombre,
                    descripcion: form.descripcion,
                    precio: form.precio,
                    activo: form.activo
                })
            });

            const data = await response.json();

            if (!response.ok) {

                if (response.status === 422) {

                    console.log('Errores de validación:', data.errors);

                    setErrors(
                        Object.fromEntries(
                            Object.entries(data.errors || {}).map(
                                ([key, value]) => [
                                    key,
                                    Array.isArray(value) ? value[0] : value
                                ]
                            )
                        ) as Record<string, string>
                    );

                    return;
                }

                throw new Error(
                    data.message || 'Error al actualizar producto'
                );
            }

            console.log('Actualización exitosa');
            console.log('Respuesta:', data);

            router.visit('/products');

        } catch (error) {

            console.error('Error:', error);

            alert(
                error instanceof Error
                    ? error.message
                    : 'Error al actualizar producto'
            );

        } finally {

            setProcessing(false);

        }

    };

    return (
        <>
            <Head title="Editar producto" />

            <div className="min-h-screen bg-gray-100 p-6 dark:bg-gray-950">

                <div className="mx-auto max-w-2xl">

                    {/* Encabezado */}
                    <div className="mb-6">

                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Editar producto
                        </h1>

                        <p className="text-sm text-gray-500">
                            Modifica la información del producto #{product.id}
                        </p>

                    </div>

                    {/* Formulario */}
                    <form
                        onSubmit={actualizar}
                        className="space-y-5 rounded-xl bg-white p-6 shadow dark:bg-gray-900"
                    >

                        {/* Nombre */}
                        <div>

                            <label
                                htmlFor="nombre"
                                className="mb-2 block text-sm font-medium dark:text-white"
                            >
                                Nombre
                            </label>

                            <input
                                id="nombre"
                                name="nombre"
                                type="text"
                                value={form.nombre}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />

                            {errors.nombre && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.nombre}
                                </p>
                            )}

                        </div>

                        {/* Descripción */}
                        <div>

                            <label
                                htmlFor="descripcion"
                                className="mb-2 block text-sm font-medium dark:text-white"
                            >
                                Descripción
                            </label>

                            <textarea
                                id="descripcion"
                                name="descripcion"
                                rows={4}
                                value={form.descripcion}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />

                            {errors.descripcion && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.descripcion}
                                </p>
                            )}

                        </div>

                        {/* Precio */}
                        <div>

                            <label
                                htmlFor="precio"
                                className="mb-2 block text-sm font-medium dark:text-white"
                            >
                                Precio
                            </label>

                            <input
                                id="precio"
                                name="precio"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.precio}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />

                            {errors.precio && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.precio}
                                </p>
                            )}

                        </div>

                        {/* Estado */}
                        <div className="flex items-center gap-3">

                            <input
                                id="activo"
                                name="activo"
                                type="checkbox"
                                checked={form.activo}
                                onChange={handleChange}
                                className="h-4 w-4"
                            />

                            <label
                                htmlFor="activo"
                                className="text-sm dark:text-white"
                            >
                                Producto activo
                            </label>

                        </div>

                        {errors.activo && (
                            <p className="text-sm text-red-600">
                                {errors.activo}
                            </p>
                        )}

                        {/* Botones */}
                        <div className="flex justify-end gap-3 pt-4">

                            <Link
                                href="/products"
                                className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 dark:bg-gray-700 dark:text-white"
                            >
                                Cancelar
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Actualizando...'
                                    : 'Actualizar producto'
                                }
                            </button>

                        </div>

                    </form>

                </div>

            </div>
        </>
    );
}
