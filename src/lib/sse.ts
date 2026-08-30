import { EventEmitter } from "events";

// A single global EventEmitter fans out realtime admin events (new leads,
// status changes) to every connected SSE stream across API handlers.
declare global {
  // eslint-disable-next-line no-var
  var sseEmitter: EventEmitter | undefined;
}

export const sseEmitter = global.sseEmitter || new EventEmitter();

// Allow many concurrent admin tabs without Node's default 10-listener warning.
sseEmitter.setMaxListeners(200);

if (process.env.NODE_ENV !== "production") {
  global.sseEmitter = sseEmitter;
}

export const SSE_CHANNEL = "cashback_admin_event";

export interface SSEEventPayload {
  type: "NEW_LEAD" | "STATUS_UPDATE" | "NOTIFICATION_READ";
  lead?: Record<string, unknown>;
  notification?: Record<string, unknown>;
  timestamp: string;
}

export function broadcastNewLead(
  lead: Record<string, unknown>,
  notification: Record<string, unknown>
) {
  const payload: SSEEventPayload = {
    type: "NEW_LEAD",
    lead,
    notification,
    timestamp: new Date().toISOString(),
  };
  sseEmitter.emit(SSE_CHANNEL, payload);
}

export function broadcastStatusUpdate(leadId: string, status: string) {
  const payload: SSEEventPayload = {
    type: "STATUS_UPDATE",
    lead: { id: leadId, status },
    timestamp: new Date().toISOString(),
  };
  sseEmitter.emit(SSE_CHANNEL, payload);
}
