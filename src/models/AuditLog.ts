import mongoose, { Schema } from 'mongoose';

export type AuditLogLevel = 'info' | 'error';
export type AuditLogResult = 'success' | 'error';

export type AuditLogDocument = mongoose.Document & {
	timestamp: string;
	level: AuditLogLevel;
	user?: string;
	endpoint: string;
	params: Record<string, unknown>;
	duration: number;
	result: AuditLogResult;
	message?: string;
};

const auditLogSchema = new Schema<AuditLogDocument>(
	{
		timestamp: { type: String, required: true },
		level: { type: String, required: true, enum: ['info', 'error'] },
		user: { type: String, required: false },
		endpoint: { type: String, required: true },
		params: { type: Schema.Types.Mixed, required: true },
		duration: { type: Number, required: true },
		result: { type: String, required: true, enum: ['success', 'error'] },
		message: { type: String, required: false },
	},
	{
		versionKey: false,
	}
);

export const AuditLogModel =
	mongoose.models.AuditLog ?? mongoose.model<AuditLogDocument>('AuditLog', auditLogSchema);
