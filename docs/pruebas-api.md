# Pruebas manuales de la API

La API usa `http://localhost:3000/api/v1`. Los comandos siguientes son
ejemplos; sustituya los IDs y elimine los tokens reales antes de compartirlos.

## Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"admin@example.com","contrasena":"Demo2026*"}'
```

Respuesta esperada: `200` con `token`, `tipo: "Bearer"`, `expiraEn: 28800` y
los datos públicos del usuario.

## Consulta de presupuesto

```bash
curl http://localhost:3000/api/v1/escenarios/ESCENARIO_ID/presupuesto \
  -H "Authorization: Bearer TOKEN"
```

Respuesta esperada: `200`, con `escenario`, `lineas`, `totalesPorPeriodo`,
`totalUnidades`, `totalVentas` y `controles`. Los importes se devuelven como
texto con dos decimales.

## Consulta de proyección

La proyección del caso 1 devuelve `r2: "0.9907"`,
`confiabilidad: "ALTA"` y cinco elementos en `historicos`. Los tres períodos
proyectados llevan las etiquetas `Julio`, `Agosto` y `Septiembre`. Los
totales del presupuesto usan esas mismas etiquetas.

El resumen del caso 1 agrega `r2: "0.9907"` y
`confiabilidad: "ALTA"` manteniendo los campos anteriores.

Los tres endpoints del escenario incluyen `tipoCoeficientes`: `"CALCULADOS"` o
`"MANUALES"`. Con coeficientes manuales, `r2` y `confiabilidad` son `null`. Para
el caso 1 con a = 766 y b = 80, el total es 3978 unidades y `"152958.00"`.

## Casos de error

- Sin token: `401`, `NO_AUTENTICADO`, `"Token requerido"`.
- Token inválido: `401`, `NO_AUTENTICADO`, `"Token inválido"`.
- Gerente intentando consultar una empresa no asignada: `403`,
  `SIN_ACCESO`, `"No tiene acceso a esta empresa"`.
- Empresa o escenario inexistente: `404`, `NO_ENCONTRADO`.
- Cálculo bloqueado: `422`, `CALCULO_BLOQUEADO`, con `motivos`.
- Cuerpo o id inválido: `400`, `DATOS_INVALIDOS`.

Puede consultar y probar todos los contratos desde
`http://localhost:3000/api/v1/docs`.
