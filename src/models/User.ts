export interface User {
	id: string;
	email: string;
	password: string; // Almacenar hasheado (bcrypt)
	createdAt: Date;
}

export type PublicUser = Omit<User, 'password'>;
