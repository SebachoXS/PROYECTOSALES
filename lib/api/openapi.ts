export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "ProyecSales API",
    description: "API REST de consulta del presupuesto de ventas.",
    version: "1.0.0",
  },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    parameters: {
      empresaId: {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
      escenarioId: {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string" },
      },
    },
    responses: {
      noAutorizado: {
        description: "Token ausente, inválido o vencido",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
      sinAcceso: {
        description: "La empresa no está asignada al usuario",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
      noEncontrado: {
        description: "Recurso no encontrado",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
      datosInvalidos: {
        description: "Identificador o cuerpo inválido",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
      calculoBloqueado: {
        description: "El cálculo no puede completarse",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
    },
    schemas: {
      Error: {
        type: "object",
        required: ["error"],
        properties: {
          error: {
            type: "object",
            required: ["codigo", "mensaje"],
            properties: {
              codigo: { type: "string" },
              mensaje: { type: "string" },
              motivos: { type: "array", items: { type: "string" } },
            },
          },
        },
      },
      Escenario: {
        type: "object",
        required: ["id", "nombre", "empresa", "unidadMedida", "moneda", "tipoPeriodo", "horizonte"],
        properties: {
          id: { type: "string" },
          nombre: { type: "string" },
          empresa: { type: "string", example: "Calzados Andinos" },
          unidadMedida: { type: "string", example: "pares" },
          moneda: { type: "string", example: "USD" },
          tipoPeriodo: { type: "string", example: "MENSUAL" },
          horizonte: { type: "integer", example: 3 },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/auth/login": {
      post: {
        security: [],
        summary: "Iniciar sesión",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["correo", "contrasena"],
                properties: {
                  correo: { type: "string", format: "email", example: "gerente@proyecsales.test" },
                  contrasena: { type: "string", format: "password" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Sesión iniciada",
            content: {
              "application/json": {
                example: {
                  token: "eyJ...",
                  tipo: "Bearer",
                  expiraEn: 28800,
                  usuario: {
                    id: "usuario-id",
                    nombre: "Gerente",
                    correo: "gerente@proyecsales.test",
                    rol: "GERENTE",
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/datosInvalidos" },
          "401": { $ref: "#/components/responses/noAutorizado" },
        },
      },
    },
    "/empresas": {
      get: {
        summary: "Listar empresas asignadas",
        responses: {
          "200": {
            description: "Empresas asignadas",
            content: {
              "application/json": {
                example: {
                  datos: [{ id: "empresa-id", nombre: "Calzados Andinos", unidadMedida: "pares", moneda: "USD" }],
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/noAutorizado" },
        },
      },
    },
    "/empresas/{id}/escenarios": {
      get: {
        summary: "Listar escenarios de una empresa",
        parameters: [{ $ref: "#/components/parameters/empresaId" }],
        responses: {
          "200": {
            description: "Escenarios",
            content: {
              "application/json": {
                example: {
                  datos: [{ id: "escenario-id", nombre: "Caso 1", tipoPeriodo: "MENSUAL", horizonte: 3 }],
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/datosInvalidos" },
          "401": { $ref: "#/components/responses/noAutorizado" },
          "403": { $ref: "#/components/responses/sinAcceso" },
          "404": { $ref: "#/components/responses/noEncontrado" },
        },
      },
    },
    "/escenarios/{id}/proyeccion": {
      get: {
        summary: "Consultar proyección",
        parameters: [{ $ref: "#/components/parameters/escenarioId" }],
        responses: {
          "200": {
            description: "Proyección",
            content: {
              "application/json": {
                example: {
                  escenario: { id: "escenario-id", nombre: "Caso 1", empresa: "Calzados Andinos", unidadMedida: "pares", moneda: "USD", tipoPeriodo: "MENSUAL", horizonte: 3 },
                  tipoCoeficientes: "CALCULADOS",
                  coeficientes: { a: "760.00", b: "80.00" },
                  ecuacion: "Y = 760 + 80X",
                  interpretacion: "Cada período se venden en promedio 80 pares más.",
                  r2: "0.9907",
                  confiabilidad: "ALTA",
                  historicos: [
                    { x: 1, etiqueta: "Febrero", unidades: 850 },
                    { x: 2, etiqueta: "Marzo", unidades: 920 },
                    { x: 3, etiqueta: "Abril", unidades: 980 },
                    { x: 4, etiqueta: "Mayo", unidades: 1080 },
                    { x: 5, etiqueta: "Junio", unidades: 1170 },
                  ],
                  periodos: [
                    { x: 6, etiqueta: "Julio", unidades: 1240, valida: true },
                    { x: 7, etiqueta: "Agosto", unidades: 1320, valida: true },
                    { x: 8, etiqueta: "Septiembre", unidades: 1400, valida: true },
                  ],
                  totalUnidades: 3960,
                  advertencias: [],
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/datosInvalidos" },
          "401": { $ref: "#/components/responses/noAutorizado" },
          "403": { $ref: "#/components/responses/sinAcceso" },
          "404": { $ref: "#/components/responses/noEncontrado" },
          "422": { $ref: "#/components/responses/calculoBloqueado" },
        },
      },
    },
    "/escenarios/{id}/presupuesto": {
      get: {
        summary: "Consultar presupuesto",
        parameters: [{ $ref: "#/components/parameters/escenarioId" }],
        responses: {
          "200": {
            description: "Presupuesto",
            content: {
              "application/json": {
                example: {
                  escenario: { id: "escenario-id", nombre: "Caso 1", empresa: "Calzados Andinos", unidadMedida: "pares", moneda: "USD", tipoPeriodo: "MENSUAL", horizonte: 3 },
                  tipoCoeficientes: "CALCULADOS",
                  lineas: [],
                  totalesPorPeriodo: [
                    { x: 6, etiqueta: "Julio", unidades: 1240, ventas: "47120.00" },
                    { x: 7, etiqueta: "Agosto", unidades: 1320, ventas: "50160.00" },
                    { x: 8, etiqueta: "Septiembre", unidades: 1400, ventas: "53200.00" },
                  ],
                  totalUnidades: 3960,
                  totalVentas: "152262.00",
                  controles: [],
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/datosInvalidos" },
          "401": { $ref: "#/components/responses/noAutorizado" },
          "403": { $ref: "#/components/responses/sinAcceso" },
          "404": { $ref: "#/components/responses/noEncontrado" },
          "422": { $ref: "#/components/responses/calculoBloqueado" },
        },
      },
    },
    "/escenarios/{id}/resumen": {
      get: {
        summary: "Consultar resumen",
        parameters: [{ $ref: "#/components/parameters/escenarioId" }],
        responses: {
          "200": {
            description: "Resumen del presupuesto",
            content: {
              "application/json": {
                example: {
                  escenario: { id: "escenario-id", nombre: "Caso 1", empresa: "Calzados Andinos", unidadMedida: "pares", moneda: "USD", tipoPeriodo: "MENSUAL", horizonte: 3 },
                  tipoCoeficientes: "CALCULADOS",
                  ecuacion: "Y = 760 + 80X",
                  r2: "0.9907",
                  confiabilidad: "ALTA",
                  totalUnidades: 3960,
                  totalVentas: "152262.00",
                  precioPromedio: "38.45",
                  crecimiento: "12.90",
                  lineaLider: { id: "damas", nombre: "Damas", ventas: "67716.00" },
                  cuadra: true,
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/datosInvalidos" },
          "401": { $ref: "#/components/responses/noAutorizado" },
          "403": { $ref: "#/components/responses/sinAcceso" },
          "404": { $ref: "#/components/responses/noEncontrado" },
          "422": { $ref: "#/components/responses/calculoBloqueado" },
        },
      },
    },
  },
} as const;
