# Carpeta de Fotos de Referencia

Esta carpeta contiene las fotos de referencia para el sistema de verificación facial.

## Formato de Archivos

- **Nombre de archivo**: `{RUT}.jpg` (ejemplo: `12345678-9.jpg`)
- **Formato**: JPG/JPEG
- **Tamaño recomendado**: 640x480 píxeles o similar
- **Calidad**: Alta resolución, bien iluminada

## RUTs de Ejemplo Disponibles

Para probar la aplicación, puede usar estos RUTs de ejemplo:

- `12345678-9`
- `98765432-1` 
- `11111111-1`
- `22222222-2`

## Cómo Agregar Nuevas Fotos

1. Tome una foto del rostro de la persona
2. Guárdela como archivo JPG
3. Renómbrela con el RUT de la persona: `{numero-dv}.jpg`
4. Colóquela en esta carpeta `/public/photos/`

## Ejemplo

Si el RUT es `12.345.678-9`, el archivo debe llamarse:
```
12345678-9.jpg
```

## Notas Importantes

- La foto debe mostrar claramente el rostro
- Evitar sombras o iluminación deficiente  
- El rostro debe ocupar la mayor parte de la imagen
- Una sola persona por foto
- Fondo preferiblemente neutro
