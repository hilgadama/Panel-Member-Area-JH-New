import type * as React from 'react';
export type Tone = 'ok' | 'warn' | 'crit' | 'info' | 'brand' | 'neutral';
/** Tombol teks. Label ditulis Kapital Di Awal Kata. */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; full?: boolean; onDark?: boolean }
export declare function Button(props: ButtonProps): React.ReactElement;
/** Tombol ikon tanpa teks; label wajib dan jadi tooltip. icon = komponen ikon lucide-react. */
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { label: string; icon: React.ComponentType<{ size?: number }>; variant?: 'ghost' | 'secondary' | 'primary'; size?: 'sm' | 'md' }
export declare function IconButton(props: IconButtonProps): React.ReactElement;
/** Pill status; status selalu berupa kata. */
export interface BadgeProps { tone?: Tone; dot?: boolean; children: React.ReactNode; className?: string }
export declare function Badge(props: BadgeProps): React.ReactElement;
/** Banner penuh lebar bergradasi; warn dan crit memakai role="alert". */
export interface BannerProps { tone: 'warn' | 'crit' | 'info' | 'ok' | 'brand'; icon?: React.ReactNode; title: string; children?: React.ReactNode; actions?: React.ReactNode }
export declare function Banner(props: BannerProps): React.ReactElement;
/** Kartu dasar (radius 22). Pakai CardHeader untuk judul dan DarkCard untuk kartu aksen gelap. */
export interface CardProps extends React.HTMLAttributes<HTMLElement> {}
export declare function Card(props: CardProps): React.ReactElement;
/** Tabel berbasis grid; di HP tiap baris jadi kartu. */
export interface DataListProps { rows: { id: string }[]; columns: { header: string; width?: string; primary?: boolean; cell: (row: any) => React.ReactNode; className?: string }[]; actions?: (row: any) => React.ReactNode; label: string; actionsWidth?: string }
export declare function DataList(props: DataListProps): React.ReactElement;
/** Modal dengan fokus terkunci; Esc menutup; di HP jadi bottom sheet. */
export interface DialogProps { open: boolean; title: string; description?: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode }
export declare function Dialog(props: DialogProps): React.ReactElement | null;
/** Menu titik tiga atau menu akun; panel dirender di ujung dokumen (portal). */
export interface DropdownProps { label: string; trigger: React.ReactNode; children: (close: () => void) => React.ReactNode; className?: string; panelClassName?: string; triggerClassName?: string }
export declare function Dropdown(props: DropdownProps): React.ReactElement;
/** Kolom teks (TextInput). Bungkus dengan Field untuk label, hint, dan error. TextArea dan Select memakai gaya yang sama. */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { invalid?: boolean }
export declare function Input(props: InputProps): React.ReactElement;
/** Ukuran halaman, rentang data, dan navigasi halaman. */
export interface PaginationProps { total: number; page: number; pageSize: number; onPage: (p: number) => void; onPageSize: (n: number) => void; id: string; sizes?: number[] }
export declare function Pagination(props: PaginationProps): React.ReactElement | null;
/** Bar pemakaian (ProgressBar) 6px. */
export interface ProgressProps { value: number; tone?: 'brand' | 'warn' | 'crit' | 'ok'; label: string }
export declare function Progress(props: ProgressProps): React.ReactElement;
/** Switch nyala/mati. Untuk pilihan berbentuk kartu pakai RadioOption. */
export interface SelectionProps { checked: boolean; onChange: (v: boolean) => void; label: string }
export declare function Selection(props: SelectionProps): React.ReactElement;
/** Blok pemuatan beranimasi. */
export interface SkeletonProps { className?: string }
export declare function Skeleton(props: SkeletonProps): React.ReactElement;
/** Tab garis bawah (UnderlineTabs); SegmentedTabs untuk filter daftar. */
export interface TabsProps { tabs: { id: string; label: string; count?: number }[]; value: string; onChange: (id: string) => void; label?: string }
export declare function Tabs(props: TabsProps): React.ReactElement;
/** Penyedia toast (ToastProvider); panggil useToast().show(pesan) di dalamnya. */
export interface ToastProps { children: React.ReactNode }
export declare function Toast(props: ToastProps): React.ReactElement;
/** Ikon (i) dengan penjelasan istilah teknis (InfoTip). */
export interface TooltipProps { term: string; children: string }
export declare function Tooltip(props: TooltipProps): React.ReactElement;
declare global { interface Window { JagoanUI: { Button: typeof Button; IconButton: typeof IconButton; Badge: typeof Badge; Banner: typeof Banner; Card: typeof Card; DataList: typeof DataList; Dialog: typeof Dialog; Dropdown: typeof Dropdown; Input: typeof Input; Pagination: typeof Pagination; Progress: typeof Progress; Selection: typeof Selection; Skeleton: typeof Skeleton; Tabs: typeof Tabs; Toast: typeof Toast; Tooltip: typeof Tooltip } } }
