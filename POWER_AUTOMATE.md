# POWER AUTOMATE - MAPEO COMPLETO

Sitio: `https://serviciosnutresa.sharepoint.com/sites/pozuelo_gestion-humana-pozuelo-cr/`

## Flujo
1. Disparador: **Cuando se recibe una solicitud HTTP** (si está autorizado/licenciado en el tenant).
2. Validar `Cedula`, `Email` y archivos.
3. Crear elemento en `ColabDatosPersonales` con `datosPersonales`.
4. Aplicar a cada `familiares` y crear en `ColabFamilia`.
5. Aplicar a cada `experiencias` y crear en `ColabExperiencia`.
6. Crear `formacion` en `ColabFormacion`.
7. Crear `infoGeneral` en `ColabInfoGeneral`.
8. Para `files`, usar `base64ToBinary(items('Aplicar_a_cada_archivo')?['contentBase64'])` y guardar en biblioteca restringida.
9. Guardar la firma separadamente si no deseas almacenar una Data URL en la columna `Firma`.
10. Responder HTTP 200: `{"ok":true,"message":"Formulario enviado correctamente"}`. Errores: 400/500 con `{"ok":false,"message":"..."}`.

## IMPORTANTE
Confirma los nombres internos de las columnas en SharePoint. Los nombres visibles suministrados por el formulario no garantizan que el nombre interno sea idéntico si una columna fue renombrada.

## CORS / seguridad
Prueba desde la URL de GitHub Pages. Un endpoint HTTP público no debe confiar en el navegador para autorización. Aplica controles corporativos permitidos, límites de tamaño, tipos MIME, protección contra abuso/duplicados y no devuelvas vínculos internos.
