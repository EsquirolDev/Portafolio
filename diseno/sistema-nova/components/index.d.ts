import type * as React from 'react';
/** Acción. `primary` (relleno nova) una sola vez por vista. */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; arrow?: boolean }
export declare function Button(props: ButtonProps): React.ReactElement;
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: string; hint?: string; error?: string }
export declare function Input(props: InputProps): React.ReactElement;
export interface BadgeProps { tone?: 'neutral' | 'nova' | 'signal' | 'success' | 'warning' | 'danger' | 'info'; dot?: boolean; children?: React.ReactNode; className?: string }
export declare function Badge(props: BadgeProps): React.ReactElement;
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> { eyebrow?: string; title?: React.ReactNode; footer?: React.ReactNode; interactive?: boolean }
export declare function Card(props: CardProps): React.ReactElement;
export interface SwitchProps { checked?: boolean; defaultChecked?: boolean; onChange?: (on: boolean) => void; label?: string; disabled?: boolean }
export declare function Switch(props: SwitchProps): React.ReactElement;
export interface TabsProps { items: { value: string; label: string }[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string }
export declare function Tabs(props: TabsProps): React.ReactElement;
export interface AlertProps { tone?: 'info' | 'success' | 'warning' | 'danger'; title?: string; children?: React.ReactNode; className?: string }
export declare function Alert(props: AlertProps): React.ReactElement;
export interface NavbarProps { brand?: string; product?: string; href?: string; links?: { label: string; href?: string; active?: boolean }[]; actions?: React.ReactNode }
export declare function Navbar(props: NavbarProps): React.ReactElement;
declare global { interface Window { Nova: { Button: typeof Button; Input: typeof Input; Badge: typeof Badge; Card: typeof Card; Switch: typeof Switch; Tabs: typeof Tabs; Alert: typeof Alert; Navbar: typeof Navbar } } }
