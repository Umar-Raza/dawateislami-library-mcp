import { DurableObject } from "cloudflare:workers";

export interface UsageResult {
	ok: boolean;
	/** Seconds until the caller may try again (when !ok). */
	retry_after_seconds: number;
	used_today: number;
	limit_per_day: number;
	reason?: "minute" | "day";
}

interface UsageState {
	minute: number;
	minuteCount: number;
	day: string;
	dayCount: number;
}

/**
 * Per-user usage counter (DD-05). One instance per user id
 * (env.USAGE_COUNTER.idFromName(userId)), SQLite-backed storage.
 */
export class UsageCounter extends DurableObject<Env> {
	async hit(limitPerMinute: number, limitPerDay: number): Promise<UsageResult> {
		const now = Date.now();
		const minute = Math.floor(now / 60_000);
		const day = new Date(now).toISOString().slice(0, 10); // UTC day

		const s = (await this.ctx.storage.get<UsageState>("usage")) ?? { minute, minuteCount: 0, day, dayCount: 0 };
		if (s.minute !== minute) {
			s.minute = minute;
			s.minuteCount = 0;
		}
		if (s.day !== day) {
			s.day = day;
			s.dayCount = 0;
		}

		if (s.dayCount >= limitPerDay) {
			const tomorrow = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1);
			return { ok: false, reason: "day", retry_after_seconds: Math.ceil((tomorrow - now) / 1000), used_today: s.dayCount, limit_per_day: limitPerDay };
		}
		if (s.minuteCount >= limitPerMinute) {
			return {
				ok: false,
				reason: "minute",
				retry_after_seconds: Math.ceil(((minute + 1) * 60_000 - now) / 1000),
				used_today: s.dayCount,
				limit_per_day: limitPerDay,
			};
		}

		s.minuteCount++;
		s.dayCount++;
		await this.ctx.storage.put("usage", s);
		return { ok: true, retry_after_seconds: 0, used_today: s.dayCount, limit_per_day: limitPerDay };
	}

	/** Usage without counting a call (for a future /api/usage endpoint). */
	async peek(): Promise<UsageState | null> {
		return (await this.ctx.storage.get<UsageState>("usage")) ?? null;
	}

	/** Deletes all stored data for this user (privacy request). */
	async reset(): Promise<void> {
		await this.ctx.storage.deleteAll();
	}
}
