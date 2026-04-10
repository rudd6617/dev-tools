import type { Category, CategoryInfo, Tool } from './types';

export const CATEGORIES: Record<Category, CategoryInfo> = {
	encoding: { label: '編碼/加密', icon: 'lock' },
	text: { label: '文字處理', icon: 'type' },
	'data-format': { label: '資料格式', icon: 'braces' },
	frontend: { label: '前端/CSS', icon: 'palette' },
	devops: { label: 'DevOps', icon: 'terminal' },
	network: { label: '網路/API', icon: 'globe' },
	image: { label: '圖片', icon: 'image' },
	time: { label: '時間/換算', icon: 'clock' }
};

export const CATEGORY_ORDER: Category[] = [
	'encoding',
	'text',
	'data-format',
	'frontend',
	'devops',
	'network',
	'image',
	'time'
];

export const tools: Tool[] = [
	// 編碼/加密
	{
		slug: 'base64',
		name: 'Base64 Encode/Decode',
		description: 'Base64 編碼與解碼',
		category: 'encoding',
		keywords: ['base64', 'encode', 'decode', 'btoa', 'atob'],
		icon: 'binary'
	},
	{
		slug: 'url-encode',
		name: 'URL Encode/Decode',
		description: 'URL 編碼與解碼',
		category: 'encoding',
		keywords: ['url', 'encode', 'decode', 'percent', 'encodeURIComponent'],
		icon: 'link'
	},
	{
		slug: 'hash-generator',
		name: 'Hash Generator',
		description: '產生 MD5、SHA-1、SHA-256、SHA-512 雜湊',
		category: 'encoding',
		keywords: ['hash', 'md5', 'sha', 'sha256', 'sha512', 'checksum'],
		icon: 'hash'
	},
	{
		slug: 'uuid-generator',
		name: 'UUID Generator',
		description: '產生 UUID v4',
		category: 'encoding',
		keywords: ['uuid', 'guid', 'random', 'unique'],
		icon: 'fingerprint'
	},
	{
		slug: 'jwt-decoder',
		name: 'JWT Decoder',
		description: '解碼 JSON Web Token',
		category: 'encoding',
		keywords: ['jwt', 'token', 'json', 'web', 'auth', 'bearer'],
		icon: 'key-round'
	},
	{
		slug: 'password-generator',
		name: 'Password Generator',
		description: '產生安全密碼',
		category: 'encoding',
		keywords: ['password', 'random', 'secure', 'generate'],
		icon: 'shield'
	},

	// 文字處理
	{
		slug: 'regex-tester',
		name: 'Regex Tester',
		description: '正規表達式測試與匹配',
		category: 'text',
		keywords: ['regex', 'regexp', 'regular', 'expression', 'match', 'test'],
		icon: 'regex'
	},
	{
		slug: 'diff-tool',
		name: 'Diff Tool',
		description: '文字差異比對',
		category: 'text',
		keywords: ['diff', 'compare', 'difference', 'merge'],
		icon: 'git-compare'
	},
	{
		slug: 'char-counter',
		name: 'Character Counter',
		description: '字元、字數、行數統計',
		category: 'text',
		keywords: ['count', 'character', 'word', 'line', 'length'],
		icon: 'calculator'
	},
	{
		slug: 'case-converter',
		name: 'Case Converter',
		description: '大小寫與命名風格轉換',
		category: 'text',
		keywords: ['case', 'camel', 'snake', 'kebab', 'pascal', 'upper', 'lower'],
		icon: 'a-large-small'
	},

	// 資料格式
	{
		slug: 'json-formatter',
		name: 'JSON Formatter',
		description: 'JSON 格式化與驗證',
		category: 'data-format',
		keywords: ['json', 'format', 'pretty', 'validate', 'minify'],
		icon: 'braces'
	},
	{
		slug: 'yaml-json',
		name: 'YAML ↔ JSON',
		description: 'YAML 與 JSON 互轉',
		category: 'data-format',
		keywords: ['yaml', 'json', 'convert', 'yml'],
		icon: 'arrow-left-right'
	},
	{
		slug: 'csv-json',
		name: 'CSV ↔ JSON',
		description: 'CSV 與 JSON 互轉',
		category: 'data-format',
		keywords: ['csv', 'json', 'convert', 'table', 'spreadsheet'],
		icon: 'table'
	},
	{
		slug: 'sql-formatter',
		name: 'SQL Formatter',
		description: 'SQL 語句格式化',
		category: 'data-format',
		keywords: ['sql', 'format', 'pretty', 'query'],
		icon: 'database'
	},

	// 前端/CSS
	{
		slug: 'color-converter',
		name: 'Color Converter',
		description: 'HEX、RGB、HSL 色碼轉換',
		category: 'frontend',
		keywords: ['color', 'hex', 'rgb', 'hsl', 'convert'],
		icon: 'pipette'
	},
	{
		slug: 'contrast-checker',
		name: 'Contrast Checker',
		description: 'WCAG 色彩對比度檢查',
		category: 'frontend',
		keywords: ['contrast', 'wcag', 'accessibility', 'a11y', 'color'],
		icon: 'contrast'
	},
	{
		slug: 'gradient-generator',
		name: 'Gradient Generator',
		description: 'CSS 漸層產生器',
		category: 'frontend',
		keywords: ['gradient', 'css', 'linear', 'radial', 'background'],
		icon: 'blend'
	},
	{
		slug: 'flexbox-playground',
		name: 'Flexbox Playground',
		description: 'Flexbox 與 Grid 互動教學',
		category: 'frontend',
		keywords: ['flexbox', 'grid', 'css', 'layout', 'flex'],
		icon: 'layout-grid'
	},

	// DevOps
	{
		slug: 'gitignore-generator',
		name: '.gitignore Generator',
		description: '產生 .gitignore 檔案',
		category: 'devops',
		keywords: ['git', 'gitignore', 'ignore', 'generate'],
		icon: 'git-branch'
	},
	{
		slug: 'cron-parser',
		name: 'Cron Parser',
		description: 'Cron 表達式解析與產生',
		category: 'devops',
		keywords: ['cron', 'crontab', 'schedule', 'timer'],
		icon: 'alarm-clock'
	},
	{
		slug: 'env-generator',
		name: 'Env Generator',
		description: '環境變數模板產生器',
		category: 'devops',
		keywords: ['env', 'environment', 'variable', 'dotenv', '.env'],
		icon: 'file-cog'
	},

	// 網路/API
	{
		slug: 'http-status',
		name: 'HTTP Status Codes',
		description: 'HTTP 狀態碼速查',
		category: 'network',
		keywords: ['http', 'status', 'code', '200', '404', '500'],
		icon: 'server'
	},
	{
		slug: 'curl-parser',
		name: 'cURL Parser',
		description: '解析 cURL 命令為程式碼',
		category: 'network',
		keywords: ['curl', 'http', 'request', 'fetch', 'api'],
		icon: 'terminal'
	},
	{
		slug: 'og-preview',
		name: 'OG Meta Preview',
		description: 'Open Graph meta 標籤預覽',
		category: 'network',
		keywords: ['og', 'opengraph', 'meta', 'social', 'preview', 'share'],
		icon: 'share-2'
	},
	{
		slug: 'dns-lookup',
		name: 'DNS Lookup',
		description: 'DNS 記錄查詢（A, AAAA, MX, CNAME, TXT, NS）',
		category: 'network',
		keywords: ['dns', 'lookup', 'domain', 'a', 'aaaa', 'mx', 'cname', 'txt', 'ns', 'nameserver'],
		icon: 'search'
	},

	// 圖片
	{
		slug: 'qr-code',
		name: 'QR Code Generator',
		description: '產生 QR Code',
		category: 'image',
		keywords: ['qr', 'qrcode', 'barcode', 'generate'],
		icon: 'qr-code'
	},
	{
		slug: 'image-compressor',
		name: 'Image Compressor',
		description: '圖片壓縮（瀏覽器端）',
		category: 'image',
		keywords: ['image', 'compress', 'resize', 'optimize', 'jpg', 'png'],
		icon: 'image-down'
	},
	{
		slug: 'base64-image',
		name: 'Base64 ↔ Image',
		description: 'Base64 與圖片互轉',
		category: 'image',
		keywords: ['base64', 'image', 'convert', 'data-uri'],
		icon: 'file-image'
	},

	// 時間/換算
	{
		slug: 'unix-timestamp',
		name: 'Unix Timestamp',
		description: 'Unix 時間戳轉換',
		category: 'time',
		keywords: ['unix', 'timestamp', 'epoch', 'date', 'time'],
		icon: 'clock'
	},
	{
		slug: 'timezone-converter',
		name: 'Timezone Converter',
		description: '時區轉換',
		category: 'time',
		keywords: ['timezone', 'time', 'zone', 'utc', 'convert'],
		icon: 'globe'
	},
	{
		slug: 'byte-converter',
		name: 'Byte Converter',
		description: '位元組單位換算',
		category: 'time',
		keywords: ['byte', 'kb', 'mb', 'gb', 'tb', 'convert', 'size'],
		icon: 'hard-drive'
	}
];

export const toolsByCategory = Map.groupBy(tools, (t) => t.category);
export const toolBySlug = new Map(tools.map((t) => [t.slug, t]));
