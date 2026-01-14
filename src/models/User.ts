import mongoose, { Schema } from 'mongoose';

export interface User {
	id: string;
	email: string;
	password: string;
	createdAt: Date;
}

export type PublicUser = Omit<User, 'password'>;

export type UserDocument = mongoose.Document & {
	email: string;
	password: string;
	createdAt: Date;
};

const userSchema = new Schema<UserDocument>(
	{
		email: { type: String, required: true, unique: true, index: true, trim: true, lowercase: true },
		password: { type: String, required: true },
		createdAt: { type: Date, required: true },
	},
	{
		versionKey: false,
	}
);

export const UserModel =
	mongoose.models.User ?? mongoose.model<UserDocument>('User', userSchema);

export function toPublicUser(document: UserDocument): PublicUser {
	return {
		id: document._id.toString(),
		email: document.email,
		createdAt: document.createdAt,
	};
}
