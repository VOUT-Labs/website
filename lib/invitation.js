const INVITE_CODE = /^[abcdefghjkmnpqrstuvwxyz23456789]{8}$/;

export function invitationFromPath(pathname) {
  let parts;
  try {
    parts = pathname
      .split("/")
      .filter(Boolean)
      .map((part) => decodeURIComponent(part).toLowerCase());
  } catch {
    return { kind: null, code: null };
  }
  const kind =
    parts.length === 2 && (parts[0] === "invite" || parts[0] === "g")
      ? parts[0]
      : null;
  const code = kind && INVITE_CODE.test(parts[1] ?? "") ? parts[1] : null;

  return { kind, code };
}
