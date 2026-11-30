import { useMemo } from 'react';
import { useProductos } from '../contexts/ProductosContext';
import { Producto } from '../contexts/TiendaContext';

/**
 * Hook que convierte los productos de la API al formato de la tienda.
 * Solo muestra productos activos de la BD — sin datos hardcodeados.
 */
export const useProductosCombinados = (): Producto[] => {
  const { productos: productosAdmin } = useProductos();

  return useMemo(() => {
    return productosAdmin
      .filter(p => p.activo)
      .map((p) => {
        let categoria: 'mujer' | 'hombre' | 'accesorios' | 'sale' = 'mujer';
        const cat = (p.categoriaMain ?? '').toLowerCase();
        if (cat === 'accesorios') categoria = 'accesorios';
        else if (cat === 'hombre') categoria = 'hombre';
        else if (cat === 'sale') categoria = 'sale';
        // Un producto en oferta NO pierde su categoría real (Hombre/Mujer/
        // Accesorios): sigue apareciendo ahí y además en Sale — la pestaña
        // Sale ya filtra por precioOriginal, no por esta categoría.

        const imagenes = Array.isArray(p.imagenes) && p.imagenes.length > 0
          ? p.imagenes : (p.imagen ? [p.imagen] : []);

        // Fallback: si no hay imagen principal ni imágenes generales, usar la primera imagen por color
        const primerImagenColor = Object.values(p.imagenesPorColor || {}).flat()[0] ?? '';
        const imagenFinal = p.imagen || (imagenes.length > 0 ? imagenes[0] : primerImagenColor);
        const imagenesFinal = imagenes.length > 0 ? imagenes : (primerImagenColor ? [primerImagenColor] : []);

        return {
          id: Number(p.id) || Math.abs(p.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)),
          nombre: p.nombre,
          precio: Number(p.precioOferta ?? p.precio) || 0,
          precioOriginal: p.precioOriginal ? Number(p.precioOriginal) : null,
          imagen: imagenFinal,
          imagenes: imagenesFinal,
          imagenesPorColor: p.imagenesPorColor,
          categoria,
          subcategoria: p.categoria,
          tipoProducto: p.tipoProducto || 'General',
          marca: p.marca && p.marca !== 'Sin Marca' ? p.marca : undefined,
          tallas: Array.isArray(p.tallas) ? p.tallas : [],
          colores: Array.isArray(p.colores) ? p.colores : [],
          materiales: Array.isArray(p.materiales) ? p.materiales : [],
          variantes: Array.isArray(p.variantes) ? p.variantes : [],
          agotado: p.agotado ?? false,
          stock: p.stock ?? 0,
          rating: p.promedioValoracion ?? 0,
          totalValoraciones: p.totalValoraciones ?? 0,
          badge: (p.isSale || p.precioOriginal) ? 'Sale' : null,
          nuevo: false,
          descripcion: p.descripcion || '',
        };
      });
  }, [productosAdmin]);
};