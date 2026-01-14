import fs from 'fs';
import path from 'path';
import { ILogger, LogEntry } from './ILogger';

export class FileLogger implements ILogger {
	constructor(
		private readonly filePath = path.join(process.cwd(), 'logs', 'app.log'),
	) {}

	async log(entry: LogEntry): Promise<void> {
		const directoryPath = path.dirname(this.filePath);
		await fs.promises.mkdir(directoryPath, { recursive: true });

		const line = JSON.stringify(entry) + '\n';
		await fs.promises.appendFile(this.filePath, line, { encoding: 'utf8' });
	}
}
