export interface Reading {
	leq: number;
	peak: number;
	zone: Zone;
	alert_active: boolean;
	timestamp: number;
}

export type Zone = 'GREEN' | 'YELLOW' | 'RED';
export type Mode = 'school' | 'workplace' | 'home';
export type Units = 'dB' | 'dBA';
export type ConnectionStatus = 'CONNECTING' | 'CONNECTED' | 'DISCONNECTED';

export interface HistoryEntry {
	timestamp: number;
	leq: number;
	peak: number;
	zone: Zone;
}

export interface Device {
	id: string;
	name: string;
	location: string;
	online: boolean;
	lastSeen: number;
	mode: Mode;
	threshold: number;
	firmware: string;
}

export interface DailySummary {
	date: string;
	avgDb: number;
	peakDb: number;
	breachCount: number;
	exposureMinutes: number;
	zone: Zone;
}

export interface BreachEntry {
	timestamp: number;
	duration: number;
	peakDb: number;
	zone: Zone;
}

export interface Stats {
	daily: DailySummary;
	weeklyTrend: DailySummary[];
	breachLog: BreachEntry[];
	quietestHour: number;
	loudestHour: number;
}

export interface HealthReport {
	score: number;
	riskLevel: 'Low' | 'Moderate' | 'High' | 'Severe';
	narrative: string;
	recommendations: string[];
	weeklyExposure: { zone: Zone; minutes: number }[];
}

export interface ModePreset {
	label: string;
	mode: Mode;
	thresholdGreen: number;
	thresholdYellow: number;
	thresholdRed: number;
	description: string;
}

export const MODE_PRESETS: Record<Mode, ModePreset> = {
	school: {
		label: 'School',
		mode: 'school',
		thresholdGreen: 50,
		thresholdYellow: 65,
		thresholdRed: 80,
		description: 'Optimized for classroom environments (WHO guidelines)'
	},
	workplace: {
		label: 'Workplace',
		mode: 'workplace',
		thresholdGreen: 60,
		thresholdYellow: 75,
		thresholdRed: 85,
		description: 'Optimized for office and workplace environments (OSHA guidelines)'
	},
	home: {
		label: 'Home',
		mode: 'home',
		thresholdGreen: 40,
		thresholdYellow: 55,
		thresholdRed: 70,
		description: 'Optimized for residential environments (WHO night guidelines)'
	}
};
