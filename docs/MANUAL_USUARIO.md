# Manual de usuario de ProyecSales

Este manual explica cómo usar ProyecSales en la web y en la aplicación Android. Está escrito para usuarios que no necesitan conocer programación.

No incluya contraseñas reales en capturas, documentos compartidos ni mensajes.

## Capturas pendientes

El usuario que haga la revisión final debe reemplazar los marcadores siguientes por capturas tomadas en la versión publicada:

- `[CAPTURA: página de inicio de sesión]`
- `[CAPTURA: lista de usuarios y empresas asignadas]`
- `[CAPTURA: lista de empresas]`
- `[CAPTURA: datos del escenario]`
- `[CAPTURA: históricos]`
- `[CAPTURA: líneas y subcategorías]`
- `[CAPTURA: resultados y proyección]`
- `[CAPTURA: resumen del presupuesto]`
- `[CAPTURA: pantalla de inicio de la app]`
- `[CAPTURA: resumen de la app]`
- `[CAPTURA: detalle de la app]`
- `[CAPTURA: mensaje sin conexión]`

## 1. Roles

ProyecSales tiene tres roles:

- **Administrador:** administra usuarios y asigna empresas.
- **Analista:** registra datos de empresas y escenarios y consulta cálculos.
- **Gerente:** consulta empresas y escenarios asignados, incluidos los resúmenes en la aplicación Android.

La pantalla que aparece depende de los permisos del usuario.

## 2. Administrador

### 2.1 Iniciar sesión

1. Abra `https://proyecsales.onrender.com`.
2. Escriba el correo y la contraseña proporcionados por el administrador del sistema.
3. Pulse **Iniciar sesión**.
4. Si los datos son correctos, verá la lista de empresas a las que tiene acceso.

`[CAPTURA: página de inicio de sesión]`

### 2.2 Gestionar usuarios

1. En el menú lateral, pulse **Usuarios**.
2. Revise la lista de usuarios, sus roles y las empresas asignadas.
3. Para crear un usuario, pulse el botón correspondiente y complete nombre, correo, contraseña y rol.
4. Seleccione las empresas a las que el usuario tendrá acceso.
5. Guarde los cambios.

Para editar un usuario:

1. Pulse el botón de edición junto al usuario.
2. Cambie únicamente los datos necesarios.
3. Actualice las empresas asignadas si corresponde.
4. Guarde.

`[CAPTURA: lista de usuarios y empresas asignadas]`

No comparta contraseñas reales. Si un usuario olvida su contraseña, el administrador debe restablecerla mediante el proceso autorizado por el sistema.

## 3. Analista

### 3.1 Consultar empresas

1. Inicie sesión.
2. Pulse **Empresas** en el menú lateral.
3. Seleccione la empresa que desea trabajar.

Solo verá las empresas a las que tiene acceso.

`[CAPTURA: lista de empresas]`

### 3.2 Crear o editar una empresa

1. Desde **Empresas**, pulse la opción para crear una empresa o edite una existente.
2. Complete el nombre, la unidad de medida y la moneda.
3. Guarde.

Compruebe que la unidad de medida corresponda a lo que se venderá, por ejemplo `pares`, `unidades` o `toneladas`.

### 3.3 Crear un escenario

1. Abra una empresa.
2. Pulse **Nuevo escenario** o la opción equivalente.
3. Escriba el nombre del escenario.
4. Seleccione el tipo de período: semanal, mensual, trimestral o anual.
5. Indique el horizonte, es decir, cuántos períodos futuros se proyectarán.
6. Guarde.

`[CAPTURA: datos del escenario]`

### 3.4 Registrar ventas históricas

1. Abra el escenario.
2. Pulse **Históricos**.
3. Use los períodos consecutivos comenzando en 1.
4. Escriba la etiqueta opcional y las unidades vendidas de cada período.
5. Guarde.

No deje vacíos inesperados ni repita el número de período. Si el cálculo se bloquea, revise los motivos mostrados en pantalla.

`[CAPTURA: históricos]`

### 3.5 Registrar líneas de producto

1. En el escenario, pulse **Líneas y subcategorías**.
2. Agregue cada línea con su nombre, participación y precio.
3. Si una línea tiene subcategorías, agréguelas dentro de la línea correspondiente.
4. Guarde.

La participación debe ser válida y el precio debe usar el formato indicado por la aplicación.

`[CAPTURA: líneas y subcategorías]`

### 3.6 Consultar resultados

1. Abra **Resultados** desde el escenario.
2. Revise la ecuación `Y = a + bX`, la interpretación, R² y los períodos proyectados.
3. Si R² no aplica o se muestra como bajo, revise los históricos antes de tomar decisiones.
4. Si el cálculo está bloqueado, lea los motivos y corrija los datos señalados.

`[CAPTURA: resultados y proyección]`

### 3.7 Consultar el resumen

1. Abra **Resumen** desde el escenario.
2. Revise las unidades y ventas por período.
3. Verifique el total de unidades y el total de ventas.
4. Use el historial de cálculos si necesita comparar una versión anterior.

`[CAPTURA: resumen del presupuesto]`

### 3.8 Qué hacer cuando el cálculo se bloquea

Si aparece un mensaje de cálculo bloqueado:

1. Lea todos los motivos mostrados.
2. Complete los históricos si faltan datos.
3. Revise períodos consecutivos y unidades.
4. Revise participación y precio de líneas de producto.
5. Corrija los datos señalados y vuelva a guardar.
6. Regrese a Resultados o Resumen para comprobar el nuevo cálculo.

No modifique datos únicamente para intentar superar el bloque; confirme primero que los valores representan la realidad del negocio.

## 4. Gerente

### 4.1 Instalar el APK

1. Obtenga `ProyecSales-1.0.0.apk` desde el enlace oficial de GitHub Releases o Drive autorizado.
2. En el teléfono, permita instalar aplicaciones desde el origen elegido solo si confía en la fuente.
3. Abra el archivo APK y pulse **Instalar**.
4. Una vez instalado, abra **ProyecSales**.

No instale APK enviados por canales no autorizados.

### 4.2 Iniciar sesión en la app

1. Abra ProyecSales.
2. Escriba el correo y la contraseña asignados.
3. Pulse **Iniciar sesión**.
4. Si la cuenta tiene varias empresas, seleccione una para abrir sus escenarios.

`[CAPTURA: pantalla de inicio de la app]`

### 4.3 Consultar el resumen

1. Seleccione una empresa.
2. Seleccione un escenario.
3. Revise el resumen con coeficientes, R², períodos proyectados y totales.
4. Pulse la opción de detalle para abrir la información por línea y período.

`[CAPTURA: resumen de la app]`

### 4.4 Consultar el detalle

En el detalle puede revisar:

- líneas de producto;
- participación y precio;
- unidades por período;
- ventas por período;
- totales.

Use la pantalla horizontal si necesita más espacio para tablas o gráficos, según la versión instalada.

`[CAPTURA: detalle de la app]`

### 4.5 Uso sin conexión

La app puede mostrar la última copia consultada cuando no puede conectarse al servidor.

Si aparece un mensaje de sin conexión:

1. Compruebe los datos móviles o la conexión Wi-Fi.
2. Espere unos segundos y pulse **Reintentar**.
3. Si aparece la fecha y hora de los datos guardados, está viendo una copia anterior.
4. Para obtener datos nuevos, vuelva a conectarse e intente nuevamente.

`[CAPTURA: mensaje sin conexión]`

Cerrar sesión elimina las copias locales y obliga a iniciar sesión nuevamente.

### 4.6 Mensajes de error

- **Sin conexión:** no hay acceso a internet o al servidor.
- **Servidor no disponible:** el servicio respondió con error o está iniciando.
- **Sin acceso:** la cuenta no tiene permiso para consultar la empresa.
- **Datos no encontrados:** el escenario ya no existe o no está disponible.
- **Sesión vencida:** vuelva a iniciar sesión.

Si el problema continúa, informe al administrador con la hora aproximada y el mensaje mostrado. No envíe capturas que contengan contraseñas o tokens.

## 5. Cierre de sesión

En la web, use el botón **Cerrar sesión** del menú lateral.

En la app, use **Cerrar sesión** en la pantalla de inicio. Esto elimina las copias locales guardadas en el teléfono.
