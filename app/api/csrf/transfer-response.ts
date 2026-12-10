/**
 * Our own forms get sent back to the lesson page. Requests from the attacker's site get a tiny
 * page saying what happened, so you can see the attack's result in that tab.
 */
import { isSameOrigin } from "@/lib/session";

export function transferResponse(request: Request, status: number, message: string) {
  if (isSameOrigin(request)) {
    const back = new URL("/lessons/csrf", request.url);
    back.searchParams.set("result", message);
    return Response.redirect(back, 303);
  }
  const color = status === 200 ? "#ff5d6c" : "#3ddc97";
  const verdict = status === 200 ? "😈 The attack WORKED" : "🛡️ The attack was BLOCKED";
  return new Response(
    `<!doctype html><meta charset="utf-8"><body style="background:#0b0c0f;color:#e8eaee;font:16px system-ui;padding:40px">
     <h1 style="color:${color}">${verdict}</h1><p>${message.replace(/</g, "&lt;")}</p>
     <p>Close this tab and look at the balance on the CSRF lesson.</p></body>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}
