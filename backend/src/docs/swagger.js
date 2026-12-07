/**
 * Especificação OpenAPI 3.0.0 para documentação interativa da API no Swagger UI.
 */
export const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "API de Voluntariado - IFRS",
    version: "2.0.0",
    description:
      "API RESTful em camadas com Prisma ORM, autenticação JWT e logs estruturados para gerenciamento de ações de voluntariado do IFRS.",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Servidor de Desenvolvimento",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Informe o token JWT retornado por POST /auth/login",
      },
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Administrador IFRS" },
          email: { type: "string", example: "admin@ifrs.edu.br" },
          role: { type: "string", enum: ["ADMIN", "USER"], example: "ADMIN" },
        },
      },
      Event: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          title: { type: "string", example: "Campanha de Doação de Sangue IFRS" },
          description: {
            type: "string",
            nullable: true,
            example: "Ação em parceria com o Hemocentro regional.",
          },
          date: { type: "string", format: "date-time", example: "2027-03-15T09:00:00.000Z" },
          location: { type: "string", example: "Ginásio de Esportes - Campus IFRS" },
          maxVolunteers: { type: "integer", example: 30 },
          currentVolunteers: { type: "integer", example: 2 },
        },
      },
      Volunteer: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Ana Clara Souza" },
          email: { type: "string", example: "ana.souza@aluno.ifrs.edu.br" },
          phone: { type: "string", nullable: true, example: "(54) 99111-2233" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string", example: "Mensagem descritiva do erro." },
          errors: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
    },
  },
  paths: {
    "/auth/login": {
      post: {
        summary: "Autentica um usuário e retorna um token JWT com payload { email, role }",
        tags: ["Autenticação"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "admin@ifrs.edu.br" },
                  password: { type: "string", example: "123456" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Autenticação realizada com sucesso" },
          400: { description: "Dados obrigatórios ausentes" },
          401: { description: "Credenciais inválidas" },
        },
      },
    },
    "/dashboard": {
      get: {
        summary: "Acessa a rota protegida do painel",
        tags: ["Autenticação"],
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Acesso autorizado" },
          401: { description: "Token ausente, inválido ou expirado" },
        },
      },
    },
    "/events": {
      get: {
        summary: "Lista todos os eventos sociais ativos e seus voluntários inscritos",
        tags: ["Eventos"],
        responses: {
          200: {
            description: "Lista de eventos retornada com sucesso",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Event" },
                },
              },
            },
          },
        },
      },
      post: {
        summary: "Cadastra um novo evento social (Apenas ADMIN)",
        tags: ["Eventos"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "date", "location", "maxVolunteers"],
                properties: {
                  title: { type: "string", example: "Oficina de Inclusão Digital" },
                  description: {
                    type: "string",
                    example: "Aulas práticas de tecnologia para idosos.",
                  },
                  date: {
                    type: "string",
                    format: "date-time",
                    example: "2027-05-10T14:00:00.000Z",
                  },
                  location: { type: "string", example: "Laboratório 3 - IFRS" },
                  maxVolunteers: { type: "integer", example: 10 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Evento criado com sucesso" },
          400: { description: "Erro de validação nos dados" },
          401: { description: "Não autenticado" },
          403: { description: "Acesso negado (requer role = ADMIN)" },
        },
      },
    },
    "/events/{id}": {
      get: {
        summary: "Busca um evento ativo pelo ID",
        tags: ["Eventos"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Evento encontrado" },
          404: { description: "Evento não encontrado" },
        },
      },
      put: {
        summary: "Atualiza um evento existente (Apenas ADMIN)",
        tags: ["Eventos"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Event" },
            },
          },
        },
        responses: {
          200: { description: "Evento atualizado" },
          400: { description: "Limite inferior ao número de voluntários já inscritos" },
          404: { description: "Evento não encontrado" },
        },
      },
      delete: {
        summary: "Exclui logicamente um evento (Apenas ADMIN)",
        tags: ["Eventos"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          204: { description: "Evento excluído com sucesso" },
          404: { description: "Evento não encontrado" },
        },
      },
    },
    "/events/{id}/volunteers": {
      post: {
        summary: "Inscreve um voluntário em um evento (valida limite de vagas e duplicidade)",
        tags: ["Inscrições"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["volunteerId"],
                properties: {
                  volunteerId: { type: "integer", example: 1 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Inscrição realizada com sucesso" },
          400: { description: "Limite máximo de voluntários atingido" },
          404: { description: "Evento ou voluntário não encontrado" },
          409: { description: "Voluntário já inscrito neste evento" },
        },
      },
    },
    "/events/{id}/volunteers/{volunteerId}": {
      delete: {
        summary: "Remove a inscrição de um voluntário de um evento",
        tags: ["Inscrições"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } },
          { name: "volunteerId", in: "path", required: true, schema: { type: "integer" } },
        ],
        responses: {
          204: { description: "Inscrição removida com sucesso" },
          404: { description: "Inscrição não encontrada" },
        },
      },
    },
    "/volunteers": {
      get: {
        summary: "Lista todos os voluntários ativos e seus eventos vinculados",
        tags: ["Voluntários"],
        responses: {
          200: { description: "Lista de voluntários retornada com sucesso" },
        },
      },
      post: {
        summary: "Cadastra um novo voluntário",
        tags: ["Voluntários"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email"],
                properties: {
                  name: { type: "string", example: "Fernanda Costa" },
                  email: { type: "string", example: "fernanda.costa@aluno.ifrs.edu.br" },
                  phone: { type: "string", example: "(54) 99666-7788" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Voluntário cadastrado com sucesso" },
          400: { description: "Dados inválidos" },
          409: { description: "E-mail já cadastrado para outro voluntário ativo" },
        },
      },
    },
    "/volunteers/{id}": {
      get: {
        summary: "Busca um voluntário ativo pelo ID",
        tags: ["Voluntários"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Voluntário encontrado" },
          404: { description: "Voluntário não encontrado" },
        },
      },
      put: {
        summary: "Atualiza um voluntário existente",
        tags: ["Voluntários"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Volunteer" },
            },
          },
        },
        responses: {
          200: { description: "Voluntário atualizado" },
          404: { description: "Voluntário não encontrado" },
          409: { description: "E-mail já em uso" },
        },
      },
      delete: {
        summary: "Exclui logicamente um voluntário",
        tags: ["Voluntários"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          204: { description: "Voluntário excluído com sucesso" },
          404: { description: "Voluntário não encontrado" },
        },
      },
    },
  },
};
