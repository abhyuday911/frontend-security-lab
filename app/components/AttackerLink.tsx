"use client";
/**
 * Links to the pretend attacker site: the same server, but on 127.0.0.1 instead of localhost.
 * The browser treats them as two different sites, so cross-site attacks behave for real.
 * We read the port in the browser, so the lab works on any port.
 */
import { useSyncExternalStore } from "react";
import { Skull } from "lucide-react";

const subscribe = () => () => {};
const getPort = () => window.location.port;
const getServerPort = () => "";

export function useAttackerOrigin() {
  const port = useSyncExternalStore(subscribe, getPort, getServerPort);
  return port ? `http://127.0.0.1:${port}` : "";
}

export function AttackerLink({ hash, children }: { hash: string; children: React.ReactNode }) {
  const origin = useAttackerOrigin();
  return (
    <a className="attacker-link" href={origin ? `${origin}/evil.html#${hash}` : "#"} target="_blank" rel="noopener noreferrer">
      <Skull size={16} /> {children}
    </a>
  );
}
