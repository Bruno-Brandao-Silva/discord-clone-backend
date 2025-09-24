import { FastifyInstance } from 'fastify';
import { registerUserHandler, loginHandler, getMeHandler } from './user.controller';
import {
  createUserSchema,
  loginSchema,
  userResponseSchema,
  loginResponseSchema,
  createUserResponseSchema,
} from './user.model';

async function userRoutes(server: FastifyInstance) {
  server.post(
    '/register',
    {
      schema: {
        body: createUserSchema,
        response: {
          201: createUserResponseSchema,
        },
      },
    },
    registerUserHandler
  );

  server.post(
    '/login',
    {
      schema: {
        body: loginSchema,
        response: {
          200: loginResponseSchema,
        },
      },
    },
    loginHandler
  );

  server.get(
    '/me',
    {
      preHandler: [server.authenticate],
      schema: {
        response: {
          200: userResponseSchema,
        },
      },
    },
    getMeHandler
  );
}

export default userRoutes;

