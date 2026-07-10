import fastify from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

const port = Number(process.env.PORT) || 3333;

const teamSchema = {
  type: "object",
  properties: {
    id: { type: "number" },
    name: { type: "string" },
    base: { type: "string" },
  },
} as const;

const driverSchema = {
  type: "object",
  properties: {
    id: { type: "number" },
    name: { type: "string" },
    team: { type: "string" },
  },
} as const;

const teams = [
  { id: 1, name: "McLaren", base: "Woking, United Kingdom" },
  { id: 2, name: "Mercedes", base: "Brackley, United Kingdom" },
  { id: 3, name: "Red Bull Racing", base: "Milton Keynes, United Kingdom" },
  { id: 4, name: "Ferrari", base: "Maranello, Italy" },
  { id: 5, name: "Alpine", base: "Enstone, United Kingdom" },
  { id: 6, name: "Aston Martin", base: "Silverstone, United Kingdom" },
  { id: 7, name: "Alfa Romeo Racing", base: "Hinwil, Switzerland" },
  { id: 8, name: "AlphaTauri", base: "Faenza, Italy" },
  { id: 9, name: "Williams", base: "Grove, United Kingdom" },
  { id: 10, name: "Haas", base: "Kannapolis, United States" },
  { id: 11, name: "Uralkali Haas F1 Team", base: "Banbury, United Kingdom" },
  { id: 12, name: "Scuderia Toro Rosso", base: "Faenza, Italy" },
];

const drivers = [
  { id: 1, name: "Max Verstappen", team: "Red Bull Racing" },
  { id: 2, name: "Lewis Hamilton", team: "Ferrari" },
  { id: 2, name: "Lando Norris", team: "McLaren" },
];

async function bootstrap() {
  const server = fastify({ logger: true });

  await server.register(cors, {
    origin: "*",
  });

  await server.register(swagger, {
    openapi: {
      info: {
        title: "Formula One API",
        description: "API de equipes e pilotos de Formula 1",
        version: "1.0.0",
      },
      servers: [{ url: `http://localhost:${port}` }],
    },
  });

  await server.register(swaggerUi, {
    routePrefix: "/docs",
  });

  server.get(
    "/teams",
    {
      schema: {
        tags: ["Teams"],
        description: "Lista todas as equipes de Formula 1",
        response: {
          200: {
            type: "object",
            properties: {
              teams: {
                type: "array",
                items: teamSchema,
              },
            },
          },
        },
      },
    },
    async (request, response) => {
      response.type("application/json").code(200);
      return { teams };
    }
  );

  server.get(
    "/drivers",
    {
      schema: {
        tags: ["Drivers"],
        description: "Lista todos os pilotos",
        response: {
          200: {
            type: "object",
            properties: {
              drivers: {
                type: "array",
                items: driverSchema,
              },
            },
          },
        },
      },
    },
    async (request, response) => {
      response.type("application/json").code(200);
      return { drivers };
    }
  );

  interface DriverParams {
    id: string;
  }

  server.get<{ Params: DriverParams }>(
    "/drivers/:id",
    {
      schema: {
        tags: ["Drivers"],
        description: "Busca um piloto pelo ID",
        params: {
          type: "object",
          required: ["id"],
          properties: {
            id: { type: "string", description: "ID do piloto" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              driver: driverSchema,
            },
          },
          404: {
            type: "object",
            properties: {
              message: { type: "string" },
            },
          },
        },
      },
    },
    async (request, response) => {
      const id = parseInt(request.params.id);
      const driver = drivers.find((d) => d.id === id);

      if (!driver) {
        response.type("application/json").code(404);
        return { message: "Driver Not Found" };
      }

      response.type("application/json").code(200);
      return { driver };
    }
  );

  await server.listen({ port });
  console.log(`Server init - Swagger: http://localhost:${port}/docs`);
}

bootstrap();
