import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "LifeOS AI API",
      version: "1.0.0",
      description: "REST API for LifeOS AI - tasks, notes, habits, expenses, vault, journal, auth.",
    },
    servers: [{ url: "/api", description: "API root" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./routes/*.js"],
});
