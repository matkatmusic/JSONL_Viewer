export function escapeHtml(s: string): string {
    let escaped = s.replace(/&/g, "&amp;");
    escaped = escaped.replace(/</g, "&lt;");
    escaped = escaped.replace(/>/g, "&gt;");
    escaped = escaped.replace(/"/g, "&quot;");
    return escaped;
}
