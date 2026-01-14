import { ILogger, LogEntry } from './ILogger';
import { AuditLogModel } from '../models/AuditLog';

export class MongoLogger implements ILogger {
	async log(entry: LogEntry): Promise<void> {
		await AuditLogModel.create(entry);
	}
}
