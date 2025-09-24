import { FastifyReply, FastifyRequest } from 'fastify';
import { CreateUserInput, LoginInput } from './user.model';
import { createUser, findUserByEmail, findUserById } from './user.service';

export async function registerUserHandler(
  request: FastifyRequest<{ Body: CreateUserInput }>,
  reply: FastifyReply
) {
  const body = request.body;

  try {
    // Check if user already exists
    const existingUser = await findUserByEmail(body.email);
    if (existingUser) {
      return reply.code(409).send({ message: 'User with this email already exists' });
    }

    const user = await createUser(body);
    return reply.code(201).send({
      userId: user._id,
      username: user.username,
    });
  } catch (e) {
    console.error(e);
    return reply.code(500).send({ message: 'Internal Server Error' });
  }
}

export async function loginHandler(
  request: FastifyRequest<{ Body: LoginInput }>,
  reply: FastifyReply
) {
  const { email, password } = request.body;

  try {
    const user = await findUserByEmail(email);

    if (!user) {
      return reply.code(401).send({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return reply.code(401).send({ message: 'Invalid email or password' });
    }

    const accessToken = request.jwt.sign({ _id: user._id }, { expiresIn: '7d' });

    return reply.code(200).send({ accessToken });
  } catch (e) {
    console.error(e);
    return reply.code(500).send({ message: 'Internal Server Error' });
  }
}

export async function getMeHandler(request: FastifyRequest, reply: FastifyReply) {
  try {
    const user = await findUserById(request.user._id);
    if (!user) {
      return reply.code(404).send({ message: 'User not found' });
    }
    return reply.code(200).send(user);
  } catch (e) {
    console.error(e);
    return reply.code(500).send({ message: 'Internal Server Error' });
  }
}
