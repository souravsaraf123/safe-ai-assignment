import { Bell, BookOpen, CreditCard, FileText, Globe, Image, KeyRound, Search, Server, type LucideIcon } from 'lucide-react';
import { capitalize, lowerCase } from 'lodash-es';

const serviceStyles: Partial<Record<string, { icon: LucideIcon; color: string }>> = {
	'auth-api': { icon: KeyRound, color: 'bg-violet-500/15 text-violet-700 dark:text-violet-300' },
	'payments-api': { icon: CreditCard, color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
	search: { icon: Search, color: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
	notifications: { icon: Bell, color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
	reports: { icon: FileText, color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
	'media-resize': { icon: Image, color: 'bg-pink-500/15 text-pink-700 dark:text-pink-300' },
	'web-gateway': { icon: Globe, color: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300' },
	ledger: { icon: BookOpen, color: 'bg-orange-500/15 text-orange-800 dark:text-orange-300' },
};

export function ServiceUsageName({ service }: { service: string })
{
	const { icon: Icon, color } = Object.hasOwn(serviceStyles, service) ? serviceStyles[service]! : { icon: Server, color: 'bg-muted text-muted-foreground' };

	return (
		<span className="inline-flex items-center gap-2">
			<span className={`grid size-7 shrink-0 place-items-center rounded-md ${color}`} aria-hidden="true">
				<Icon className="size-4" />
			</span>
			{capitalize(lowerCase(service))}
		</span>
	);
}
