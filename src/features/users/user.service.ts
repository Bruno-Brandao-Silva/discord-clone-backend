import { UserModel, CreateUserInput } from './user.model';

export async function createUser(input: CreateUserInput) {
  return UserModel.create(input);
}

export async function findUserByEmail(email: string) {
  return UserModel.findOne({ email });
}

export async function findUserById(id: string) {
  return UserModel.findById(id).select('-password');
}
