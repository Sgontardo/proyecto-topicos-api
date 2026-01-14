import { ILogger, LogEntry } from './ILogger';
import { FileLogger } from './FileLogger';
import { MongoLogger } from './MongoLogger';

export class CompositeLogger implements ILogger {
	constructor(private readonly loggers: ILogger[]) {}

	async log(entry: LogEntry): Promise<void> {
		await Promise.all(this.loggers.map((logger) => logger.log(entry)));
	}
}

export const defaultLogger = new CompositeLogger([new FileLogger(), new MongoLogger()]);
