import mongoose from 'mongoose';

export async function connectDatabase(): Promise<void> {
	const mongoUri = process.env.MONGODB_URI;
	if (!mongoUri) {
		throw new Error('MONGODB_URI no está configurada');
	}

	if (mongoose.connection.readyState === 1) {
		return;
	}

	await mongoose.connect(mongoUri);
}

export async function disconnectDatabase(): Promise<void> {
	if (mongoose.connection.readyState === 0) return;
	await mongoose.disconnect();
}
