export type LogLevel = 'info' | 'error';
export type LogResult = 'success' | 'error';

export interface LogEntry {
	timestamp: string;
	level: LogLevel;
	user?: string;
	endpoint: string;
	params: Record<string, unknown>;
	duration: number;
	result: LogResult;
	message?: string;
}

export interface ILogger {
	log(entry: LogEntry): Promise<void>;
}
