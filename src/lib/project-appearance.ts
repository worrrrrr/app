import {
	FolderClosed,
	DollarSign,
	BookOpen,
	GraduationCap,
	Pencil,
	Code,
	Braces,
	Terminal,
	Palette,
	Headphones,
	HeartPulse,
	Flower2,
	Briefcase,
	Dumbbell,
	NotebookPen,
	Scale,
	Globe,
	Plane,
	Wrench,
	PawPrint,
	FlaskConical,
	Brain,
	Heart,
	Sprout
} from '@lucide/svelte';

export const PROJECT_COLORS = [
	{ id: 'default', label: 'ใช้สีตามค่าเริ่มต้น', dot: 'bg-zinc-900 dark:bg-zinc-100', text: 'text-zinc-500 dark:text-zinc-400' },
	{ id: 'red', label: 'สีแดง', dot: 'bg-red-500', text: 'text-red-500' },
	{ id: 'orange', label: 'สีส้ม', dot: 'bg-orange-500', text: 'text-orange-500' },
	{ id: 'yellow', label: 'สีเหลือง', dot: 'bg-yellow-400', text: 'text-yellow-500' },
	{ id: 'green', label: 'สีเขียว', dot: 'bg-emerald-500', text: 'text-emerald-500' },
	{ id: 'blue', label: 'สีน้ำเงิน', dot: 'bg-blue-500', text: 'text-blue-500' },
	{ id: 'purple', label: 'สีม่วง', dot: 'bg-purple-500', text: 'text-purple-500' },
	{ id: 'pink', label: 'สีชมพู', dot: 'bg-pink-500', text: 'text-pink-500' }
] as const;

export const PROJECT_ICONS = [
	{ id: 'folder', label: 'โฟลเดอร์', icon: FolderClosed },
	{ id: 'dollar', label: 'สกุลเงินดอลลาร์', icon: DollarSign },
	{ id: 'book', label: 'หนังสือ', icon: BookOpen },
	{ id: 'graduation', label: 'หมวกรับปริญญา', icon: GraduationCap },
	{ id: 'pencil', label: 'ดินสอ', icon: Pencil },
	{ id: 'code', label: 'วงเล็บโค้ด', icon: Braces },
	{ id: 'terminal', label: 'เทอร์มินัล', icon: Terminal },
	{ id: 'palette', label: 'พาเล็ตสี', icon: Palette },
	{ id: 'headphones', label: 'หูฟัง', icon: Headphones },
	{ id: 'health', label: 'สุขภาพ', icon: HeartPulse },
	{ id: 'flower', label: 'ดอกบัว', icon: Flower2 },
	{ id: 'briefcase', label: 'กระเป๋าเอกสาร', icon: Briefcase },
	{ id: 'dumbbell', label: 'ดัมเบลล์', icon: Dumbbell },
	{ id: 'notebook', label: 'บันทึก', icon: NotebookPen },
	{ id: 'scale', label: 'ตาชั่ง', icon: Scale },
	{ id: 'globe', label: 'ลูกโลก', icon: Globe },
	{ id: 'plane', label: 'เครื่องบิน', icon: Plane },
	{ id: 'wrench', label: 'ประแจ', icon: Wrench },
	{ id: 'paw', label: 'อุ้งเท้า', icon: PawPrint },
	{ id: 'flask', label: 'ฟลาสก์', icon: FlaskConical },
	{ id: 'brain', label: 'สมอง', icon: Brain },
	{ id: 'heart', label: 'หัวใจ', icon: Heart },
	{ id: 'sprout', label: 'พืช', icon: Sprout }
] as const;

export type ProjectIconId = (typeof PROJECT_ICONS)[number]['id'];
export type ProjectColorId = (typeof PROJECT_COLORS)[number]['id'];

const iconMap = new Map<string, (typeof PROJECT_ICONS)[number]['icon']>(
	PROJECT_ICONS.map((item) => [item.id, item.icon])
);

const colorMap = new Map<string, (typeof PROJECT_COLORS)[number]>(
	PROJECT_COLORS.map((item) => [item.id, item])
);

export function getProjectIcon(id: string | null | undefined) {
	return (id && iconMap.get(id)) || FolderClosed;
}

export function getProjectColor(id: string | null | undefined) {
	return colorMap.get(id ?? 'default') ?? colorMap.get('default')!;
}
