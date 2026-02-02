import { useEffect, useMemo, useState } from "react";

import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

type GreetingLocation = {
  city?: string;
  country?: string;
};

const LOCATION_CACHE_KEY = "greeting_location_cache_v1";

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bonjour";
  if (h < 18) return "Bon après-midi";
  return "Bonsoir";
}

function pickPrayerIntention(seed: string) {
  // Stable daily intention per user (or per device if not logged in)
  const intentions = [
    "Que le Seigneur te garde dans la paix aujourd’hui.",
    "Que l’Esprit Saint éclaire tes décisions.",
    "Que Jésus te donne force et courage face aux défis du jour.",
    "Que Marie t’accompagne et te conduise vers le Christ.",
    "Que la Parole de Dieu transforme ton cœur et ton regard.",
  ];
  const day = new Date().toISOString().slice(0, 10);
  let hash = 0;
  const str = `${seed}-${day}`;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  return intentions[hash % intentions.length];
}

export default function PersonalGreeting() {
  const { user } = useAuth();
  const [location, setLocation] = useState<GreetingLocation | null>(null);

  const name = useMemo(() => {
    const metaName = (user?.user_metadata as any)?.full_name as string | undefined;
    return metaName || user?.email?.split("@")[0] || "";
  }, [user]);

  const intention = useMemo(() => pickPrayerIntention(user?.id ?? "device"), [user?.id]);

  useEffect(() => {
    // Location is best-effort: if denied/unavailable we still greet.
    const cached = (() => {
      try {
        const raw = localStorage.getItem(LOCATION_CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as { ts: number; location: GreetingLocation };
        if (Date.now() - parsed.ts > 1000 * 60 * 60 * 24) return null; // 24h
        return parsed.location;
      } catch {
        return null;
      }
    })();

    if (cached) {
      setLocation(cached);
      return;
    }

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
            latitude
          )}&lon=${encodeURIComponent(longitude)}`;
          const res = await fetch(url);
          if (!res.ok) return;
          const data = await res.json();
          const loc: GreetingLocation = {
            city: data?.address?.city || data?.address?.town || data?.address?.village,
            country: data?.address?.country,
          };
          setLocation(loc);
          try {
            localStorage.setItem(
              LOCATION_CACHE_KEY,
              JSON.stringify({ ts: Date.now(), location: loc })
            );
          } catch {
            // ignore
          }
        } catch {
          // ignore
        }
      },
      () => {
        // ignore denial
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 1000 * 60 * 60 }
    );
  }, []);

  if (!user) return null;

  const place = location?.city
    ? `depuis ${location.city}${location.country ? `, ${location.country}` : ""}`
    : location?.country
      ? `depuis ${location.country}`
      : null;

  return (
    <Card className="mx-auto mb-6 border-border/50 bg-muted/20">
      <div className="p-4">
        <p className="text-sm font-medium text-foreground">
          {getTimeGreeting()}
          {name ? `, ${name}` : ""} {place ? `(${place})` : ""}
        </p>
        <p className="text-xs text-muted-foreground">{intention}</p>
      </div>
    </Card>
  );
}
