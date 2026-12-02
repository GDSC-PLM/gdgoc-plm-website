const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fbe29b]";
const button = "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-center text-sm font-semibold transition-colors disabled:cursor-default disabled:opacity-50 " + focus;

export const editorInput = "min-h-11 w-full min-w-0 scroll-mt-28 rounded-xl border border-input bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-foreground/55 aria-invalid:border-destructive " + focus;
export const editorLink = "inline-block rounded-sm py-1 text-sm font-semibold text-primary underline decoration-primary/45 underline-offset-4 hover:text-white " + focus;
export const editorButton = button + " border border-input bg-card text-foreground hover:border-primary hover:bg-muted";
export const editorPrimary = button + " bg-primary text-primary-foreground hover:bg-[#cfb9ef]";
export const editorPanel = "min-w-0 rounded-3xl border border-border bg-card p-5 sm:p-7";
export const editorHeading = "font-(family-name:--font-landing) text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.06] font-semibold tracking-[-0.04em] text-foreground";
export const editorSubheading = "font-(family-name:--font-landing) text-xl font-semibold tracking-tight";
export const editorNotice = "rounded-2xl border border-primary/35 bg-primary/10 px-4 py-3 text-sm text-foreground";
export const editorBadge = "inline-flex w-fit items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-[#ddc8ff]";
