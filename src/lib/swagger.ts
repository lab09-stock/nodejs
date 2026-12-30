const successEnvelope = (dataSchema: Record<string, unknown>) => ({
  type: "object",
  required: ["success", "data"],
  properties: {
    success: { type: "boolean", example: true },
    message: { type: "string" },
    data: dataSchema,
  },
});

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Lab08 API",
    version: "1.0.0",
    description: "Documentação da API do projeto Lab08 (Juniando).",
  },
  servers: [{ url: "/", description: "Servidor atual" }],
  tags: [
    { name: "Health", description: "Verificação de saúde da API" },
    { name: "Products", description: "Cadastro, consulta, edição e desativação de produtos" },
    { name: "Categories", description: "Categorias de produtos" },
  ],
  paths: {
    "/api/categories": {
      get: {
        tags: ["Categories"],
        security: [{ bearerAuth: [] }],
        summary: "Lista as categorias ativas",
        responses: { "200": { description: "Lista de categorias (id, name, description)" } },
      },
    },
    "/api/products": {
      get: {
        tags: ["Products"],
        security: [{ bearerAuth: [] }],
        summary: "Lista os produtos, em ordem de nome",
        parameters: [
          {
            name: "status",
            in: "query",
            schema: { type: "string", enum: ["active", "inactive", "all"], default: "active" },
          },
        ],
        responses: { "200": { description: "Lista de produtos" } },
      },
      post: {
        tags: ["Products"],
        security: [{ bearerAuth: [] }],
        summary: "Cadastra um produto com estoque zero",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "sku", "price", "minStock", "categoryId"],
                properties: {
                  name: { type: "string", example: "Caneta azul" },
                  sku: { type: "string", example: "CAN-001" },
                  description: { type: "string", maxLength: 500 },
                  price: { type: "number", exclusiveMinimum: 0, example: 19.9 },
                  minStock: { type: "integer", minimum: 0, example: 5 },
                  categoryId: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Produto cadastrado" },
          "400": { description: "Dados inválidos" },
          "404": { description: "Categoria não encontrada" },
          "409": { description: "SKU já usado" },
        },
      },
    },
    "/api/products/{id}": {
      get: {
        tags: ["Products"],
        security: [{ bearerAuth: [] }],
        summary: "Busca um produto",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Produto" },
          "404": { description: "Produto não encontrado" },
        },
      },
      patch: {
        tags: ["Products"],
        security: [{ bearerAuth: [] }],
        summary: "Edita dados de um produto (parcial)",
        description:
          "Envie só os campos a alterar. A quantidade em estoque NÃO pode ser alterada aqui; ela muda por movimentações.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                minProperties: 1,
                properties: {
                  name: { type: "string", minLength: 1, example: "Caneta azul" },
                  sku: { type: "string", minLength: 1, example: "CAN-002" },
                  minStock: { type: "integer", minimum: 0, example: 5 },
                  description: { type: "string", nullable: true, maxLength: 500 },
                  price: { type: "number", exclusiveMinimum: 0, example: 19.9 },
                  categoryId: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Produto atualizado" },
          "400": {
            description: "Dados inválidos ou tentativa de alterar o estoque diretamente",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
            },
          },
          "404": {
            description: "Produto ou categoria (do mesmo negócio) não encontrados",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
            },
          },
          "409": {
            description: "Produto desativado (reative antes de editar) ou SKU já usado no negócio",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
            },
          },
        },
      },
    },
    "/api/products/{id}/status": {
      patch: {
        tags: ["Products"],
        security: [{ bearerAuth: [] }],
        summary: "Ativa ou desativa um produto",
        description:
          "Desativar é um soft delete: o produto e o histórico de movimentações são preservados.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["active"],
                properties: { active: { type: "boolean", example: false } },
              },
            },
          },
        },
        responses: {
          "200": { description: "Status atualizado (operação idempotente)" },
          "400": {
            description: "Dados inválidos",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
            },
          },
          "404": {
            description: "Produto não encontrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
            },
          },
        },
      },
    },
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Verifica se a API está no ar",
        responses: {
          "200": {
            description: "API operacional",
            content: {
              "application/json": {
                schema: successEnvelope({
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    uptime: { type: "number", example: 12.34 },
                    timestamp: { type: "string", format: "date-time" },
                  },
                }),
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        required: ["success", "error"],
        properties: {
          success: { type: "boolean", example: false },
          error: {
            type: "object",
            required: ["code", "message"],
            properties: {
              code: { type: "string", example: "VALIDATION_ERROR" },
              message: { type: "string", example: "Dados inválidos" },
              details: {},
            },
          },
        },
      },
    },
  },
} as const;
