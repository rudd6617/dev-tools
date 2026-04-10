export type Category =
	| 'encoding'
	| 'text'
	| 'data-format'
	| 'frontend'
	| 'devops'
	| 'network'
	| 'image'
	| 'time';

export interface Tool {
	slug: string;
	name: string;
	description: string;
	category: Category;
	keywords: string[];
	icon: string;
}

export interface CategoryInfo {
	label: string;
	icon: string;
}
