import type { ReactNode } from 'react';
export const inputClass='min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground outline-hidden focus:border-primary';
export function Field({label,children,hint}:{label:string;children:ReactNode;hint?:string}) {return <label className="block space-y-1.5"><span className="block text-sm font-semibold text-navy">{label}</span>{children}{hint&&<span className="block text-xs text-muted-foreground">{hint}</span>}</label>;}
export function Honeypot(){return <div className="hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>;}
export function FormError({error}:{error:string|null}) {return error?<p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>:null;}
export function errorMessage(e:unknown){return e instanceof Error?e.message:'Something went wrong. Please try again.';}
